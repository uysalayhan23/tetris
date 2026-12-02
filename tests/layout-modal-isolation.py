"""Real Chromium keyboard, DOM, touch event and modal accessibility; no Android device."""
import os,re,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=()=>1;
function gesture(id,type,x,y){const canvas=document.getElementById(id),p={clientX:x,clientY:y};const e=new Event(type,{bubbles:true});Object.defineProperties(e,{changedTouches:{value:[p]},touches:{value:type==='touchstart'?[p]:[]}});canvas.dispatchEvent(e);}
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
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1)
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            setup="<script>const campaign=new ProgressionStore();campaign.setSetting('language','LANG');</script>".replace('LANG',lang)
            page.set_content(html.replace(marker,setup+marker,1));tag=f'{w}x{h} {lang}'
            def click(sel):page.locator(sel).first.evaluate('e=>e.click()')
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            def saved():return page.evaluate("fixtureStorage.get('crystal-kingdom-active-v1')")
            def focus_inside():return page.evaluate("document.getElementById('modal').contains(document.activeElement)")
            click('#screen-home [data-action="start"]');initial=snap();old=saved()
            page.locator('.game-controls [data-action="left"]').focus();page.evaluate("window.importGameBackup('invalid json')")
            check(focus_inside(),tag+' error dialog receives focus')
            check(page.evaluate("document.querySelector('main').inert && document.querySelector('header').inert && document.getElementById('modal').getAttribute('aria-describedby')==='modal-body'"),tag+' background inert and description linked')
            click('.game-controls [data-action="left"]');check(saved()==old,tag+' background synthetic click cannot move board')
            page.keyboard.press('Tab');page.keyboard.press('Shift+Tab');check(focus_inside(),tag+' tab stays within dialog')
            page.evaluate('window.gameBack()');check(page.locator('#modal').is_hidden() and page.evaluate("document.activeElement.dataset.action==='left' && !document.querySelector('main').inert"),tag+' back restores originating focus and background')
            page.evaluate("gesture('game-canvas','touchstart',100,100)");page.evaluate("window.importGameBackup('invalid json')");page.evaluate('window.gameBack()');page.evaluate("gesture('game-canvas','touchend',160,100)")
            # Compare position, not save timestamps.
            check(json.loads(saved())['checkpoint']['active']==json.loads(old)['checkpoint']['active'],tag+' pre-modal gesture invalidated')
            before=page.evaluate('Object.fromEntries(fixtureStorage)');data=json.loads(before['crystal-kingdom-save-v1']);data['coins']=123
            page.evaluate('(data)=>window.importGameBackup(JSON.stringify({format:"crystal-kingdom",state:data}))',data)
            page.keyboard.press('Escape');check(page.locator('#modal').is_hidden() and page.evaluate('Object.fromEntries(fixtureStorage)')==before,tag+' escape cancels campaign consent')
            check(snap()==initial,tag+' modal focus and keyboard zero rail motion')
            # Ensure clean navigation on old implementation too so RED does not time out.
            if page.locator('#modal').is_visible():page.evaluate('window.gameBack()')
            click('.top-back');click('#screen-home [data-action="words"]')
            word=page.evaluate("CrystalWordLearningBackup.create({progress:JSON.parse(fixtureStorage.get('crystal-word-rain-v1')),mastery:CrystalWordMastery.create().toCheckpoint(),review:null})")
            page.locator('#word-learning-details').evaluate('e=>e.open=true');page.locator('#screen-words [data-action="word-backup-import"]').focus();page.evaluate('(s)=>window.importWordLearningBackup(s)',word)
            check(focus_inside(),tag+' word backup dialog receives focus')
            page.keyboard.press('Escape');check(page.locator('#modal').is_hidden() and page.evaluate("document.activeElement.dataset.action==='word-backup-import'"),tag+' escape cancels word consent and restores focus')
            if page.locator('#modal').is_visible():page.evaluate('window.gameBack()')
            before_word=page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-rain-v1')).sessions.en.active")
            page.evaluate("gesture('word-canvas','touchstart',100,100)");page.evaluate("window.importWordLearningBackup('invalid json')");page.evaluate('window.gameBack()');page.evaluate("gesture('word-canvas','touchend',160,100)")
            check(page.evaluate("JSON.parse(fixtureStorage.get('crystal-word-rain-v1')).sessions.en.active")==before_word,tag+' pre-modal word gesture invalidated')
            check(not errors,tag+' no page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
