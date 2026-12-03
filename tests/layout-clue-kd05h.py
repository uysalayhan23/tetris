"""Real Chromium, KD-05H versioned categories and old Word Rain controls; not Android device acceptance."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();let failClue=false;Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)||null,setItem:(k,v)=>{if(failClue&&k.startsWith('crystal-clue-crossword'))throw Error('storage');fixtureStorage.set(k,String(v))},removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(390,844)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}x{h} {lang}'
            page.locator('#screen-home [data-action="words"]').tap();snap=lambda:page.evaluate("()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})");before=snap();old=page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")
            page.locator('.top-back').tap();page.locator('#home-clue-title').tap();page.locator('#clue-settings summary').tap();page.locator('#clue-lang-'+lang).tap();page.evaluate("document.getElementById('clue-settings').open=true")
            opts=page.locator('#clue-category option').evaluate_all('es=>es.map(e=>e.value)');check(all(x in opts for x in ['general-history','object-definitions','mixed-v7']),tag+' new bilingual categories available')
            category='general-history' if lang=='en' else 'object-definitions';page.locator('#clue-category').select_option(category);page.locator('#clue-new-label').tap();read=lambda:page.evaluate("JSON.parse(fixtureStorage.get('crystal-clue-crossword-v1-"+lang+"'))")
            cp=read();check(cp['version']=='clue-content-v7' and cp['category']==category,tag+' versioned new category');check(len(cp['slots'])==5,tag+' complete easy grid');check(all(s['sourceId'].startswith('kenet:' if lang=='tr' else 'history-kd05h:') for s in cp['slots']),tag+' source definitions')
            page.locator('.top-back').tap();page.locator('#home-clue-title').tap();check(read()==cp,tag+' resume unchanged');check(page.evaluate('document.documentElement.scrollWidth')<=w,tag+' no overflow')
            page.locator('.top-back').tap();page.locator('#screen-home [data-action="words"]').tap();check(snap()==before,tag+' original controls stable');check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==old,tag+' original record unchanged');check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
