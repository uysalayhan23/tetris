"""R6 real Chromium: active-screen palettes, cards, navigation, paint-only geometry."""
import base64,os,re,sys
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
expected={'home':'#007f91','play':'#185cc6','words':'#8846c5','hunt':'#008956','cross':'#c21990','clue':'#c22d57'}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 for w,h in [(320,568),(390,844),(720,1000)]:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
  def click(s):page.locator(s).first.evaluate('e=>e.click()')
  def paint():return page.evaluate('''()=>({theme:getComputedStyle(document.documentElement).getPropertyValue('--p-top').trim(),active:document.querySelector('.screen.active').id,background:getComputedStyle(document.querySelector('#app')).backgroundImage,overflow:document.documentElement.scrollWidth>innerWidth+1})''')
  def cards():
   page.wait_for_timeout(55) # Wait for the existing reduced-motion screen animation to settle.
   return page.evaluate('''()=>[...document.querySelectorAll('.mode-choice-grid .mode-choice')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {a:e.dataset.action,theme:s.getPropertyValue('--p-top').trim(),bg:s.backgroundImage,rect:[r.x+scrollX,r.y+scrollY,r.width,r.height]}})''')
  for lang in ['tr','en']:
   if lang=='en':click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option('en');click('#screen-settings [data-action="home"]')
   tag=f'{w}x{h} {lang}';before=cards();check(paint()['theme']==expected['home'],tag+' home palette');check(len(set(x['bg'] for x in before))==15,tag+' fifteen distinct card fills');check(all(x['rect'][2:]==before[0]['rect'][2:] for x in before),tag+' equal card sizes')
   if os.getenv('R6_SHOTS') and w==390 and lang=='tr':page.screenshot(path=str(Path(os.environ['R6_SHOTS'])/'home.png'),full_page=True)
   for action,screen in [('words','words'),('hunt','hunt'),('cross','cross'),('clue','clue'),('start','play')]:
    click(f'.mode-choice-grid [data-action="{action}"]');v=paint();check(v['active']=='screen-'+screen,tag+' real opens '+screen);check(v['theme']==expected[screen],tag+' theme '+screen,v['theme']);check(not v['overflow'],tag+' no overflow '+screen);check(v['background']!= '',tag+' painted shell '+screen)
    if os.getenv('R6_SHOTS') and w==390 and lang=='tr':
     # Hide a tutorial only through its real dismiss button, never alter app DOM.
     if screen=='play' and page.locator('#modal').is_visible():
      btn=page.locator('#modal button').first
      if btn.count():btn.evaluate('e=>e.click()')
     page.screenshot(path=str(Path(os.environ['R6_SHOTS'])/(screen+'.png')))
    if page.locator('#modal').is_visible():
     m=page.locator('#modal [data-action="home"]');m.first.evaluate('e=>e.click()') if m.count() else click('.top-back')
    else:click('.top-back')
    if not page.locator('#screen-home').is_visible():
     page.reload();page.set_content(html)
     if lang=='en':click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option('en');click('#screen-settings [data-action="home"]')
    check(paint()['theme']==expected['home'],tag+' restores home after '+screen)
    check([x['rect'] for x in cards()]==[x['rect'] for x in before],tag+' card geometry stable '+screen)
   check(not errors,tag+' no JS errors',errors)
  page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
