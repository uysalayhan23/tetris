"""Real Chromium focus restoration and simulated lack of native inert support."""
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
            page.evaluate("document.querySelector('header').setAttribute('aria-hidden','false');document.querySelector('main').style.pointerEvents='auto'")
            button.focus();page.evaluate("window.importGameBackup('invalid json')")
            check(page.evaluate("document.querySelector('main').getAttribute('aria-hidden')==='true' && document.querySelector('header').getAttribute('aria-hidden')==='true'"),tag+' fallback hides background from accessibility')
            check(page.evaluate("getComputedStyle(document.querySelector('main')).pointerEvents==='none' && document.querySelector('.game-controls button').tabIndex===-1"),tag+' fallback removes pointer and tab access')
            page.evaluate('window.gameBack()')
            check(page.evaluate("document.querySelector('header').getAttribute('aria-hidden')==='false' && !document.querySelector('main').hasAttribute('aria-hidden') && document.querySelector('main').style.pointerEvents==='auto' && !document.querySelector('.game-controls button').hasAttribute('tabindex')"),tag+' exact original attributes restored')
            check(page.evaluate("document.activeElement.dataset.action==='left'"),tag+' valid origin restored')
            for mutation in ['e=>e.hidden=true','e=>e.disabled=true','e=>e.remove()']:
                button.focus();page.evaluate("window.importGameBackup('invalid json')")
                handle=button.element_handle();handle.evaluate(mutation);page.evaluate('window.gameBack()')
                check(page.evaluate("document.activeElement===document.querySelector('#screen-play h2')"),tag+' invalid origin fallback '+mutation)
                if mutation.endswith('remove()'):page.evaluate("""e=>document.querySelector('.game-controls').insertBefore(e,document.querySelector('[data-action=rotate]'))""",handle)
                else:handle.evaluate('e=>{e.hidden=false;e.disabled=false}')
            check(snap()==initial,tag+' unchanged rail geometry');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
