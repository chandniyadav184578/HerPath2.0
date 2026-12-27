import os, shutil, subprocess, tempfile, time
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); tmp = tempfile.mkdtemp(); work = tmp + '/app'
shutil.copytree(root, work, ignore=shutil.ignore_patterns('node_modules', 'vault', '.env'))
env = {'PATH': os.environ['PATH'], 'PORT': '8768', 'RPC_URL': 'http://127.0.0.1:8597', 'VAULT_DIR': tmp + '/v'}; q = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
g = subprocess.Popen([root + '/blockchain/node_modules/.bin/ganache', '--chain.chainId', '1337', '--server.port', '8597'], **q); s = None
try:
    time.sleep(6); subprocess.run(['python3', work + '/blockchain/deploy.py'], env=env, check=True, **q); s = subprocess.Popen(['python3', work + '/server.py'], env=env, **q); time.sleep(3)
    import json; code = json.load(open(tmp + '/v/codes.json'))['patient']
    with sync_playwright() as w:
        p = w.chromium.launch().new_page(); errs = []; p.on('pageerror', lambda x: errs.append(str(x))); base = 'http://localhost:8768/#/app/'
        p.goto('http://localhost:8768/'); p.evaluate("S.set.mode='private';save()")
        p.goto(base + 'library'); p.wait_for_selector('.lib'); print('cards', p.locator('.lib').count()); p.locator('[data-tip]').first.click(); p.screenshot(path='/tmp/lib.png'); p.locator('[data-lib]').first.click(); p.wait_for_timeout(300); p.keyboard.press('Escape')
        p.goto(base + 'timeline'); p.wait_for_selector('#t3'); p.wait_for_timeout(1000); p.screenshot(path='/tmp/tl.png'); p.select_option('#td', '90')
        p.click('[data-f=toggle]'); p.fill('#fq', 'hello'); p.press('#fq', 'Enter'); p.wait_for_timeout(4000); print('DBG', p.inner_text('#fab')[:300], errs); p.click('[data-f=toggle]')
        p.goto(base + 'passport'); p.fill('#code', code); p.click('[data-ch=login]'); p.click('[data-dp=sync]'); p.wait_for_selector('text=Health records registered', timeout=40000); p.click('[data-dp=verify]'); p.wait_for_selector('text=Checked', timeout=40000); print('integrity verified', p.locator('text=integrity verified').count())
        p.click('text=Share with demo doctor') if False else None
        p.set_viewport_size({'width': 390, 'height': 800})
        for v in ['library', 'timeline', 'passport']:
            p.goto(base + v); p.wait_for_timeout(500); print(v, 'overflow', p.evaluate('document.documentElement.scrollWidth-innerWidth'))
        print('errors', errs)
finally: g.kill(); s and s.kill()
