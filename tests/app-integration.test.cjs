const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assets = path.resolve(__dirname, '../app/src/main/assets');

test('all offline UI assets and six screens are bundled locally', () => {
  const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
  for (const screen of ['home','map','play','kingdom','quests','settings']) assert.match(html, new RegExp(`id="screen-${screen}"`));
  for (const js of ['engine','progression','i18n','controls','app']) {
    assert.match(html, new RegExp(`src="js/${js}\\.js"`));
    assert.ok(fs.statSync(path.join(assets, 'js', `${js}.js`)).size > 100);
  }
  assert.ok(fs.statSync(path.join(assets,'css','style.css')).size > 1000);
  assert.doesNotMatch(html, /https?:\/\//i);
});

test('frontend boots, starts a stage and applies real controls without DOM exceptions', () => {
  const html = fs.readFileSync(path.join(assets,'index.html'),'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  const noOp = () => {};
  // Simulate an older Android WebView Canvas without roundRect support.
  const ctx = {clearRect:noOp,fillRect:noOp,strokeRect:noOp,beginPath:noOp,moveTo:noOp,lineTo:noOp,rect:noOp,stroke:noOp,fill:noOp,save:noOp,restore:noOp,translate:noOp,fillText:noOp,createLinearGradient:()=>({addColorStop:noOp})};
  const elementEvents=new Map();
  const elements = new Map(ids.map(id=>[id,{id,hidden:false,checked:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:(name,cb)=>elementEvents.set(`${id}:${name}`,cb),setAttribute:noOp,getContext:()=>ctx,width:id==='game-canvas'?300:100,height:id==='game-canvas'?600:100,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={};
  const storage=new Map();
  const context = vm.createContext({
    console, Date, Math, JSON, Number, String, Array, Object, Set, Map,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],addEventListener:(name,cb)=>{listeners[name]=cb;},createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:noOp,setTimeout:noOp,
    window:{scrollTo:noOp}, URL:{createObjectURL:()=>'',revokeObjectURL:noOp}, Blob:class {},
  });
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','app']) vm.runInContext(fs.readFileSync(path.join(assets,'js',`${name}.js`),'utf8'),context,{filename:name+'.js'});
  function action(name,id) {
    const target={disabled:false,dataset:{action:name,id},closest:()=>target};
    listeners.click({target});
  }
  action('start');
  assert.match(elements.get('play-level-title').textContent,/Bölüm 1/);
  const touchStart=elementEvents.get('game-canvas:touchstart');
  const touchEnd=elementEvents.get('game-canvas:touchend');
  const touchCancel=elementEvents.get('game-canvas:touchcancel');
  const point=(x,y)=>({clientX:x,clientY:y});
  const state=()=>JSON.parse(storage.get('crystal-kingdom-active-v1')).checkpoint;
  const beforeTouch=state().active.x;
  touchStart({changedTouches:[point(50,100)],touches:[point(50,100)]});
  touchEnd({changedTouches:[point(82,100)]});
  assert.equal(state().active.x,beforeTouch+1,'gesture must move active engine piece');
  touchStart({changedTouches:[point(60,210)],touches:[point(60,210)]});
  touchCancel();
  touchEnd({changedTouches:[point(60,350)]});
  assert.equal(state().piecesPlaced,0,'cancelled gesture must never drop a piece');
  touchStart({changedTouches:[point(60,260)],touches:[point(60,260)]});
  touchEnd({changedTouches:[point(64,96)]});
  assert.ok(state().held,'Moon-Slide must execute real hold');
  touchStart({changedTouches:[point(60,90)],touches:[point(60,90)]});
  action('pause');
  touchEnd({changedTouches:[point(60,240)]});
  assert.equal(state().piecesPlaced,0,'modal intercepts an in-flight gesture');
  action('resume');
  action('left'); action('rotate'); action('drop');
  const active = JSON.parse(storage.get('crystal-kingdom-active-v1') || 'null');
  assert.equal(active?.levelId, 1, 'in-progress stage must be saved locally');
  assert.ok(active.checkpoint.score > 0);
  action('pause');
  assert.equal(elements.get('modal').hidden,false);
  action('resume');
  assert.equal(elements.get('modal').hidden,true);
  action('home'); action('kingdom'); action('quests');
  assert.ok(elements.get('quest-list').innerHTML.includes('data-action="claim"'));
  const save=JSON.parse(storage.get('crystal-kingdom-save-v1'));
  save.unlockedLevel=21;
  context.window.importGameBackup(JSON.stringify({format:'crystal-kingdom',state:save}));
  action('map');
  assert.equal(elements.get('map-region-name')?.textContent,'Kristal Ormanı');
  assert.equal(elements.get('map-region-number')?.textContent,'BÖLGE 02');
  elementEvents.get('setting-language:change')({target:{value:'en'}});
  assert.equal(elements.get('map-region-name')?.textContent,'Crystal Forest');
  assert.equal(elements.get('map-region-number')?.textContent,'REGION 02');
  assert.match(elements.get('map-progress')?.textContent,/region.*overall/);
  assert.equal(JSON.parse(storage.get('crystal-kingdom-save-v1')).settings.language,'en');
  elementEvents.get('setting-language:change')({target:{value:'tr'}});
  assert.equal(elements.get('map-region-name')?.textContent,'Kristal Ormanı');
  action('level',21);
  assert.match(elements.get('hud-goal').textContent,/satır|puan|combo|kristal|kilit|buz|filizi/);
  assert.equal(elements.get('screen-play').dataset.region,'crystal-forest');
  action('map');
  const persisted=JSON.parse(storage.get('crystal-kingdom-save-v1'));
  persisted.settings.reducedMotion=true;
  storage.set('crystal-kingdom-save-v1',JSON.stringify(persisted));
  const bodyClasses=new Set();
  context.document.body={classList:{toggle:(name,enabled)=>{if(enabled)bodyClasses.add(name);else bodyClasses.delete(name);}}};
  vm.runInContext(fs.readFileSync(path.join(assets,'js','app.js'),'utf8'),context,{filename:'app-reload.js'});
  assert.equal(bodyClasses.has('reduce-motion'),true,'reduced-motion must be restored at app startup');
});

test('kingdom scene includes stage-linked restoration layers',()=>{
  const source=fs.readFileSync(path.join(assets,'index.html'),'utf8');
  const app=fs.readFileSync(path.join(assets,'js','app.js'),'utf8');
  const css=fs.readFileSync(path.join(assets,'css','kingdom.css'),'utf8');
  assert.match(source,/id="kingdom-scene"/);
  assert.match(source,/css\/kingdom\.css/);
  assert.match(source,/class="restoration-/);
  assert.match(app,/dataset\.stage/);
  assert.match(app,/level\.tutorial/);
  assert.match(css,/data-stage="5"/);
  assert.match(css,/data-region="moon-kingdom"/);
  assert.match(source,/class="sprout-cell"/);
  assert.match(app,/dataset\.theme/);
  assert.match(css,/data-theme="bloom"/);
});
