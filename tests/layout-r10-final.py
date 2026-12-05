"""R10 final: legal replay to terminal states through real UI, expert board touch geometry, swipe."""
import re,sys,base64,os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'; html=(assets/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(assets/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(assets/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
html=re.sub(r'src="(art/[^"]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((assets/m[1]).read_bytes()).decode()+'"',html)
html=html.replace('<head>','''<head><script>const fixtureStorage=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>fixtureStorage.get(k)??null,setItem:(k,v)=>fixtureStorage.set(k,String(v)),removeItem:k=>fixtureStorage.delete(k)}});window.requestAnimationFrame=cb=>1;</script>''',1)
checks=[]
def ck(ok,msg):checks.append(bool(ok));print(('PASS ' if ok else 'FAIL ')+msg,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':320,'height':640},is_mobile=True,has_touch=True,device_scale_factor=1,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html)
 def click(sel):page.locator(sel).first.evaluate('e=>e.click()')
 def get(id):return page.evaluate('id=>JSON.parse(fixtureStorage.get(`bulmaca-plus-r10-${id}-v1-tr`))',id)
 def state(id):return page.evaluate('id=>BulmacaR10.restore(fixtureStorage.get(`bulmaca-plus-r10-${id}-v1-tr`),id).state',id)
 def put(id,value):page.evaluate('([id,v])=>fixtureStorage.set(`bulmaca-plus-r10-${id}-v1-tr`,JSON.stringify(v))',[id,value])
 def open(id):click(f'.mode-choice-grid [data-action="{id}"]')
 def back():click('.top-back')
 # Generate LEGAL replay for each game; UI performs last action and persists terminal result.
 fixtures=page.evaluate('''()=>{const E=BulmacaR10,r=n=>Array.from({length:n},(_,i)=>i);let output={};for(const id of E.ids){let s=E.create(id,37),actions=[];const a=(type,i,dir)=>{let x={type};if(i!==undefined)x.i=i;if(dir!==undefined)x.dir=dir;let n=E.act(s,x);if(n!==s){actions.push(x);s=n;}};
 if(id==='mines'){a('open',0);for(let i=0;i<s.w*s.h;i++)if(!s.mines.includes(i)&&!s.open.includes(i))a('open',i);}
 if(id==='tiles2048'){for(let k=0;k<3000&&s.phase==='play';k++){let dirs=['left','down','right','up'];a('move',undefined,dirs[(k+Math.floor(k/7))%4]);}}
 if(id==='nonogram'){let n=s.n,pat=r(1<<n).map(m=>r(n).map(i=>m>>i&1)),eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y),opts=s.row.map(c=>pat.filter(p=>eq(E.runs(p),c))),cs=s.col.map(c=>pat.filter(p=>eq(E.runs(p),c)));function solve(rows,cols){if(rows.length===n)return rows.flat();for(const p of opts[rows.length]){let q=cols.map((a,i)=>a.filter(v=>v[rows.length]===p[i]));if(q.every(x=>x.length)){let z=solve([...rows,p],q);if(z)return z;}}}solve([],cs).forEach((v,i)=>{if(v)a('fill',i);});}
 if(id==='slide15'){let z=15,prev=-1,seq=[],rng=37;for(let k=0;k<180;k++){let ns=E.neighbors(z,4,4,false).filter(j=>j!==prev);rng=(Math.imul(rng,1664525)+1013904223)>>>0;let j=ns[Math.floor(rng/4294967296*ns.length)];seq.push(z);prev=z;z=j;}for(const i of seq.reverse()){a('slide',i);if(s.phase!=='play')break;}}
 if(id==='reversi'){for(let k=0;k<70&&s.phase==='play';k++){let m=E.legal(s.board,1);m.length?a('place',m[k%m.length]):a('pass');}}
 if(id==='four'){for(let k=0;k<42&&s.phase==='play';k++){let m=r(7).filter(i=>!s.board[i]);a('drop',m[k%m.length]);}}
 if(id==='mastermind'){s.code.forEach(i=>a('color',i));a('submit');}
 if(id==='memory'){for(let v=0;v<s.n;v++)r(s.board.length).filter(i=>s.board[i]===v).forEach(i=>a('flip',i));}
 if(s.phase==='play')throw Error(id+' not terminal');let last=actions.pop();output[id]={raw:{v:1,id,seed:37,level:'easy',actions},last,phase:s.phase};}return output;}''')
 for id,f in fixtures.items():
  put(id,f['raw']);open(id);pre='#screen-'+id+' ';ck(state(id)['phase']=='play',id+' resumes legal near-finish');a=f['last'];typ=a['type']
  if typ=='move':click(pre+f'.r10-controls [aria-label="{a["dir"]}"]')
  elif typ=='submit':click(pre+'.r10-controls button:last-child')
  elif typ=='pass':click(pre+'.r10-controls button:last-child')
  else:click(pre+f'[data-cell="{a["i"]}"]')
  ck(state(id)['phase']==f['phase'],id+' real terminal '+f['phase']);ck(page.locator(pre+'.r10-status').inner_text().startswith(('Kazandın!','Oyun bitti.','Berabere.')),id+' localized end label');saved=get(id);back();open(id);ck(get(id)==saved and state(id)['phase']==f['phase'],id+' completed save restored');back()
 # R9 classic save protection (both modes) and explicit reset.
 for oldid in ['sudoku','battle']:
  oldkey='bulmaca-plus-'+oldid+'-v1-tr'
  page.evaluate('k=>fixtureStorage.set(k,"corrupt-r9")',oldkey);open(oldid)
  ck(page.evaluate('k=>fixtureStorage.get(k)',oldkey)=='corrupt-r9',oldid+' old corrupt bytes retained')
  ck('Kayıt okunamadı' in page.locator('#'+oldid+'-status').inner_text(),oldid+' corrupt status shown')
  click('#'+oldid+'-new');ck(page.evaluate('k=>fixtureStorage.get(k)',oldkey)=='corrupt-r9',oldid+' first confirm retains bytes')
  click('#'+oldid+'-new');ck(page.evaluate('k=>JSON.parse(fixtureStorage.get(k)).v',oldkey)==1,oldid+' explicit reset succeeds');back()
 # Corruption must not overwrite until second explicit reset.
 put('mines',{'v':1,'id':'mines','seed':37,'level':'invalid','actions':[]});open('mines');ck('Kayıt okunamadı' in page.locator('#screen-mines .r10-status').inner_text(),'corrupt save quarantine');ck(get('mines')['level']=='invalid','corrupt bytes retained');click('#screen-mines .r10-new');ck(get('mines')['level']=='invalid','first confirmation retains data');click('#screen-mines .r10-new');ck(get('mines')['level']=='easy','explicit reset only');
 page.locator('#screen-mines .r10-level').select_option('hard');click('#screen-mines .r10-new');click('#screen-mines .r10-new');grid=page.locator('#screen-mines .r10-board');geom=grid.evaluate('e=>({w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight,cell:e.firstChild.getBoundingClientRect().width})');ck(geom['cell']>=36 and geom['sw']>geom['w'] and geom['sh']>geom['h'],'expert scrolls with 36px cells');ck(page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'expert no page horizontal overflow');grid.evaluate('e=>{e.scrollLeft=e.scrollWidth;e.scrollTop=e.scrollHeight}');grid.locator('[data-cell="479"]').tap();ck(479 in state('mines')['open'],'expert far cell real tap');ck(grid.evaluate('e=>e.scrollLeft>0&&e.scrollTop>0'),'expert scroll retained after move');
 if os.getenv('R10_FINAL_SHOTS'):page.screenshot(path=os.path.join(os.environ['R10_FINAL_SHOTS'],'expert-mines.png'),full_page=True)
 back();put('tiles2048',{'v':1,'id':'tiles2048','seed':37,'level':'easy','actions':[]});open('tiles2048');direction=page.evaluate('''()=>{let s=BulmacaR10.create('tiles2048',37);return ['left','right','up','down'].find(dir=>BulmacaR10.act(s,{type:'move',dir})!==s)}''');box=page.locator('#screen-tiles2048 .r10-board').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2;dx,dy={'left':(-70,0),'right':(70,0),'up':(0,-70),'down':(0,70)}[direction];cdp=page.context.new_cdp_session(page);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx,'y':y+dy}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});ck(get('tiles2048')['actions']==[{'type':'move','dir':direction}],'2048 real swipe one move');back()
 put('nonogram',{'v':1,'id':'nonogram','seed':37,'level':'hard','actions':[]});open('nonogram');ck(page.locator('#screen-nonogram .r10-hint').evaluate_all('es=>es.every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)'),'hard nonogram all clues fit');ck(not errors,'no page JS errors '+str(errors));
 if os.getenv('R10_FINAL_SHOTS'):page.screenshot(path=os.path.join(os.environ['R10_FINAL_SHOTS'],'hard-nonogram.png'),full_page=True)
 b.close()
print(f'{sum(checks)}/{len(checks)} passed');sys.exit(0 if all(checks) else 1)
