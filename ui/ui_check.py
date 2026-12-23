# FR-009: hostile text is shown as text and nothing runs.
# FR-010: add, complete, edit, delete, filter, clear completed, items-left count, persistence across reload.
# Needs Playwright (pip install playwright) and a browser. Set CHROME_PATH to use an installed Chrome.
from playwright.sync_api import sync_playwright
import pathlib, os
url = pathlib.Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri()
res = []
def ok(name, cond): res.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name)
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}), args=['--no-sandbox'])
    pg = b.new_page()
    dialogs = []
    def on_dialog(d):
        dialogs.append(d.message)
        d.accept('Buy oat milk') if d.type == 'prompt' else d.accept()
    pg.on('dialog', on_dialog)
    pg.goto(url)
    def add(t): pg.fill('#text', t); pg.click('button[type=submit]')
    add('  Buy milk  '); add('Write report'); add('Call Sam')
    ok('adds three tasks', pg.locator('#list li').count() == 3)
    ok('count shows 3 left', pg.inner_text('#count') == '3 items left')
    add('   ')
    ok('blank rejected with message', pg.locator('#list li').count() == 3 and pg.inner_text('#error') != '')
    pg.locator('#list li input[type=checkbox]').nth(0).check()
    ok('toggle updates count', pg.inner_text('#count') == '2 items left')
    pg.click('#filters button:has-text("completed")')
    ok('completed filter shows 1', pg.locator('#list li').count() == 1)
    pg.click('#filters button:has-text("active")')
    ok('active filter shows 2', pg.locator('#list li').count() == 2)
    pg.click('#filters button:has-text("all")')
    pg.locator('#list li').nth(1).locator('button:has-text("Edit")').click()
    ok('edit changes text', 'Buy oat milk' in pg.inner_text('#list'))
    pg.locator('#list li').nth(2).locator('button:has-text("Delete")').click()
    ok('delete removes one', pg.locator('#list li').count() == 2)
    pg.reload()
    ok('tasks survive reload', pg.locator('#list li').count() == 2)
    pg.click('#clear')
    ok('clear completed removes done task', pg.locator('#list li').count() == 1)
    payload = '<img src=x onerror="window.__pwned=1"><b>bold</b>'
    add(payload)
    pg.wait_for_timeout(300)
    ok('script payload shown as text, not run', pg.evaluate('window.__pwned') is None and pg.locator('#list img').count() == 0 and payload in pg.inner_text('#list'))
    pg.evaluate("localStorage.setItem('todo-demo-v1','{broken')")
    pg.reload()
    ok('corrupt storage loads as empty list', pg.locator('#list li').count() == 0)
    b.close()
print(f"\nUI checks: {sum(1 for _,c in res if c)}/{len(res)} passed")
