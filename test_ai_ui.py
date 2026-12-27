"""Both chat UIs against the real server over HTTP. Google's reply is a stand-in: this is NOT a live Gemini test."""
import io, json, os, sys, threading, urllib.request as u
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..')); os.environ['PORT'] = '8779'
import server
seen, mode = [], {'code': 200}
class Google(server.SimpleHTTPRequestHandler):  # local stand-in for Google; the real SDK talks to it over HTTP
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length']))); seen.append(body); c = mode['code']
        out = {'candidates': [{'content': {'role': 'model', 'parts': [{'text': f'STANDIN-{len(seen)}'}]}}]} if c == 200 else {'error': {'code': c, 'message': 'API key not valid' if c == 400 else 'quota exceeded', 'status': 'X'}}
        b = json.dumps(out).encode(); self.send_response(c); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
g = server.ThreadingHTTPServer(('127.0.0.1', 8781), Google); threading.Thread(target=g.serve_forever, daemon=True).start()
BASE = {'url': 'http://127.0.0.1:8781'}
server.make_client = lambda key: server.genai.Client(api_key=key, http_options=server.types.HttpOptions(base_url=BASE['url'], timeout=5000))
os.environ['GEMINI_API_KEY'] = 'test'; server.H.log_message = lambda *a: None
s = server.ThreadingHTTPServer(('127.0.0.1', 8779), server.H); threading.Thread(target=s.serve_forever, daemon=True).start()
QS = ['What is health tracking?', 'What is the menstrual cycle?', 'What does my symptom history show?', 'Tell me more about that']
with sync_playwright() as w:
    p = w.chromium.launch().new_page(); p.goto('http://localhost:8779/'); p.evaluate("S.set.mode='private';save()")
    for name in ('companion', 'floating'):
        p.goto('http://localhost:8779/#/app/' + ('ai' if name == 'companion' else 'overview')); p.reload(); seen.clear()
        if name == 'floating': p.click('[data-f=toggle]'); p.wait_for_timeout(500); box, send, scope, share = '#fq', '[data-f=send]', '#fab', '#fsh'
        else: box, send, scope, share = '#q', '#send', '#log', '#sh'
        for i, q in enumerate(QS, 1):
            if i == 3: p.check(share)
            p.fill(box, q); p.click(send); p.wait_for_selector(f'{scope} >> text=STANDIN-{i}')
        sent = [b['contents'][-1]['parts'][0]['text'] for b in seen]
        assert 'Records shared: []' in sent[0] and '"name"' in sent[2] and len(seen[3]['contents']) > 1
        print('PASS', name, 'general, menstrual, records, follow-up')
        os.environ['GEMINI_API_KEY'] = ''; p.fill(box, 'x'); p.click(send); p.wait_for_selector(f'{scope} >> text=GEMINI_API_KEY is missing'); os.environ['GEMINI_API_KEY'] = 'test'
        print('PASS', name, 'missing key')
        for code, text in ((400, 'rejected your API key'), (429, 'quota or rate limit')):
            mode['code'] = code; p.fill(box, 'e'); p.click(send); p.wait_for_selector(f'{scope} >> text={text}'); mode['code'] = 200
        BASE['url'] = 'http://127.0.0.1:1'; p.fill(box, 'n'); p.click(send); p.wait_for_selector(f'{scope} >> text=could not reach Google'); BASE['url'] = 'http://127.0.0.1:8781'
        print('PASS', name, 'invalid key, quota, network')
        p.route('**/api/ai', lambda r: r.abort()); p.fill(box, 'y'); p.click(send); p.wait_for_selector(f'{scope} >> text=cannot reach the HERPATH backend'); p.unroute('**/api/ai')
        print('PASS', name, 'disconnected')
    p.goto('file://' + os.path.abspath(server.ROOT) + '/index.html'); p.evaluate("S.set.mode='private';save();location.hash='#/app/ai'"); p.fill('#q', 'hi'); p.click('#send'); p.wait_for_selector('text=opened index.html directly'); print('PASS opened-as-file message')
s.shutdown(); g.shutdown()
