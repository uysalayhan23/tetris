"""Real Chromium DOM and engines with controlled visibility and frame timestamps (not Android)."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map(),failWrites=new Set();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>{if(failWrites.has(k))throw Error('fixture write failure');fixtureStorage.set(k,String(v))},removeItem:k=>fixtureStorage.delete(k)}});
let fixtureFrame,fixtureTime=100,fixtureClock=1796198400000,fixtureHidden=false;
window.requestAnimationFrame=fn=>{fixtureFrame=fn;return 1;};Date.now=()=>fixtureClock;
Object.defineProperty(document,'hidden',{get:()=>fixtureHidden});
window.setFixtureVisibility=hidden=>{fixtureHidden=hidden;document.dispatchEvent(new Event('visibilitychange'));};
window.advanceFixture=ms=>{fixtureTime+=ms;fixtureClock+=ms;fixtureFrame(fixtureTime);};
</script>''',1)
marker='<script>'+(assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
assert marker in html
setup='''<script>const campaign=new ProgressionStore();campaign.setSetting('language','LANG');
const e=new TetrisEngine({seed:7,...CrystalCampaign.createLevelSetup(CrystalCampaign.LEVELS[0])});e.start();
for(const y of [18,19])for(let x=0;x<10;x++)if(x!==4&&x!==5)e.board[y][x]='J';e._spawn('O');
fixtureStorage.set('crystal-kingdom-active-v1',JSON.stringify({version:1,levelId:1,checkpoint:e.exportCheckpoint()}));</script>'''
checks=[]
def check(ok,label):
    checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label,flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(320,640),(360,760),(390,844),(412,915)]:
        for lang in ['tr','en']:
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='no-preference')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content(html.replace(marker,setup.replace('LANG',lang)+marker,1));tag=f'{w}x{h} {lang}'
            def click(selector):page.locator(selector).first.evaluate('e=>e.click()')
            def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})''')
            click('#screen-home [data-action="start"]');initial=snap()
            page.evaluate("window.importGameBackup('invalid json')")
            dialog=page.locator('#modal-title').text_content();page.evaluate('setFixtureVisibility(true)')
            check(page.locator('#modal-title').text_content()==dialog,tag+' background preserves existing dialog')
            check(snap()==initial,tag+' unchanged Tetris rail during background')
            page.evaluate('setFixtureVisibility(false)');page.keyboard.press('Escape');click('.game-controls [data-action="drop"]')
            saved=page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-save-v1'))")
            active=lambda:page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-active-v1'))")
            check(saved['completed']['1']['plays']==1 and active()['levelId']==2 and active()['checkpoint']['status']=='playing' and page.locator('#modal').is_hidden(),tag+' genuine win awarded once and automatic playable next stage')
            page.keyboard.press('Escape');check(page.locator('#screen-play').is_visible() and page.locator('#modal [data-action="resume"]').is_visible() and active()['checkpoint']['status']=='paused',tag+' escape pauses the automatically advanced game')
            page.keyboard.press('Escape');check(page.locator('#modal').is_hidden() and active()['checkpoint']['status']=='playing',tag+' escape resumes new stage')
            click('.top-back');check(page.locator('#screen-home').is_visible() and page.locator('#modal').is_hidden() and active()['levelId']==2,tag+' explicit back preserves next stage')
            click('#screen-home [data-action="start"]');check(page.locator('#screen-play').get_attribute('data-level')=='2' and snap()==initial,tag+' next game and stable rail')
            click('.top-back');click('#screen-home [data-action="words"]')
            def word_snap():return page.evaluate("[...document.querySelectorAll('.word-controls button')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})")
            words=word_snap();page.evaluate('advanceFixture(20);setFixtureVisibility(true)')
            before=page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")
            page.evaluate('for(let i=0;i<30;i++)advanceFixture(200)')
            check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==before,tag+' hidden lesson does not advance')
            page.evaluate('setFixtureVisibility(false);advanceFixture(60000)')
            check(word_snap()==words,tag+' resumed word rail unchanged')
            click('.top-back');check(page.evaluate("fixtureStorage.get('crystal-word-rain-v1')")==before,tag+' first resumed frame excludes hidden time')
            check(not errors,tag+' no JS errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
