"""Actual bundled Word Rain scripts and real Chromium geometry, deterministic RAF.
Not an Android WebView or physical device test.
"""
import os, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)||null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});
window.requestAnimationFrame=cb=>{window.pendingFrame=cb;return 1};Date.now=()=>1796198400000;
</script>''',1)
marker='<script>'+(assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
assert marker in html
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        for language in ['en','tr']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            # Public motor operations build an honest 49-target-complete lesson.
            # The final letter is at its landing cell, one ms before gravity lock.
            setup='''<script>const lang="LANG";const g=CrystalWordRain.create({language:lang,seed:7,roundSize:50,catalogVersion:"kd02c-v1",orderSeed:42});
for(let n=0;n<50;n++){const word=g.getState().target.word,used=new Set();for(let i=0;i<word.length;i++){
 const x=[...word].findIndex((c,j)=>c===g.getState().active.value&&!used.has(j));if(x<0)throw Error('fixture letter');used.add(x);
 while(g.getState().active.x!==x)if(!g.move(Math.sign(x-g.getState().active.x)))throw Error('fixture move');
 if(n===49&&i===word.length-1){while(g.getState().active.y<11)g.softDrop();g.tick(1599);}else g.hardDrop();
}}const sessions={en:null,tr:null};sessions[lang]=g.toCheckpoint();if(!sessions[lang].targetWords.some(w=>CrystalWordRain.CATALOG_PACKS[lang][0].slice(50).some(e=>e.word===w)))throw Error("no new term");if(sessions[lang].wordsSolved!==49||sessions[lang].status!=='playing')throw Error('fixture progress');
fixtureStorage.set('crystal-word-rain-v1',JSON.stringify({version:1,language:lang,unlocked:{en:1,tr:1},sessions}));</script>'''.replace('LANG',language)
            page.set_content(html.replace(marker,setup+marker,1));page.locator('#screen-home [data-action="words"]').tap();page.wait_for_timeout(100)
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            initial=snap();tag=f'{w}x{h} {language}'
            check(page.locator('#word-progress').text_content().strip()=='49 / 50',tag+' restored new catalog 49/50 and not yet complete')
            page.locator('#word-hint-button').tap();page.locator('#word-pronounce').tap()
            check(page.locator('#word-slots').get_attribute('data-hint')=='1' and page.locator('#word-pronunciation').is_visible(),tag+' aid shown before lock')
            page.evaluate('window.pendingFrame(100);window.pendingFrame(101)')
            saved=page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-rain-v1'))")
            check(saved['sessions'][language]['status']=='won' and saved['unlocked'][language]==2,tag+' gravity unlock persisted immediately')
            check(page.locator('#word-slots').get_attribute('data-hint')=='0' and not page.locator('#word-pronunciation').is_visible(),tag+' stale help cleared')
            check(snap()==initial,tag+' gravity completion and help collapse zero rail motion')
            check(page.locator('#word-progress').text_content().strip()=='50 / 50' and page.locator('.word-recap-item').count()==50,tag+' completed 50 genuine words')
            next_button=page.locator('#word-next-stage');check(next_button.is_visible(),tag+' next stage action shown')
            next_button.tap();check(page.locator('#word-stagebar').get_attribute('data-stage')=='2' and snap()==initial,tag+' stage switch zero rail motion')
            check(page.locator('#word-progress').text_content().strip()=='0 / 50',tag+' new round starts at 0/50')
            newcp=page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-rain-v1')).sessions."+language)
            check(newcp['catalogVersion']=='kd02c-v1' and len(newcp['targetWords'])==50,tag+' new round uses pinned expanded catalog')
            check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
