"""Modal fallback ownership across roots, detach and same-task close."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^\"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=()=>1;
</script>''',1)
marker='<script>'+(assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1)
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            setup="<script>delete HTMLElement.prototype.inert;const campaign=new ProgressionStore();campaign.setSetting('language','LANG');</script>".replace('LANG',lang)
            page.set_content(html.replace(marker,setup+marker,1));tag=f'{w}x{h} {lang}'
            page.locator('#screen-home [data-action="start"]').evaluate('e=>e.click()')
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            initial=snap();button=page.locator('.game-controls [data-action="left"]')
            button.focus();page.evaluate("window.importGameBackup('invalid json')")
            page.evaluate("""()=>{const main=document.querySelector('main'),field=document.createElement('button');field.id='moving-field';field.tabIndex=4;main.append(field)}""")
            check(page.evaluate("document.getElementById('moving-field').tabIndex===-1"),tag+' added element isolated')
            page.evaluate("document.querySelector('header').append(document.getElementById('moving-field'))")
            check(page.evaluate("document.getElementById('moving-field').tabIndex===-1"),tag+' cross-root move isolated')
            page.evaluate("document.querySelector('main').append(document.getElementById('moving-field'))")
            page.evaluate('window.gameBack()')
            check(page.evaluate("document.getElementById('moving-field').tabIndex===4"),tag+' cross-root roundtrip restores original value')
            page.evaluate("window.importGameBackup('invalid json')")
            page.evaluate("window.detachedField=document.getElementById('moving-field');detachedField.remove()")
            check(page.evaluate('detachedField.tabIndex===4'),tag+' detached field promptly restored')
            page.evaluate("document.querySelector('main').append(detachedField)")
            check(page.evaluate('detachedField.tabIndex===-1'),tag+' reattached field isolated')
            page.evaluate("detachedField.tabIndex=7;window.gameBack()")
            check(page.evaluate('detachedField.tabIndex===7'),tag+' same-task close preserves latest value')
            page.evaluate("window.importGameBackup('invalid json')")
            page.evaluate("""()=>{const root=document.createElement('main');root.id='extra-root';root.innerHTML='<button id="extra-button" tabindex="2">Extra</button>';document.body.append(root)}""")
            check(page.evaluate("document.getElementById('extra-root').getAttribute('aria-hidden')==='true' && document.getElementById('extra-button').tabIndex===-1"),tag+' new root isolated')
            page.evaluate("window.gameBack()")
            check(page.evaluate("!document.getElementById('extra-root').hasAttribute('aria-hidden') && document.getElementById('extra-button').tabIndex===2"),tag+' new root restored')
            page.evaluate("detachedField.remove();document.getElementById('extra-root').remove()")
            check(snap()==initial,tag+' rail geometry unchanged');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
