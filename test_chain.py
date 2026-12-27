"""End to end against a real local chain (Ganache). Uses a temporary vault and test data."""
import base64, glob, os, subprocess, sys, tempfile, time
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); tmp = tempfile.mkdtemp()
os.environ.update(VAULT_DIR=tmp, RPC_URL='http://127.0.0.1:8599')
g = subprocess.Popen([root + '/blockchain/node_modules/.bin/ganache', '--chain.chainId', '1337', '--server.port', '8599'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(6); sys.path.insert(0, root)
    from web3 import Web3
    import json
    w3 = Web3(Web3.HTTPProvider(os.environ['RPC_URL'])); a = json.load(open(root + '/blockchain/HerPathRegistry.json'))
    os.environ['CONTRACT_ADDRESS'] = w3.eth.wait_for_transaction_receipt(w3.eth.contract(abi=a['abi'], bytecode=a['bytecode']).constructor().transact({'from': w3.eth.accounts[0]})).contractAddress
    from blockchain import service as s
    P, D = s.CODES['patient'], s.CODES['doctor']; h = lambda act, c=P, **d: s.handle(act, c, d)
    def denied(*x, **d):
        try: h(*x, **d)
        except s.Err as e: return e.code
    def ok(cond, name): assert cond, name; print('PASS', name)
    text = base64.b64encode(b'TEST DATA ONLY').decode()
    r = h('create', title='Test report', name='t.txt', content=text); ref = r['ref']
    ok(len(r['hash']) == 64 and w3.eth.get_transaction_receipt(r['tx']).status == 1, 'register: hash and confirmed tx')
    ok(all(b'TEST DATA' not in open(f, 'rb').read() for f in glob.glob(tmp + '/*.enc')), 'stored encrypted')
    ok(h('verify', ref=ref)['result'] == 'verified', 'correct document verifies')
    ok(denied('open', D, ref=ref) == 403 and denied('open', 'bad', ref=ref) == 401, 'unauthorised retrieval refused')
    h('request', D, ref=ref, purpose='demo'); q = h('state')['requests'][0]['id']
    ok(denied('approve', D, id=q) == 403, 'doctor cannot self-approve')
    h('approve', id=q)
    ok(h('open', D, ref=ref)['content'] == text and h('verify', D, ref=ref)['result'] == 'verified', 'approved doctor retrieves and verifies')
    h('version', ref=ref, name='t2.txt', content=text); ok(len(h('state')['records'][0]['versions']) == 2 and h('verify', ref=ref, v=1)['result'] == 'verified', 'new version keeps old')
    h('revoke', id=q); ok(denied('open', D, ref=ref) == 403, 'revoked access refused')
    f = json.load(open(tmp + '/index.json'))['records'][ref]['versions'][0]['file']; open(os.path.join(tmp, f), 'ab').write(b'x')
    ok(h('verify', ref=ref, v=1)['result'] == 'failed', 'changed document fails')
    types = {e['type'] for e in h('audit')['events']}; ok(types == {'Registered', 'VersionAdded', 'ConsentGranted', 'ConsentRevoked', 'Accessed', 'Verified'}, 'audit trail')
    good = os.environ['CONTRACT_ADDRESS']; g.kill(); g.wait()
    ok(denied('verify', ref=ref) == 503, 'chain down reported as unavailable')
finally: g.kill()
