from pathlib import Path
import re,base64,os
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'src="(art/[^"]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((assets/m[1]).read_bytes()).decode()+'"',html)
html=html.replace('<head>','<head><script>const fixtureStorage=new Map();Object.defineProperty(window,"localStorage",{value:{getItem:k=>fixtureStorage.has(k)?fixtureStorage.get(k):null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});</script>',1)
count=0
def check(ok,label):
 global count
 assert ok,label
 count+=1; print('PASS',label,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 for w,h in [(320,640),(390,844),(412,915)]:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}x{h}'
  def tap(s):page.locator(s).first.tap(timeout=5000)
  cards=page.locator('.mode-choice-grid .mode-choice');check(cards.count()==15,tag+' fifteen cards');
  check(all(cards.nth(i).bounding_box()['width']>=48 and cards.nth(i).bounding_box()['height']>=48 for i in range(15)),tag+' card touch targets')
  check(page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),tag+' no horizontal overflow')
  for mode in ['hunt','cross','clue']:
   tap(f'.mode-choice-grid [data-action="{mode}"]');check(page.locator('#screen-'+mode).is_visible(),tag+' opens '+mode)
   if mode=='clue':
    check(page.locator('#clue-category').input_value()=='mixed-phone-v4',tag+' mixed default');check(page.evaluate("JSON.parse(localStorage.getItem('crystal-clue-crossword-v1-tr')).category==='mixed-phone-v4'"),tag+' mixed stored')
   tap(f'#screen-{mode} [data-action="home"]')
  tap('#screen-home [data-action="settings"]')
  for key,value in [('music',25),('sound',180)]:
   field=page.locator('#setting-'+key+'-volume');check(field.is_visible(),tag+' '+key+' slider visible');field.evaluate('(e,v)=>{e.value=String(v);e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}',value);check(page.locator('#setting-'+key+'-volume-value').inner_text()==str(value)+'%',tag+' '+key+' percentage')
  check(page.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('crystal-kingdom-save-v1')).settings;return s.musicVolume===25&&s.soundVolume===180})()"),tag+' independent stored volumes')
  page.locator('#setting-language').select_option('en');check(page.locator('#screen-settings').inner_text().find('Effect volume')>=0,tag+' English volume labels');tap('#screen-settings [data-action="home"]');check(page.locator('#home-clue-title').inner_text()=='Clue Crossword',tag+' English dashboard');check(not errors,tag+' no runtime errors '+str(errors));page.close()
 b.close()
print('TOTAL',count)
