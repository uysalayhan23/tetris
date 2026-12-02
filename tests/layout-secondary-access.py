"""Actual app scripts and touch controls, in-memory Chromium QA.
Storage is an isolated test double; no physical Android/WebView claim.
"""
import re, os, base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'src="(art/[^\"]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((assets/m[1]).read_bytes()).decode()+'"',html)
# Explicit test storage fixture: in-memory content has no persistent origin.
html=html.replace('<head>','<head><script>const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.has(k)?fixtureStorage.get(k):null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});</script>',1)
checks=[]
def check(ok,label,info=None):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label+' '+str(info or ''),flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
        # Deterministic keyboard tests stop gravity without changing app behavior.
        page.set_content(html.replace('<head>','<head><script>window.requestAnimationFrame=()=>1;</script>',1))
        page.locator('#screen-home [data-action="words"]').tap();page.wait_for_timeout(100)
        tag=f'{w}x{h}'
        def snap():return page.evaluate("""()=>[...document.querySelectorAll('.word-controls button')].map(e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})""")
        initial=snap()
        # The region is deliberately keyboard-focusable and may hold long guidance.
        tray=page.locator('#word-status-tray')
        tray.evaluate("e=>{document.querySelector('#word-feedback').textContent='Uzun açıklama '.repeat(100);e.scrollTop=0;e.focus()}")
        for key in ['ArrowDown','ArrowUp',' ']:
            event=page.evaluate("""key=>{const e=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true});document.activeElement.dispatchEvent(e);return e.defaultPrevented}""",key)
            check(not event,tag+' guidance native '+repr(key))
        check(snap()==initial,tag+' guidance focus retains rail')
        # Keyboard focus must not be obscured behind the fixed command rail.
        for sel in ['#word-hint-button','#word-pronounce','[data-action="word-restart"]','#word-learning-summary']:
            page.evaluate('scrollTo(0,0)');page.locator(sel).evaluate('e=>e.focus()');page.wait_for_timeout(100)
            info=page.locator(sel).evaluate("""e=>{const r=e.getBoundingClientRect(),rail=document.querySelector('.word-controls').getBoundingClientRect();return {y:r.y,bottom:r.bottom,rail:rail.top,visible:r.y>=0&&r.bottom<=rail.top,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}}""")
            check(info['visible'] and info['hit'],tag+' focus visible '+sel,info)
        check(snap()==initial,tag+' secondary focus retains rail')
        page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
