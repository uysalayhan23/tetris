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
def check(ok,label):
    checks.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(html);page.wait_for_timeout(100)
        def tap(sel):page.locator(sel).first.tap(timeout=2500)
        def rail(mode):return page.evaluate('''mode=>[...document.querySelectorAll(mode+' button')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.action,...[r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100)]})''',mode)
        def visible(s):return all(0<=x and x+width<=w+.1 and y>=0 and y+height<=h+.1 and width>=47.99 and height>=48 for _,x,y,width,height in s)
        tag=f'{w}x{h}'
        tap('#screen-home [data-action="start"]');page.wait_for_timeout(150)
        begin=page.locator('#modal [data-action="begin"]')
        if begin.is_visible():begin.tap();page.wait_for_timeout(100)
        tetris=rail('.game-controls')
        check(page.locator('#screen-play').is_visible() and visible(tetris),tag+' Tetris actual initial touch targets')
        for action in ['left','right','rotate','hold','down','drop','right','drop']:
            tap('.game-controls [data-action="'+action+'"]')
        check(rail('.game-controls')==tetris,tag+' Tetris real actions keep geometry')
        tap('#screen-play [data-action="pause"]')
        check(page.locator('#modal').is_visible(),tag+' pause overlay opens')
        check(page.locator('#modal [data-action="resume"]').is_visible(),tag+' resume accessible')
        tap('#modal [data-action="resume"]')
        check(rail('.game-controls')==tetris,tag+' Tetris resume keeps geometry')
        tap('.top-back');tap('#screen-home [data-action="words"]');page.wait_for_timeout(150)
        words=rail('.word-controls')
        check(page.locator('#screen-words').is_visible() and visible(words),tag+' Word Rain actual initial touch targets')
        for action in ['word-left','word-right','word-down','word-drop','word-right','word-drop','word-left','word-drop']:
            tap('.word-controls [data-action="'+action+'"]')
        check(rail('.word-controls')==words,tag+' Word Rain real actions keep geometry')
        tap('#screen-words [data-action="word-lang"][data-id="tr"]');page.wait_for_timeout(80)
        check(rail('.word-controls')==words,tag+' actual practice language switch stable')
        tap('#screen-words [data-action="word-hint"]');page.wait_for_timeout(80)
        check(rail('.word-controls')==words,tag+' actual hint activation stable')
        tap('#screen-words [data-action="word-hint"]');tap('#screen-words [data-action="word-restart"]')
        check(rail('.word-controls')==words,tag+' actual restart stable')
        check(not errors,tag+' no JavaScript page errors: '+str(errors))
        page.close()
        # A deterministic, genuine game checkpoint before its seventh unsuccessful drop.
        # Only the unlocked-stage fixture is synthetic; bomb earning/axis changes use the real engine.
        fixture=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
        fixture_errors=[];fixture.on('pageerror',lambda e:fixture_errors.append(str(e)))
        marker='<script>'+ (assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
        setup="""<script>const bombFixture=CrystalWordRain.create({language:'en',stage:1,seed:7,queue:Array(9).fill('C')});for(let i=0;i<6;i++)bombFixture.hardDrop();fixtureStorage.set('crystal-word-rain-v1',JSON.stringify({version:1,language:'en',unlocked:{en:5,tr:1},sessions:{en:bombFixture.toCheckpoint(),tr:null}}));</script>"""
        assert marker in html
        fixture.set_content(html.replace(marker,setup+marker,1));fixture.wait_for_timeout(80)
        fixture.locator('#screen-home [data-action="words"]').tap();fixture.wait_for_timeout(80)
        def fgeom(selector):return fixture.evaluate("""selector=>Object.fromEntries([...document.querySelectorAll(selector)].filter(e=>!e.hidden).map(e=>[e.id||e.dataset.action+'-'+(e.dataset.id||''),['x','y','width','height'].map(k=>Math.round(e.getBoundingClientRect()[k]*100)/100)]))""",selector)
        fixed=fgeom('.word-controls button');options=fgeom('.word-options button')
        fixture.locator('.word-controls [data-action="word-drop"]').tap()
        check(fixture.locator('#word-bomb-switch').is_visible(),tag+' real seventh miss earns bomb action')
        revealed=fgeom('.word-options button')
        check(fgeom('.word-controls button')==fixed and all(revealed.get(k)==v for k,v in options.items()),tag+' bomb reveal does not move existing controls')
        before_axis=fixture.locator('#word-active').inner_text()
        fixture.locator('#word-bomb-switch').tap()
        check(fixture.locator('#word-active').inner_text()!=before_axis,tag+' genuine bomb axis switch')
        check(fgeom('.word-controls button')==fixed,tag+' bomb axis tap preserves main rail')
        fixture.locator('.word-controls [data-action="word-drop"]').tap()
        check(not fixture.locator('#word-bomb-switch').is_visible() and fgeom('.word-controls button')==fixed,tag+' bomb use hides action without moving main rail')
        fixture.evaluate('scrollTo(0,0)');fixture.wait_for_timeout(50)
        stages=fgeom('.word-stagebar button,.word-language-group button,.word-options button')
        fixture.locator('#screen-words [data-action="word-stage"][data-id="5"]').tap();fixture.wait_for_timeout(80)
        after_stage=fgeom('.word-stagebar button,.word-language-group button,.word-options button')
        check(fixture.locator('#word-stagebar').get_attribute('data-stage')=='5' and fgeom('.word-controls button')==fixed and all(after_stage.get(k)==v for k,v in stages.items() if k in after_stage),tag+' genuine stage change retains command slots')
        check(not fixture_errors,tag+' deterministic bomb and stage run has no page errors '+str(fixture_errors))
        fixture.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed, {len(checks)-sum(checks)} failed')
sys.exit(0 if all(checks) else 1)
