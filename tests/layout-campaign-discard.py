"""Chromium DOM and real engine; in-memory storage fixture, not Android acceptance."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});
window.requestAnimationFrame=()=>1;
</script>''',1)
marker='<script>'+(assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
assert marker in html
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            setup='''<script>const campaign=new ProgressionStore();campaign.setSetting('language','LANG');fixtureStorage.set('crystal-kingdom-active-v1','broken legacy');</script>'''.replace('LANG',lang)
            page.set_content(html.replace(marker,setup+marker,1));tag=f'{w}x{h} {lang}'
            key='crystal-kingdom-active-v1';saved=page.evaluate("fixtureStorage.get('crystal-kingdom-save-v1')")
            start=page.locator('#screen-home [data-action="start"]').first
            start.tap();confirm=page.locator('#modal [data-action="campaign-discard-confirm"]')
            check(confirm.is_visible() and page.evaluate(f"fixtureStorage.get('{key}')")=='broken legacy',tag+' consent displayed before deletion')
            rect=confirm.bounding_box();check(rect and rect['x']>=0 and rect['y']>=0 and rect['x']+rect['width']<=w+.1 and rect['y']+rect['height']<=h+.1,tag+' discard button fully on screen')
            page.locator('#modal [data-action="home"]').tap();check(page.evaluate(f"fixtureStorage.get('{key}')")=='broken legacy',tag+' cancel preserves bytes')
            start.tap();confirm.tap();check(not page.evaluate(f"fixtureStorage.has('{key}')") and page.evaluate("fixtureStorage.get('crystal-kingdom-save-v1')")==saved,tag+' confirmed discard preserves campaign')
            start.tap();page.wait_for_timeout(80)
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            initial=snap();check(len(initial)==6 and all(0<=x and x+width<=w+.1 and y>=0 and y+height<=h+.1 and width>=47.99 and height>=48 for x,y,width,height in initial),tag+' new game touch targets visible')
            page.locator('.game-controls [data-action="left"]').tap();page.locator('.game-controls [data-action="right"]').tap();check(snap()==initial,tag+' actual play after discard zero rail motion')
            check(not errors,tag+' no JavaScript page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
