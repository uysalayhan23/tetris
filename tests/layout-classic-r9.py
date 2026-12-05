"""Actual Chromium R9 interactions; no Android claim."""
import os,re,sys,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'src="(art/[^"]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((assets/m[1]).read_bytes()).decode()+'"',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
checks=[]
def check(ok,tag):
 checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+tag,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h,lang in [(320,568,'tr'),(390,844,'tr'),(412,915,'en'),(720,1000,'en')]:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);tag=f'{w}/{lang} '
  def click(s):page.locator(s).first.evaluate('e=>e.click()')
  def saved(key):return page.evaluate('(k)=>JSON.parse(fixtureStorage.get(k))',key)
  def back():click('.top-back')
  def fits():return page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  if lang=='en':click('#screen-home [data-action="settings"]');page.locator('#setting-language').select_option('en');click('#screen-settings [data-action="home"]')
  old=page.evaluate('()=>[...fixtureStorage].filter(([k,v])=>!k.startsWith("bulmaca-plus-")&&!k.startsWith("crystal-clue-crossword"))')
  cards=page.evaluate('()=>[...document.querySelectorAll(".mode-choice-grid .mode-choice")].map(e=>{let r=e.getBoundingClientRect();return [e.dataset.action,r.x,r.y,r.width,r.height]})')
  check([c[0] for c in cards]==['start','words','hunt','cross','clue','sudoku','battle','mines','tiles2048','nonogram','slide15','reversi','four','mastermind','memory'],tag+' fifteen cards');check(all(abs(c[3]-cards[0][3])<.05 and abs(c[4]-cards[0][4])<.05 for c in cards),tag+' equal sizes');check(fits(),tag+' dashboard fits')
  if w==390 and os.getenv('R9_SHOTS'):page.screenshot(path=os.path.join(os.environ['R9_SHOTS'],'dashboard.png'),full_page=True)
  click('[data-action="clue"]');key='crystal-clue-crossword-v1-'+lang;cp=saved(key);check(cp['category']=='mixed-phone-v4',tag+' clear default');check(not page.locator('#clue-letter').is_visible(),tag+' no separate visible letter box')
  for direction in ['a','d']:
   cp=saved(key);slot=next(s for s in cp['slots'] if s['dir']==direction);cells=slot['cells'];click(f'[data-clue-slot="{slot["id"]}"]');check(page.evaluate('document.activeElement.dataset.clueCell')==str(next((i for i in cells if str(i) not in cp['entries']),cells[0])),tag+direction+' clue focuses cell')
   # Reset focus to first cell without switching selected direction; type through real input events.
   page.locator(f'[data-clue-cell="{cells[0]}"]').focus();page.locator(f'[data-clue-cell="{cells[0]}"]').select_text()
   for j,letter in enumerate(slot['word']):
    c=cells[j];check(page.evaluate('document.activeElement.dataset.clueCell')==str(c),tag+direction+f' step {j}');page.keyboard.insert_text(letter)
   check(all(saved(key)['entries'].get(str(c))==slot['word'][j] for j,c in enumerate(cells)),tag+direction+' correct entries');check('clue-solved' in page.locator(f'[data-clue-slot="{slot["id"]}"]').get_attribute('class'),tag+direction+' solved green');check('clue-solved' in page.locator(f'[data-clue-cell="{cells[0]}"]').get_attribute('class'),tag+direction+' solved cell green')
   wrong='B' if slot['word'][0]=='A' else 'A';page.locator(f'[data-clue-cell="{cells[0]}"]').fill(wrong);check('clue-solved' not in page.locator(f'[data-clue-slot="{slot["id"]}"]').get_attribute('class'),tag+direction+' edit revokes green');page.locator(f'[data-clue-cell="{cells[0]}"]').fill(slot['word'][0])
  check(fits(),tag+' clue fits');check(page.evaluate('''()=>{const a=[...document.querySelectorAll('#clue-grid > span')].map(e=>e.getBoundingClientRect());return a.every(r=>Math.abs(r.width-a[0].width)<0.2&&Math.abs(r.height-a[0].height)<0.2&&Math.abs(r.width-r.height)<1.1)}'''),tag+' equal square clue cells');cp=saved(key);back();click('[data-action="clue"]');check(saved(key)==cp,tag+' clue resume');
  if w==390 and os.getenv('R9_SHOTS'):page.screenshot(path=os.path.join(os.environ['R9_SHOTS'],'clue.png'),full_page=True)
  back();click('[data-action="sudoku"]');key='bulmaca-plus-sudoku-v1-'+lang;s=saved(key);check(page.locator('#sudoku-grid button').count()==81,tag+' Sudoku board');check(page.locator('#sudoku-keys button').count()==9,tag+' keypad');i=next(i for i,n in enumerate(s['given']) if not n);j=next(i for i,n in enumerate(s['given']) if n);click(f'#sudoku-grid [data-cell="{j}"]');click('#sudoku-keys button');check(saved(key)['values'][j]==s['given'][j],tag+' given locked');click(f'#sudoku-grid [data-cell="{i}"]');click('#sudoku-note');click('#sudoku-keys button');check(saved(key)['notes'][i]==[1],tag+' note');click('#sudoku-undo');check(saved(key)['notes'][i]==[],tag+' undo');click('#sudoku-note');click(f'#sudoku-grid [data-cell="{i}"]');page.locator('#sudoku-keys button').nth(s['solution'][i]-1).evaluate('e=>e.click()');check(saved(key)['values'][i]==s['solution'][i],tag+' number entry');q=saved(key);back();click('[data-action="sudoku"]');check(saved(key)==q,tag+' Sudoku resume');check(fits(),tag+' Sudoku fits');
  if w==390 and os.getenv('R9_SHOTS'):page.screenshot(path=os.path.join(os.environ['R9_SHOTS'],'sudoku.png'),full_page=True)
  # Fill every non-given square via actual UI events.
  page.evaluate('''()=>{const s=JSON.parse(fixtureStorage.get('bulmaca-plus-sudoku-v1-'+document.documentElement.lang));for(let i=0;i<81;i++)if(!s.given[i]){document.querySelector('#sudoku-grid [data-cell="'+i+'"]').click();document.querySelectorAll('#sudoku-keys button')[s.solution[i]-1].click();}}''');check('tamamlandı' in page.locator('#sudoku-status').text_content() or 'solved' in page.locator('#sudoku-status').text_content(),tag+' Sudoku victory')
  back();click('[data-action="battle"]');key='bulmaca-plus-battle-v1-'+lang;check(page.locator('#battle-own button').count()==100,tag+' fleet grid');check(page.locator('#battle-start').is_disabled(),tag+' cannot start empty');click('#battle-own [data-cell="9"]');check(saved(key)['player']==[],tag+' rejects overflow');click('#battle-own [data-cell="0"]');check(len(saved(key)['player'])==1,tag+' places ship');click('#battle-own [data-cell="1"]');check(len(saved(key)['player'])==1,tag+' rejects overlap');click('#battle-undo');check(saved(key)['player']==[],tag+' removes ship');click('#battle-auto');check(len(saved(key)['player'])==5,tag+' auto fleet');click('#battle-start');check(page.locator('#battle-enemy button').count()==100,tag+' enemy board');check(page.locator('#battle-enemy .ship').count()==0,tag+' enemy ships hidden');q=saved(key);i=q['enemy'][0][0];click(f'#battle-enemy [data-cell="{i}"]');q=saved(key);check(q['playerShots']==[i] and len(q['enemyShots'])==1,tag+' alternating turn');check(page.locator(f'#battle-enemy [data-cell="{i}"]').is_disabled(),tag+' repeat disabled');back();click('[data-action="battle"]');check(saved(key)==q,tag+' battle resume');check(fits(),tag+' battle fits');
  if w==390 and os.getenv('R9_SHOTS'):page.screenshot(path=os.path.join(os.environ['R9_SHOTS'],'battle.png'),full_page=True)
  page.evaluate('''()=>{const s=JSON.parse(fixtureStorage.get('bulmaca-plus-battle-v1-'+document.documentElement.lang));for(const i of s.enemy.flat())if(!s.playerShots.includes(i))document.querySelector('#battle-enemy [data-cell="'+i+'"]').click();}''');check(saved(key)['phase']=='won',tag+' fleet victory');check(page.locator('#battle-enemy .sunk').count()==17,tag+' all ships sunk');back();check(page.locator('#screen-home').is_visible(),tag+' menu returns');check(not errors,tag+' no JS errors '+str(errors));check(page.evaluate('(old)=>old.every(([k,v])=>fixtureStorage.get(k)===v)',old),tag+' previous game records unchanged');page.close()
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
