import os, subprocess, tempfile, time
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); tmp = tempfile.mkdtemp()
import shutil; work = tmp + '/app'; shutil.copytree(root, work, ignore=shutil.ignore_patterns('node_modules', 'vault', '.env'))
env = {'PATH': os.environ['PATH'], 'PORT': '8767', 'RPC_URL': 'http://127.0.0.1:8598', 'VAULT_DIR': tmp + '/v'}
q = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
g = subprocess.Popen([root + '/blockchain/node_modules/.bin/ganache', '--chain.chainId', '1337', '--server.port', '8598'], **q); s = None
try:
    time.sleep(6); subprocess.run(['python3', work + '/blockchain/deploy.py'], env=env, check=True)
    s = subprocess.Popen(['python3', work + '/server.py'], env=env, **q); time.sleep(3)
    import json; code = json.load(open(tmp + '/v/codes.json'))['patient']; open(tmp + '/t.txt', 'w').write('test')
    with sync_playwright() as w:
        p = w.chromium.launch().new_page(); errs = []; p.on('pageerror', lambda x: errs.append(str(x)))
        p.goto('http://localhost:8767/'); p.evaluate("S.set.mode='private';save()"); p.goto('http://localhost:8767/#/app/passport')
        p.fill('#code', code); p.click('[data-ch=login]'); p.fill('#tt', 'UI test'); p.set_input_files('#fl', tmp + '/t.txt'); p.click('[data-ch=create]'); p.wait_for_selector('text=Registered and confirmed')
        p.click('[data-ch=verify]'); p.wait_for_selector('text=Verified: matches'); p.locator('#vault').screenshot(path='/tmp/vault.png')
        p.click('a[href="#/app/chain"], [data-v=chain]') if p.locator('a[href="#/app/chain"]').count() else p.goto('http://localhost:8767/#/app/chain'); p.click('[data-ch=audit]'); p.wait_for_selector('text=Registered')
        print('UI flow passed; errors', errs)
finally:
    g.kill(); s and s.kill()
