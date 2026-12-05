"""Real Chromium, five fixed controls and bilingual labels; no Android claim."""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'\ssrc="art/[^"]+"','',html)
html=html.replace('<head>','<head><script>const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=()=>1;</script>',1)
checks=[]
def check(ok,label,detail=''):
 checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label+' '+str(detail),flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 for w,h in [(320,568),(360,760),(390,844),(412,915),(720,1000)]:
  for lang in ['tr','en']:
   page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
   def click(s):page.locator(s).first.evaluate('e=>e.click()')
   if lang=='en':
    click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option('en');click('#screen-settings [data-action="home"]')
   click('#screen-home [data-action="start"]');page.wait_for_timeout(250)
   if page.locator('#modal [data-action="begin"]').is_visible():click('#modal [data-action="begin"]')
   page.wait_for_timeout(150);tag=f'{w}x{h} {lang}'
   def snap():return page.evaluate('''()=>[...document.querySelectorAll('#screen-play .game-controls button')].map(e=>{let r=e.getBoundingClientRect(),s=e.querySelector('small');return {a:e.dataset.action,r:[r.x,r.y,r.width,r.height],label:s?.textContent,fit:!!s&&s.getBoundingClientRect().width<=r.width}})''')
   initial=snap();check([x['a'] for x in initial]==['left','right','rotate','down','drop'],tag+' exact DOM and tab order')
   check([x['label'] for x in initial]==(['SOL','SAĞ','DEĞİŞTİR','AŞAĞI','BIRAK'] if lang=='tr' else ['LEFT','RIGHT','ROTATE','DOWN','DROP']),tag+' bilingual captions', [x['label'] for x in initial])
   check(len(initial)==5 and max(x['r'][2] for x in initial)-min(x['r'][2] for x in initial)<.03 and all(x['r'][2]>=48 and x['r'][3]>=48 and x['fit'] for x in initial),tag+' equal readable touch targets',initial)
   check(all(x['r'][0]>=0 and x['r'][0]+x['r'][2]<=w+.1 and x['r'][1]>=0 and x['r'][1]+x['r'][3]<=h+.1 for x in initial),tag+' inside viewport')
   check(page.locator('.game-controls [data-action="hold"]').count()==0,tag+' no hold button')
   if os.getenv('R7_SHOT') and w==390 and lang=='tr':page.screenshot(path=os.environ['R7_SHOT'])
   for action in ['left','right','rotate','down','drop']:page.locator(f'.game-controls [data-action="{action}"]').tap(timeout=2500)
   check(snap()==initial,tag+' all actual taps zero displacement')
   click('#screen-play [data-action="pause"]');click('#modal [data-action="resume"]');check(snap()==initial,tag+' pause/resume zero displacement')
   check(not errors,tag+' no JS errors',errors);page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
