"""Dynamic background controls and settings under a modal without native inert."""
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
            page.evaluate("""()=>{const root=document.querySelector('main'),field=document.createElement('input');field.id='late-field';field.tabIndex=3;root.append(field);const link=document.createElement('a');link.id='late-link';root.append(link);link.href='#test';}""")
            check(page.evaluate("document.getElementById('late-field').tabIndex===-1 && document.getElementById('late-link').tabIndex===-1"),tag+' dynamic controls quarantined')
            page.evaluate("document.getElementById('late-field').tabIndex=5")
            check(page.evaluate("document.getElementById('late-field').tabIndex===-1"),tag+' dynamic tabindex remains blocked')
            before=page.evaluate('Object.fromEntries(fixtureStorage)')
            page.evaluate("""()=>{const field=document.getElementById('setting-sound');field.checked=!field.checked;field.dispatchEvent(new Event('change',{bubbles:true}));const lang=document.getElementById('setting-language');lang.value=lang.value==='tr'?'en':'tr';lang.dispatchEvent(new Event('change',{bubbles:true}));}""")
            check(page.evaluate('Object.fromEntries(fixtureStorage)')==before,tag+' background form change cannot persist')
            check(page.evaluate("document.getElementById('setting-language').value")==lang,tag+' language selection restored')
            page.evaluate('window.gameBack()')
            check(page.evaluate("document.getElementById('late-field').tabIndex===5 && !document.getElementById('late-link').hasAttribute('tabindex')"),tag+' latest intended attributes restored')
            check(page.evaluate("document.activeElement.dataset.action==='left'"),tag+' focus returns to original')
            page.evaluate("document.getElementById('late-field').tabIndex=2")
            check(page.evaluate("document.getElementById('late-field').tabIndex===2"),tag+' observer stopped after close')
            page.evaluate("document.getElementById('late-field').remove();document.getElementById('late-link').remove()")
            check(snap()==initial,tag+' rail geometry unchanged');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
