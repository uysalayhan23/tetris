"""R10 actual Chromium UI, recorded interactions, resume and screenshots."""
import re,sys,json,base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'; html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'src="(art/[^"]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((assets/m[1]).read_bytes()).decode()+'"',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
ids=['mines','tiles2048','nonogram','slide15','reversi','four','mastermind','memory']; checks=[]
def ck(ok,msg):checks.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+msg,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 cases=[(320,640,'tr'),(390,844,'tr'),(412,915,'en'),(720,1000,'en')]
 if len(sys.argv)>1:cases=[cases[int(sys.argv[1])]]
 for w,h,lang in cases:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}/{lang}'
  def click(sel):page.locator(sel).first.evaluate('e=>e.click()')
  def get(mode):return page.evaluate('([id,l])=>JSON.parse(fixtureStorage.get(`bulmaca-plus-r10-${id}-v1-${l}`))',[mode,lang])
  def state(mode):return page.evaluate('([id,l])=>BulmacaR10.restore(fixtureStorage.get(`bulmaca-plus-r10-${id}-v1-${l}`),id).state',[mode,lang])
  def fits():return page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  if lang=='en':click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option('en');click('#screen-settings [data-action="home"]')
  cards=page.evaluate('''()=>[...document.querySelectorAll('.mode-choice-grid .mode-choice')].map(e=>{let r=e.getBoundingClientRect();return [e.dataset.action,r.width,r.height,getComputedStyle(e).getPropertyValue('--p-top').trim()]})''');ck([c[0] for c in cards]==['start','words','hunt','cross','clue','sudoku','battle']+ids,tag+' 15 ordered cards');ck(all(abs(c[1]-cards[0][1])<.05 and abs(c[2]-cards[0][2])<.05 for c in cards),tag+' equal card sizes');ck(len(set(c[3] for c in cards))==15,tag+' unique card palettes');ck(fits(),tag+' dashboard fits')
  if w==390 and os.getenv('R10_SHOTS'):page.screenshot(path=os.path.join(os.environ['R10_SHOTS'],'dashboard.png'),full_page=True)
  old=page.evaluate('()=>[...fixtureStorage].filter(([k])=>!k.startsWith("bulmaca-plus-r10-"))');
  for mode in ids:
   prefix='#screen-'+mode+' ';page.locator(f'.mode-choice-grid [data-action="{mode}"]').tap(timeout=5000);ck(page.locator(prefix+'.r10-board').is_visible(),tag+' opens '+mode);ck(fits(),tag+' fits '+mode);ck(page.evaluate('getComputedStyle(document.documentElement).getPropertyValue("--p-top").trim()')==next(c[3] for c in cards if c[0]==mode),tag+' theme '+mode);s=state(mode);before=get(mode)
   if mode=='mines':click(prefix+'[data-cell="0"]');ck(len(state(mode)['open'])>=4,tag+' mines safe opening')
   elif mode=='tiles2048':
    for direction in ['left','right','up','down']:
     click(prefix+f'.r10-controls [aria-label="{direction}"]')
     if get(mode)!=before:break
    ck(state(mode)['moves']>=1,tag+' 2048 move')
   elif mode=='nonogram':click(prefix+'[data-cell="0"]');ck(state(mode)['board'][0]==1,tag+' nonogram fill')
   elif mode=='slide15':page.locator(prefix+'.r10-cell:enabled').first.tap();ck(state(mode)['moves']==1,tag+' 15 slide')
   elif mode=='reversi':click(prefix+'.r10-cell:enabled');ck(state(mode)['moves']==1 and sum(v!=0 for v in state(mode)['board'])>=6,tag+' reversi turn')
   elif mode=='four':click(prefix+'[data-cell="3"]');ck(state(mode)['moves']==1 and sum(v!=0 for v in state(mode)['board'])==2,tag+' four alternating turns')
   elif mode=='mastermind':
    for _ in range(4):click(prefix+'.r10-controls button')
    click(prefix+'.r10-controls button:last-child');ck(len(state(mode)['rows'])==1,tag+' mastermind score')
   elif mode=='memory':click(prefix+'[data-cell="0"]');ck(state(mode)['up']==[0],tag+' memory face up')
   saved=get(mode);ck(saved!=before,tag+' saved move '+mode)
   if w==390 and os.getenv('R10_SHOTS'):page.screenshot(path=os.path.join(os.environ['R10_SHOTS'],mode+'.png'),full_page=True)
   click('.top-back');click(f'.mode-choice-grid [data-action="{mode}"]');ck(get(mode)==saved,tag+' resume '+mode);click(prefix+'.r10-new');ck(get(mode)==saved,tag+' new requires confirmation '+mode);click(prefix+'.r10-new');ck(get(mode)['actions']==[],tag+' new game '+mode);click('.top-back')
  ck(page.evaluate('(old)=>old.every(([k,v])=>fixtureStorage.get(k)===v)',old),tag+' existing records unchanged');ck(not errors,tag+' no JS errors '+str(errors));page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
