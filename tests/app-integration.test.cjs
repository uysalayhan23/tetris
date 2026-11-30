const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assets = path.resolve(__dirname, '../app/src/main/assets');

test('all offline UI assets and six screens are bundled locally', () => {
  const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
  for (const screen of ['home','map','play','kingdom','quests','settings']) assert.match(html, new RegExp(`id="screen-${screen}"`));
  for (const js of ['engine','progression','i18n','controls','moon-trials','app']) {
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
  const ctx = {clearRect:noOp,fillRect:noOp,strokeRect:noOp,beginPath:noOp,moveTo:noOp,lineTo:noOp,arc:noOp,rect:noOp,stroke:noOp,fill:noOp,save:noOp,restore:noOp,translate:noOp,fillText:noOp,createLinearGradient:()=>({addColorStop:noOp})};
  const elementEvents=new Map();
  const elements = new Map(ids.map(id=>[id,{id,hidden:false,checked:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:(name,cb)=>elementEvents.set(`${id}:${name}`,cb),setAttribute:noOp,getContext:()=>ctx,width:id==='game-canvas'?300:100,height:id==='game-canvas'?600:100,innerHTML:'',textContent:'',scrollTop:0}]));
  const coachElement={textContent:''};
  const legend={html:'',querySelector:selector=>selector==='.prism-legend'&&legend.html.includes('prism-legend')?{}:null,
    insertAdjacentHTML:(_,content)=>{legend.html+=content;}};
  const boardAttrs=new Map();elements.get('game-canvas').setAttribute=(key,value)=>boardAttrs.set(key,value);
  elements.get('game-canvas').getBoundingClientRect=()=>({width:200,height:400}); // Simulate a narrow Android viewport.
  const goal=elements.get('hud-progress');let announcements=0,goalText='';
  Object.defineProperty(goal,'textContent',{get:()=>goalText,set:value=>{announcements++;goalText=value;}});
  const attributes=new Map();goal.setAttribute=(key,value)=>attributes.set(key,value);
  const listeners={};
  const storage=new Map();
  const context = vm.createContext({
    console, Date, Math, JSON, Number, String, Array, Object, Set, Map,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:selector=>selector==='.control-tip'?coachElement:selector==='.block-legend'?legend:null,addEventListener:(name,cb)=>{listeners[name]=cb;},createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:noOp,setTimeout:noOp,
    window:{scrollTo:noOp}, URL:{createObjectURL:()=>'',revokeObjectURL:noOp}, Blob:class {},
  });
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','app']) vm.runInContext(fs.readFileSync(path.join(assets,'js',`${name}.js`),'utf8'),context,{filename:name+'.js'});
  function action(name,id) {
    const target={disabled:false,dataset:{action:name,id},closest:()=>target};
    listeners.click({target});
  }
  action('start');
  assert.match(elements.get('play-level-title').textContent,/Bölüm 1/);
  assert.match(boardAttrs.get('aria-label'),/Tetris|oyun alanı/i);
  assert.match(coachElement.textContent,/Ay Kayışı/);
  assert.equal(attributes.get('aria-live'),'polite');
  const initialAnnouncements=announcements;
  action('right');
  assert.equal(announcements,initialAnnouncements,'screen reader must not repeat an unchanged goal every frame');
  const touchStart=elementEvents.get('game-canvas:touchstart');
  const touchEnd=elementEvents.get('game-canvas:touchend');
  const touchCancel=elementEvents.get('game-canvas:touchcancel');
  const touchMove=elementEvents.get('game-canvas:touchmove');
  const point=(x,y)=>({clientX:x,clientY:y});
  const state=()=>JSON.parse(storage.get('crystal-kingdom-active-v1')).checkpoint;
  const narrowStart=state().active.x;
  touchStart({changedTouches:[point(20,100)],touches:[point(20,100)]});
  touchEnd({changedTouches:[point(81,103)]});
  assert.equal(state().active.x,narrowStart+3,'61 CSS pixels on a 200px board must move three cells');
  action('left');action('left');action('left');
  assert.equal(state().active.x,narrowStart,'narrow-board calibration should remain reversible');
  touchStart({changedTouches:[point(60,120)],touches:[point(60,120)]});
  touchEnd({changedTouches:[point(78,123)]});
  assert.equal(state().active.x,narrowStart+1,'small 18px intentional swipe on 20px cells must move, not rotate');
  action('left');
  const beforeTouch=state().active.x;
  touchStart({changedTouches:[point(50,100)],touches:[point(50,100)]});
  touchEnd({changedTouches:[point(82,100)]});
  assert.equal(state().active.x,beforeTouch+1,'gesture must move active engine piece');
  const beforeMultitouch=state().active.x;
  touchStart({changedTouches:[point(50,100)],touches:[point(50,100)]});
  touchMove({touches:[point(50,100),point(80,100)]});
  touchEnd({changedTouches:[point(150,100)]});
  assert.equal(state().active.x,beforeMultitouch,'second finger must cancel a pending gesture');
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
  assert.match(elements.get('quest-list').innerHTML,/data-action="trial"/,'offline Moon Temple must be discoverable');
  const savedCampaign=storage.get('crystal-kingdom-active-v1');
  let savedProgress=storage.get('crystal-kingdom-save-v1');
  action('trial');
  assert.equal(elements.get('screen-play').dataset.region,'moon-kingdom');
  assert.match(boardAttrs.get('aria-label'),/Ay Tapınağı|Moon Temple/i);
  assert.match(legend.html,/prism-legend/,'new mechanics need a visible, translated legend');
  assert.match(elements.get('hud-goal').textContent,/\S/);
  assert.match(elements.get('hud-progress').textContent,/(Buz|Kilit|Filiz|Kristal|Prizma|Fener)\s+\d+\s*\/\s*\d+.*\d+\s*\/\s*\d+/,'both independent goals must be named, not just numbered');
  elementEvents.get('setting-language:change')({target:{value:'en'}});
  assert.match(elements.get('hud-progress').textContent,/(Ice|Lock|Sprout|Crystal|Prism|Lantern)\s+\d+\s*\/\s*\d+/,'live status must translate without resetting the trial');
  elementEvents.get('setting-language:change')({target:{value:'tr'}});
  savedProgress=storage.get('crystal-kingdom-save-v1'); // Language choice is intentionally saved.
  action('left');action('drop');action('pause');action('resume');action('home');
  assert.equal(storage.get('crystal-kingdom-active-v1'),savedCampaign,'optional trial must not overwrite an existing campaign checkpoint');
  assert.equal(storage.get('crystal-kingdom-save-v1'),savedProgress,'trial must not mint campaign currency or corrupt the saved state');
  elementEvents.get('setting-language:change')({target:{value:'en'}});
  action('quests');
  assert.match(elements.get('quest-list').innerHTML,/MOON TEMPLE/);
  action('trial');
  assert.match(elements.get('play-chapter').textContent,/MOON TEMPLE/);
  action('quests');
  elementEvents.get('setting-language:change')({target:{value:'tr'}});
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
  const safeBackup=storage.get('crystal-kingdom-save-v1');
  context.window.importGameBackup('not-json');
  assert.match(elements.get('modal-body').textContent,/invalid|backup/i);
  assert.equal(storage.get('crystal-kingdom-save-v1'),safeBackup,'invalid English import must not replace valid save');
  action('map');
  elementEvents.get('setting-language:change')({target:{value:'tr'}});
  assert.equal(elements.get('map-region-name')?.textContent,'Kristal Ormanı');
  action('level',21);
  assert.match(elements.get('hud-goal').textContent,/satır|puan|combo|kristal|kilit|buz|filizi/);
  assert.equal(elements.get('screen-play').dataset.region,'crystal-forest');
  action('map');
  const expanded=JSON.parse(storage.get('crystal-kingdom-save-v1'));
  expanded.unlockedLevel=61;
  context.window.importGameBackup(JSON.stringify({format:'crystal-kingdom',state:expanded}));
  action('level',44);
  assert.equal(elements.get('screen-play').dataset.goal,'combo');
  assert.match(coachElement.textContent,/ardışık|peş peşe/i,'late combo gets a contextual retry hint');
  assert.match(elements.get('hud-progress').textContent,/En iyi combo.*Seri.*satır/i,'combo feedback must distinguish record from the live chain');
  elementEvents.get('setting-language:change')({target:{value:'en'}});
  assert.match(coachElement.textContent,/consecutive|back.to.back/i);
  assert.match(elements.get('hud-progress').textContent,/Best combo.*Clear streak/i);
  elementEvents.get('setting-language:change')({target:{value:'tr'}});
  action('map');
  const marathonSave=JSON.parse(storage.get('crystal-kingdom-save-v1'));
  marathonSave.unlockedLevel=100;
  context.window.importGameBackup(JSON.stringify({format:'crystal-kingdom',state:marathonSave}));
  assert.equal(JSON.parse(storage.get('crystal-kingdom-save-v1')).unlockedLevel,100);
  action('level',91);
  assert.equal(elements.get('screen-play').dataset.level,'91');
  assert.match(elements.get('hud-progress').textContent,/Satır \d+\/12.*Kalan.*Kule.*\/20/i,'late marathon should show its tower and remaining rows without changing the goal');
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
  assert.match(css,/\.moon-trial-card/);
  assert.match(css,/@media\s*\(max-width:\s*360px\)/,'320px Android screens require an explicit compact control mode');
  assert.match(css,/lantern-cell/,'Moon Lantern needs a visible non-color-only key');
  assert.match(css,/mirror-cell/,'Moon Mirror needs a visible non-color-only slash glyph');
  assert.match(css,/well-cell/,'Moon Well needs a visible non-color-only circle glyph');
  assert.match(app,/\.mirror\)/,'Moon Mirror must have a separate Canvas affordance');
  assert.match(app,/\.well\)/,'Moon Well must have a separate Canvas affordance');
  assert.match(css,/data-stage="5"\].*restoration-crown/s,'late kingdom restoration must stay stage-linked');
  assert.match(app,/getLightSegments\(/,'Canvas path should share engine ray tracing');
  assert.match(app,/getBoundingClientRect\?\.\(/,'touch distances must be calibrated from the actual rendered board');
  assert.match(css,/\.restoration-fountain:after/,'third-stage moonlight architecture needs a still, CSS-native light bridge');
  assert.match(css,/\.restoration-banner:after/,'fourth-stage mirrored arch must stay offline and still');
  assert.match(css,/\.restoration-crown:after/,'fifth-stage moonwell coronet must remain cheap and static');
  assert.match(source,/class="restoration-banner"/,'fourth-stage 2.5D decor must reuse the native kingdom layer');
  assert.match(css,/data-goal="combo"/,'long streak text needs its own small-screen layout');
  assert.match(css,/data-level="91"/,'late marathon tower status needs its own 320px layout');
});
