"""Real Chromium: display mode switches and fixed rails; not physical Android."""
import os, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)||null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;Date.now=()=>1796198400000;</script>''',1)
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        for lang,word,meaning in [('en','CAT','KEDİ'),('tr','BAL','HONEY')]:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content(html);page.locator('#screen-home [data-action="words"]').tap()
            page.locator('[data-action="word-lang"][data-id="'+lang+'"]').tap()
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            def scroll_top():page.evaluate('''()=>{scrollTo(0,0);document.querySelector('#screen-words').scrollTop=0}''')
            initial=snap();tag=f'{w}x{h} {lang}'
            before=page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-rain-v1')).sessions."+lang)
            check(page.locator('#word-clue').text_content()==meaning,tag+' bilingual initial clue')
            page.locator('#word-learning-details > summary').tap()
            page.locator('#word-mode-mono').tap();scroll_top()
            check(page.locator('#word-clue').text_content()==word and page.locator('html').get_attribute('lang')==lang,tag+' monolingual clue and interface')
            check(page.locator('#word-mode-mono').get_attribute('aria-pressed')=='true' and meaning not in page.locator('#word-canvas').get_attribute('aria-label'),tag+' accessible clue and selected mode')
            check(snap()==initial,tag+' mono zero rail motion')
            page.locator('#word-mode-bilingual').tap();scroll_top()
            check(page.locator('#word-clue').text_content()==meaning and page.locator('#word-mode-bilingual').get_attribute('aria-pressed')=='true',tag+' bilingual restored')
            check(snap()==initial,tag+' bilingual zero rail motion')
            after=page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-rain-v1')).sessions."+lang)
            check(before==after,tag+' checkpoint unchanged')
            check(not errors,tag+' no script errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
