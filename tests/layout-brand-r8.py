"""Actual Chromium: new public brand, bilingual headings, six screens; no Android claim."""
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
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 for w,h in [(320,568),(390,844),(720,1000)]:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
  def click(s):page.locator(s).first.evaluate('e=>e.click()')
  def lang_switch(lang):
   click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option(lang);click('#screen-settings [data-action="home"]')
  for lang in ['tr','en','tr']:
   if page.locator('html').get_attribute('lang')!=lang:lang_switch(lang)
   tag=f'{w}x{h} {lang}'
   check(page.title()=='Bulmaca+',tag+' document title')
   check(page.locator('.brand').inner_text().strip()=='Bulmaca+',tag+' visible name')
   check(page.locator('.hero-copy h1').inner_text().strip().splitlines()==(['On beş oyun.','Tek uygulama.'] if lang=='tr' else ['Fifteen games.','One app.']),tag+' localized main title',page.locator('.hero-copy h1').inner_text())
   check(page.locator('.hero-copy .eyebrow').inner_text()==('OYUNUNU SEÇ · BULMACA+' if lang=='tr' else 'CHOOSE YOUR GAME · BULMACA+'),tag+' localized eyebrow')
   check(page.locator('.brand-logo path').count()==4,tag+' vector logo')
   check(page.evaluate('''()=>{const logo=document.querySelector('.brand-logo').getBoundingClientRect(),bar=document.querySelector('.topbar').getBoundingClientRect(),brand=document.querySelector('.brand').getBoundingClientRect();return logo.width>=29&&logo.height>=29&&brand.right<=bar.right&&brand.left>=bar.left&&document.documentElement.scrollWidth<=innerWidth+1}'''),tag+' logo fits header')
   if w==390 and lang=='tr' and os.getenv('R8_SHOT'):page.screenshot(path=os.environ['R8_SHOT'],full_page=True,animations='disabled')
  check(not errors,f'{w}x{h} no JS errors',errors);page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
