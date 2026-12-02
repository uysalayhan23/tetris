"""Real Chromium DOM, actual Tetris engine, injected storage failure. Not physical Android."""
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
window.requestAnimationFrame=()=>1;Date.now=()=>1796198400000;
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
            check(len(initial)==6 and all(0<=x and x+width<=w+.1 and y>=0 and y+height<=h+.1 and width>=47.99 and height>=48 for x,y,width,height in initial),tag+' initial visible touch targets')
            page.evaluate("failWrites.add('crystal-kingdom-save-v1')");click('.game-controls [data-action="drop"]')
            pending=page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-active-v1'))")
            check(pending['checkpoint']['status']=='won' and page.locator('#modal [data-action="campaign-save-retry"]').is_visible(),tag+' genuine terminal checkpoint and retry UI')
            check(snap()==initial,tag+' failed reward modal zero control motion')
            page.evaluate("failWrites.delete('crystal-kingdom-save-v1')");click('#modal [data-action="campaign-save-retry"]')
            saved=page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-save-v1'))")
            check(saved['completed']['1']['plays']==1 and saved['unlockedLevel']==2 and saved['daily']['progress']['play']==1,tag+' retry records one win')
            check(not page.evaluate("fixtureStorage.has('crystal-kingdom-active-v1')") and snap()==initial,tag+' success cleanup and zero motion')
            click('#modal [data-action="next"]');check(page.locator('#screen-play').get_attribute('data-level')=='2' and snap()==initial,tag+' next level zero control motion')
            check(not errors,tag+' no JavaScript page errors '+str(errors));page.close()
    browser.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
