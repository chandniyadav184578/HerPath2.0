import os, subprocess, time
from playwright.sync_api import sync_playwright
root = os.path.join(os.path.dirname(__file__), '..')
p = subprocess.Popen(['python3', os.path.join(root, 'server.py')], env={'PATH': '/usr/bin:/bin', 'PORT': '8766'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as w:
        g = w.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']).new_page(); errs = []; g.on('pageerror', lambda x: errs.append(str(x)))
        g.goto('http://localhost:8766/'); g.wait_for_selector('.v2hero'); g.evaluate("S.set.mode='private';save()")
        g.goto('http://localhost:8766/#/app/overview'); g.wait_for_timeout(1500); g.screenshot(path='/tmp/ov.png')
        g.goto('http://localhost:8766/#/app/sim'); g.wait_for_timeout(800)
        for k in g.evaluate('Object.keys(ORG)'):
            g.click(f'.v2row [data-o={k}] >> nth=0'); g.wait_for_timeout(400)
            for i in range(g.locator('[data-p]').count()): g.click(f'[data-p="{i}"]')
            g.click('#cut'); g.click('[data-z="-.6"]')
            if k == 'cycle': g.fill('#day', '16'); g.wait_for_timeout(300); g.screenshot(path='/tmp/cy.png'); assert 'Luteal' in g.inner_text('#horm')
            print('ok', k)
        g.set_viewport_size({'width': 390, 'height': 800})
        for v in ['overview', 'sim', 'ai']:
            g.goto(f'http://localhost:8766/#/app/{v}'); g.wait_for_timeout(500); print(v, 'overflow', g.evaluate('document.documentElement.scrollWidth-innerWidth'))
        print('errors', errs)
finally: p.kill()
