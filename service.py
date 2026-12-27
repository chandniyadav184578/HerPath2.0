"""Encrypted vault + contract calls + authorisation. Demo accounts are unlocked Ganache accounts (no private keys here)."""
import base64, hashlib, hmac, json, os, secrets, threading, time
from cryptography.fernet import Fernet
from web3 import Web3

HERE = os.path.dirname(os.path.abspath(__file__))
VAULT = os.getenv('VAULT_DIR') or os.path.join(HERE, '..', 'vault')
os.makedirs(VAULT, exist_ok=True)
LOCK = threading.Lock()
P = lambda n: os.path.join(VAULT, n)

class Err(Exception):
    def __init__(self, msg, code=400): super().__init__(msg); self.code = code

def load(name, default):
    if not os.path.exists(P(name)):
        with open(P(name), 'w') as f: json.dump(default(), f)
    with open(P(name)) as f: return json.load(f)

def save(db):
    with open(P('index.tmp'), 'w') as f: json.dump(db, f)
    os.replace(P('index.tmp'), P('index.json'))

CODES = load('codes.json', lambda: {r: secrets.token_hex(4) for r in ('patient', 'doctor')})
MASTER = Fernet(load('master.json', lambda: Fernet.generate_key().decode()))

def chain():
    w3 = Web3(Web3.HTTPProvider(os.getenv('RPC_URL', 'http://127.0.0.1:8545'), request_kwargs={'timeout': 8}))
    addr = os.getenv('CONTRACT_ADDRESS')
    if not addr or not w3.is_connected() or not w3.eth.get_code(addr):
        raise Err('Blockchain unavailable. Start the local chain and deploy the contract.', 503)
    with open(os.path.join(HERE, 'HerPathRegistry.json')) as f: abi = json.load(f)['abi']
    return w3, w3.eth.contract(address=addr, abi=abi), {'patient': w3.eth.accounts[1], 'doctor': w3.eth.accounts[2]}

def send(w3, fn, who):
    try:
        tx = fn.transact({'from': who}); r = w3.eth.wait_for_transaction_receipt(tx, timeout=30)
    except Exception as e: raise Err(f'Transaction failed: {str(e)[:120]}', 502)
    if r.status != 1: raise Err('Transaction reverted.', 502)
    return '0x' + bytes(tx).hex()

def encrypt(content):
    key = Fernet.generate_key(); blob = Fernet(key).encrypt(content); name = secrets.token_hex(12) + '.enc'
    with open(P(name), 'wb') as f: f.write(blob)
    return {'file': name, 'key': MASTER.encrypt(key).decode(), 'hash': hashlib.sha256(blob).hexdigest()}

def check(c, ref, rec, n):
    v = rec['versions'][n - 1]; onchain = c.functions.hashOf(bytes.fromhex(ref), n).call()
    if not any(onchain): return 'not_registered'
    try:
        with open(P(v['file']), 'rb') as f: blob = f.read()
    except OSError: return 'failed'
    return 'verified' if hashlib.sha256(blob).digest() == onchain else 'failed'

def handle(action, code, d):
    role = next((r for r, c in CODES.items() if hmac.compare_digest(c.encode(), str(code).encode())), None)
    if not role: raise Err('Wrong access code.', 401)
    with LOCK:
        db = load('index.json', lambda: {'records': {}, 'requests': []}); recs, reqs = db['records'], db['requests']
        def own(ref):
            if role != 'patient' or ref not in recs: raise Err('Not allowed.', 403)
            return recs[ref]
        def permitted(c, acct, ref):
            if ref not in recs: raise Err('Not allowed.', 403)
            if role == 'doctor':
                ok = c.functions.hasConsent(bytes.fromhex(ref), acct['doctor']).call()
                if not ok or not any(q['ref'] == ref and q['status'] == 'approved' for q in reqs): raise Err('No active consent for this record.', 403)
            return recs[ref]
        if action == 'state':
            mine = recs if role == 'patient' else {q['ref']: recs[q['ref']] for q in reqs if q['status'] == 'approved' and q['ref'] in recs}
            return {'role': role, 'requests': reqs, 'records': [{'ref': k, 'title': r['title'] if role == 'patient' else 'Shared record', 'versions': [v['tx'] for v in r['versions']], **({'key': r['key'], 'plain': r['plain']} if role == 'patient' and 'key' in r else {})} for k, r in mine.items()]}
        if action == 'delete':
            r = own(d.get('ref'))
            for v in r['versions']:
                if os.path.exists(P(v['file'])): os.remove(P(v['file']))
            del recs[d['ref']]; db['requests'] = [q for q in reqs if q['ref'] != d['ref']]; save(db)
            return {'ok': True}
        if action == 'reject':
            for q in reqs:
                if q['id'] == d.get('id') and role == 'patient' and q['status'] == 'pending': q['status'] = 'rejected'; save(db); return {'ok': True}
            raise Err('No pending request.')
        w3, c, acct = chain(); ref = str(d.get('ref', ''))
        if action == 'audit':
            out = []
            for name in ('Registered', 'VersionAdded', 'ConsentGranted', 'ConsentRevoked', 'Accessed', 'Verified'):
                for e in c.events[name]().get_logs(from_block=0):
                    a = e['args']; r = a['ref'].hex()
                    if role == 'patient' or a['by'] == acct['doctor'] or a.get('grantee') == acct['doctor']:
                        out.append({'type': name, 'ref': r, 'tx': '0x' + e['transactionHash'].hex().removeprefix('0x'), 'block': e['blockNumber'], 'time': w3.eth.get_block(e['blockNumber'])['timestamp'], 'matched': a.get('matched')})
            return {'events': sorted(out, key=lambda x: -x['block']), 'network': f'Local test chain (ID {w3.eth.chain_id})'}
        if action in ('create', 'version'):
            if role != 'patient': raise Err('Not allowed.', 403)
            try: content = base64.b64decode(d['content'], validate=True)
            except Exception: raise Err('Invalid file.')
            if not 0 < len(content) <= 2_000_000: raise Err('File must be 1 byte to 2 MB.')
            if action == 'create':
                title = str(d.get('title', '')).strip()[:80]
                if not title: raise Err('Title required.')
                ref = secrets.token_hex(32); r = {'title': title, 'versions': []}
            else: r = own(ref)
            name = str(d.get('name', 'record'))[:80]; v = encrypt(content)
            try: v['tx'] = send(w3, (c.functions.register if action == 'create' else c.functions.addVersion)(bytes.fromhex(ref), bytes.fromhex(v['hash'])), acct['patient'])
            except Err: os.remove(P(v['file'])); raise
            v['name'] = name; r['versions'].append(v); recs[ref] = r; save(db)
            return {'ref': ref, 'tx': v['tx'], 'hash': v['hash']}
        if action == 'sync':
            if role != 'patient': raise Err('Not allowed.', 403)
            done = 0
            for it in d.get('items', [])[:200]:
                key, content = str(it['key'])[:80], str(it['content']).encode()[:100_000]
                plain = hashlib.sha256(content).hexdigest()
                ref = next((k for k, r in recs.items() if r.get('key') == key and any(c.functions.hashOf(bytes.fromhex(k), 1).call())), None)
                if ref and recs[ref]['plain'] == plain: continue
                new = ref is None; ref = ref or secrets.token_hex(32); v = encrypt(content); v['name'] = 'record.json'
                v['tx'] = send(w3, (c.functions.register if new else c.functions.addVersion)(bytes.fromhex(ref), bytes.fromhex(v['hash'])), acct['patient'])
                r = recs.get(ref, {'versions': []}); r.update(key=key, plain=plain, title=str(it['title'])[:80]); r['versions'].append(v); recs[ref] = r; save(db); done += 1
            return {'registered': done}
        if action == 'request':
            if ref not in recs: raise Err('Unknown record reference.', 404)
            purpose = str(d.get('purpose', '')).strip()[:200]
            if not purpose: raise Err('Purpose required.')
            reqs.append({'id': secrets.token_hex(6), 'ref': ref, 'purpose': purpose, 'status': 'pending', 'recipient': 'Demo doctor'}); save(db)
            return {'ok': True}
        if action in ('approve', 'revoke'):
            q = next((q for q in reqs if q['id'] == d.get('id')), None)
            if not q or q['status'] != ('pending' if action == 'approve' else 'approved'): raise Err('Request is not in the right state.')
            own(q['ref']); b = bytes.fromhex(q['ref'])
            fn = c.functions.grantConsent(b, acct['doctor'], int(time.time()) + 7 * 86400) if action == 'approve' else c.functions.revokeConsent(b, acct['doctor'])
            tx = send(w3, fn, acct['patient'])
            for x in reqs:  # consent is per record, so revoking closes every approval for it
                if x is q or (action == 'revoke' and x['ref'] == q['ref'] and x['status'] == 'approved'): x['status'] = 'approved' if action == 'approve' else 'revoked'
            save(db); return {'tx': tx}
        r = permitted(c, acct, ref); n = int(d.get('v') or len(r['versions']))
        if not 1 <= n <= len(r['versions']): raise Err('No such version.')
        state = check(c, ref, r, n)
        if action == 'verify':
            if state == 'verified' and d.get('content'):
                v = r['versions'][n - 1]
                with open(P(v['file']), 'rb') as f: stored = Fernet(MASTER.decrypt(v['key'].encode())).decrypt(f.read())
                if base64.b64decode(d['content']) != stored: state = 'changed'
            tx = None if state == 'not_registered' else send(w3, c.functions.logVerification(bytes.fromhex(ref), n, state == 'verified'), acct[role])
            return {'result': state, 'tx': tx, 'registeredTx': r['versions'][n - 1]['tx']}
        if action == 'open':
            if state != 'verified': raise Err('Integrity check failed; document withheld.', 409)
            tx = send(w3, c.functions.logAccess(bytes.fromhex(ref)), acct[role]); v = r['versions'][n - 1]
            with open(P(v['file']), 'rb') as f: blob = f.read()
            return {'name': v['name'], 'content': base64.b64encode(Fernet(MASTER.decrypt(v['key'].encode())).decrypt(blob)).decode(), 'tx': tx}
        raise Err('Unknown action.', 404)
