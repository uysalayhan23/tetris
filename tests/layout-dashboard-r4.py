"""Real Chromium dashboard card equality, responsive geometry, navigation and localization."""
import base64, os, re, sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'src="(art/[^"]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((assets/m[1]).read_bytes()).decode()+'"',html)
html=html.replace('<head>','<head><script>const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});</script>',1)
checks=[]
def check(ok,label,detail=''):
 checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+label+' '+str(detail),flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 cases=[(320,568)] if '--red' in sys.argv else [(320,568),(360,640),(390,844),(412,915),(720,1000),(844,390)]
 for w,h in cases:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion=os.environ.get('R4_MOTION','reduce'));errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
  def click(s):page.locator(s).first.evaluate('e=>e.click()')
  def inspect():return page.evaluate('''()=>{const grid=document.querySelector('.mode-choice-grid'),r=grid.getBoundingClientRect();const cards=[...grid.querySelectorAll('.mode-choice')].map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e),i=e.firstElementChild.getBoundingClientRect(),t=e.querySelector('b'),sub=e.querySelector('small');const tr=t.getBoundingClientRect(),sr=sub.getBoundingClientRect();return {action:e.dataset.action,x:b.x,y:b.y,w:b.width,h:b.height,icon:[i.width,i.height],style:[s.display,s.borderRadius,s.borderWidth,s.padding,s.boxShadow,s.fontWeight,getComputedStyle(t).fontSize,getComputedStyle(t).fontWeight,getComputedStyle(t).padding,getComputedStyle(t).margin,getComputedStyle(t).borderWidth,getComputedStyle(t).backgroundImage,getComputedStyle(sub).fontSize,getComputedStyle(sub).fontWeight],inside:tr.left>=b.left-0.1&&tr.right<=b.right+0.1&&sr.bottom<=b.bottom-0.1&&sr.left>=b.left-0.1&&sr.right<=b.right+0.1&&t.scrollWidth<=t.clientWidth+1&&sub.scrollWidth<=sub.clientWidth+1};});return {cards,grid:[r.x,r.width],overflow:document.documentElement.scrollWidth>innerWidth+1}}''')
  for lang in ['tr','en']:
   if lang=='en':
    click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option('en');click('#screen-settings [data-action="home"]')
   d=inspect();a=d['cards'];tag=f'{w}x{h} {lang}';first=a[0];last=a[-1]
   check([c['action'] for c in a]==['start','words','hunt','cross','clue','sudoku','battle','mines','tiles2048','nonogram','slide15','reversi','four','mastermind','memory'],tag+' fifteen unique ordered modes')
   check(all(abs(c['w']-first['w'])<=0.04 and abs(c['h']-first['h'])<=0.04 for c in a),tag+' equal width and height',[(c['w'],c['h']) for c in a])
   check(all(c['style']==first['style'] for c in a),tag+' common button style')
   check(all(c['icon']==first['icon'] for c in a),tag+' equal icon frames')
   check(abs(last['x']+last['w']/2-(d['grid'][0]+d['grid'][1]/2))<=0.04,tag+' fifteenth card centered')
   check(all(c['inside'] for c in a) and not d['overflow'],tag+' no clipping or horizontal overflow')
   check(all(c['w']>=48 and c['h']>=48 for c in a),tag+' touch target')
   check(all(a[i]['y']==a[i+1]['y'] and a[i]['x']<a[i+1]['x'] for i in range(0,14,2)) and all(a[i]['y']<a[i+2]['y'] for i in range(0,14,2)),tag+' two columns and eight rows')
   # Vary dynamic progress and a wrapping localized title, without changing card geometry.
   page.evaluate('''()=>{document.querySelector('#continue-label').textContent='Bölüm 100 seni bekliyor';document.querySelector('#home-words-progress').textContent='EN 5/5 · TR 5/5';}''')
   after=inspect()['cards'];check(all([c[k] for k in ['x','y','w','h']]==[q[k] for k in ['x','y','w','h']] for c,q in zip(a,after)),tag+' progress text 0px movement',[(c['w'],c['h'],q['w'],q['h']) for c,q in zip(a,after)])
   if os.environ.get('R4_SCREENSHOT') and w==390 and lang=='tr':page.locator('.mode-choice-grid').screenshot(path=os.environ['R4_SCREENSHOT'])
   if '--red' not in sys.argv:
    for action,screen in [('words','words'),('hunt','hunt'),('cross','cross'),('clue','clue')]:
     click(f'.mode-choice-grid [data-action="{action}"]');check(page.locator('#screen-'+screen).is_visible(),tag+' opens '+action);click('#screen-'+screen+' [data-action="home"]')
    click('.mode-choice-grid [data-action="start"]');check(page.locator('#screen-play').is_visible(),tag+' opens start');page.locator('#modal [data-action="home"]').first.evaluate('e=>e.click()') if page.locator('#modal [data-action="home"]').count() else click('.top-back')
    if page.locator('#modal').is_visible():
     # Do not simulate gameplay: return to dashboard via real top navigation.
     page.reload();page.set_content(html)
   check(not errors,tag+' no JS errors',errors)
  page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
