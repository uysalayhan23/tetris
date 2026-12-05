"""Real Chromium: automatic campaign transition, control geometry, gravity and pause.
No claim of a physical Android/WebView test."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^\"]+"','',html)
html=html.replace('<head>','''<head><script>
const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});
let nextFrame=null;window.requestAnimationFrame=f=>{nextFrame=f;return 1;};Date.now=()=>1796198400000;
</script>''',1)
marker='<script>'+(assets/'js/app.js').read_text().replace('</script','<\\/script')+'</script>'
assert marker in html
setup='''<script>
const campaign=new ProgressionStore();campaign.setSetting('language','LANG');
const id=STAGE;
for(let n=1;n<id;n++)if(!campaign.completeLevel(n,{score:100000,lines:100,combo:20,crystals:20,ice:20,locked:20,blooms:20}).ok)throw Error('Fixture progression');
const l=CrystalCampaign.LEVELS[id-1];
const e=new TetrisEngine({seed:7,level:l.gravityLevel,...CrystalCampaign.createLevelSetup(l)});e.start();
e.board=Array.from({length:20},()=>Array(10).fill(null));
for(const y of [18,19])for(let x=0;x<10;x++)if(x!==4&&x!==5)e.board[y][x]='J';
if(l.objective.type==='score')e.score=l.objective.target-1;
else if(l.objective.type==='lines')e.lines=Math.max(0,l.objective.target-2);
else if(l.objective.type==='combo'){e.combo=l.objective.target-1;e.maxCombo=e.combo;}
else throw Error('Unknown browser fixture');
e._spawn('O');fixtureStorage.set('crystal-kingdom-active-v1',JSON.stringify({version:1,levelId:id,checkpoint:e.exportCheckpoint()}));
</script>'''
checks=[]
def check(ok,label,detail=''):
 checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label+' '+str(detail),flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 for w,h,stage in [(320,568,1),(320,640,8),(360,760,20),(390,844,99),(412,915,14)]:
  for lang in ['tr','en']:
   page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce')
   errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
   page.set_content(html.replace(marker,setup.replace('LANG',lang).replace('STAGE',str(stage))+marker,1));tag=f'{w}x{h} {lang} {stage}->{stage+1}'
   def click(s):page.locator(s).first.evaluate('e=>e.click()')
   def snap():return page.evaluate('''()=>[...document.querySelectorAll('.game-controls button,#screen-play .play-heading button')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.action,r.x,r.y,r.width,r.height]})''')
   def state():return page.evaluate("JSON.parse(fixtureStorage.get('crystal-kingdom-active-v1'))")
   click('#screen-home [data-action="start"]');page.wait_for_timeout(300) # let the initial screen entry settle, not the level transition
   before=snap();initial_scroll=page.evaluate('scrollY')
   check(len(before)>=6 and all(row[3]>=47.99 and row[4]>=47.99 for row in before),tag+' valid touch targets')
   click('.game-controls [data-action="drop"]');s=state();after=snap()
   check(page.locator('#screen-play').get_attribute('data-level')==str(stage+1) and s['levelId']==stage+1,tag+' automatic next stage')
   check(not page.locator('#modal').is_visible() and s['checkpoint']['status']=='playing',tag+' no modal and playable checkpoint')
   if stage+1 in (9,15,25,35,55,76):
    check(page.evaluate(f"document.querySelector('.control-tip').textContent===CrystalI18n.tutorial(CrystalCampaign.LEVELS[{stage}],'{lang}')"),tag+' tutorial visible without modal')
   check(before==after and page.evaluate('scrollY')==initial_scroll,tag+' immediate 0px displacement',[] if before==after else [before,after])
   page.wait_for_timeout(300);settled=snap();check(before==settled and page.evaluate('scrollY')==initial_scroll,tag+' settled 0px displacement',[] if before==settled else [before,settled])
   check(page.evaluate(f"JSON.parse(fixtureStorage.get('crystal-kingdom-save-v1')).completed[{stage}].plays===1"),tag+' single reward receipt')
   old_y=s['checkpoint']['active']['y'];page.evaluate('''()=>{for(let t=100;t<=1700;t+=200)nextFrame(t);}''');click('#screen-play [data-action="pause"]');s=state()
   check(s['checkpoint']['status']=='paused' and s['checkpoint']['active']['y']>old_y,tag+' gravity progressed before manual pause')
   click('#modal [data-action="resume"]');check(state()['checkpoint']['status']=='playing' and not page.locator('#modal').is_visible(),tag+' manual resume')
   check(not errors,tag+' no JavaScript errors',errors);page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
