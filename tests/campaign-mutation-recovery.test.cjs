const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/src/main/assets');
const {ProgressionStore,SAVE_KEY}=require(path.join(assets,'js/progression.js'));
const ACTIVE='crystal-kingdom-active-v1',WORD='crystal-word-rain-v1';
const now=Date.UTC(2026,11,2,8);
function boot(initial,initialFailures=[]){
  const failGet=new Set(initialFailures),failSet=new Set(),failRemove=new Set();let clock=now;
  const storage=new Map(Object.entries(initial)),noOp=()=>{},ids=[...fs.readFileSync(path.join(assets,'index.html'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const canvas=new Proxy({createLinearGradient:()=>({addColorStop:noOp})},{get:(o,k)=>o[k]||noOp});
  const elements=new Map(ids.map(id=>[id,{id,hidden:false,disabled:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:(name,fn)=>listeners[id+":"+name]=fn,setAttribute:noOp,getContext:()=>canvas,width:300,height:600,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={},timers=[];let frame,time=100;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,
    localStorage:{getItem:k=>{if(failGet.has(k))throw Error("fixture read failure");return storage.get(k)??null;},setItem:(k,v)=>{if(failSet.has(k))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{body:{classList:{toggle:noOp}},getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id,region:id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {storage,elements,action,setting:(id,value)=>{const field=elements.get(id);field.checked=value;field.value=value;listeners[id+":change"]({target:field});},step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
}

const Engine=require(path.join(assets,'js/engine.js'));
const {LEVELS,createLevelSetup}=require(path.join(assets,'js/progression.js'));
function fixture(){
 const m=new Map(),p=new ProgressionStore({storage:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))},now:()=>new Date(now)});
 const e=new Engine({seed:7,...createLevelSetup(LEVELS[0])});e.start();
 for(const y of [18,19])for(let x=0;x<10;x++)if(x!==4&&x!==5)e.board[y][x]='J';
 e._spawn('O');const checkpoint=e.exportCheckpoint();e.hardDrop();assert.equal(e.status,'won');assert.equal(e.lines,2);
 return {[SAVE_KEY]:m.get(SAVE_KEY),[ACTIVE]:JSON.stringify({version:1,levelId:1,checkpoint})};
}
const progress=h=>JSON.parse(h.storage.get(SAVE_KEY));
const active=h=>JSON.parse(h.storage.get(ACTIVE));
function winOnce(h){const p=progress(h);assert.equal(p.completed[1].plays,1);assert.equal(p.unlockedLevel,2);assert.equal(p.coins,LEVELS[0].reward.coins);assert.equal(p.daily.progress.play,1);assert.equal(p.daily.progress.lines,2);return p;}

function rich(){
 const data=fixture(),m=new Map(Object.entries(data));
 const p=new ProgressionStore({storage:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))},now:()=>new Date(now)});
 assert.ok(p.completeLevel(1,{score:4000,lines:2}).ok);assert.ok(p.completeLevel(2,{score:4000,lines:2}).ok);
 return Object.fromEntries(m);
}
for(const [name,op] of [['claim',p=>p.claimDailyQuest('play')],['build',p=>p.build('royal-garden')],['setting',p=>p.setSetting('music',false)]])test(name+' failed save restores all state and can retry exactly once',()=>{
 const m=new Map(Object.entries(rich()));let fail=false;const p=new ProgressionStore({storage:{getItem:k=>m.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('write failure');m.set(k,String(v));}},now:()=>new Date(now)});
 const prior=JSON.stringify(p.state),disk=m.get(SAVE_KEY);fail=true;const failed=op(p);assert.equal(typeof failed==='object'?failed.ok:failed,false);assert.equal(JSON.stringify(p.state),prior);assert.equal(m.get(SAVE_KEY),disk);
 fail=false;const ok=op(p);assert.equal(typeof ok==='object'?ok.ok:ok,true);const saved=JSON.parse(m.get(SAVE_KEY));assert.deepEqual(saved,p.state);if(name==='claim'){assert.equal(saved.coins,JSON.parse(disk).coins+50);assert.equal(op(p),false);}
});
test('claim and restoration failures show distinct translated errors without changing durable wallet',()=>{
 const h=boot(rich());const before=h.storage.get(SAVE_KEY);h.failSet.add(SAVE_KEY);h.action('claim','play');assert.match(h.elements.get('modal-body').textContent,/ödül/i);assert.equal(h.storage.get(SAVE_KEY),before);h.action('home');h.action('build','royal-garden');assert.match(h.elements.get('modal-body').textContent,/restorasyon/i);assert.equal(h.storage.get(SAVE_KEY),before);
});
test('failed setting reverts visible checkbox and language, and displays an error',()=>{
 const h=boot(rich());const before=h.storage.get(SAVE_KEY);h.failSet.add(SAVE_KEY);h.setting('setting-music',false);assert.equal(h.elements.get('setting-music').checked,true);assert.match(h.elements.get('modal-body').textContent,/ayar/i);h.setting('setting-language','en');assert.equal(h.elements.get('setting-language').value,'tr');assert.equal(h.storage.get(SAVE_KEY),before);
});
test('ordinary checkpoint write failure keeps newest in-memory position through home and retry',()=>{
 const h=boot(fixture());h.action('start');const before=active(h).checkpoint.active.x;h.failSet.add(ACTIVE);h.action('left');h.action('home');assert.equal(active(h).checkpoint.active.x,before);assert.match(h.elements.get('continue-label').textContent,/beklemede/i);h.action('start');h.failSet.delete(ACTIVE);h.advance(1000);assert.equal(active(h).checkpoint.active.x,before-1);
});
test('failed lost-game cleanup is retried on home without resurrecting old playable checkpoint',()=>{
 const data=fixture(),e=Engine.fromCheckpoint(JSON.parse(data[ACTIVE]).checkpoint);e.board=Array.from({length:20},()=>Array(10).fill(null));e.board[1][4]='J';e.board[1][5]='J';e._spawn('O');e.queue=['I','T','J','L','S','Z','O'];const cp=e.exportCheckpoint();e.hardDrop();assert.equal(e.status,'lost','fixture must actually lose');data[ACTIVE]=JSON.stringify({version:1,levelId:1,checkpoint:cp});
 const h=boot(data);h.action('start');h.failRemove.add(ACTIVE);h.action('drop');assert.ok(h.storage.has(ACTIVE));h.action('home');assert.match(h.elements.get('continue-label').textContent,/beklemede/i);h.failRemove.delete(ACTIVE);h.advance(1000);assert.equal(h.storage.has(ACTIVE),false);
});
test('structured unsupported checkpoint is preserved rather than mistaken for a missing record',()=>{
 const data=fixture();const raw=JSON.stringify({...JSON.parse(data[ACTIVE]),version:99});data[ACTIVE]=raw;const h=boot(data);h.action('start');assert.equal(h.storage.get(ACTIVE),raw);assert.match(h.elements.get('modal-body').textContent,/uyumsuz|bozuk/i);
});
test('English campaign failures distinguish reward, restoration, setting and pending active save',()=>{
 const data=rich(),p=JSON.parse(data[SAVE_KEY]);p.settings.language='en';data[SAVE_KEY]=JSON.stringify(p);const h=boot(data);
 h.failSet.add(SAVE_KEY);h.action('claim','play');assert.match(h.elements.get('modal-body').textContent,/Daily reward could not be saved/);h.action('campaign-error-close');h.action('build','royal-garden');assert.match(h.elements.get('modal-body').textContent,/Restoration could not be saved/);h.action('campaign-error-close');h.setting('setting-music',false);assert.match(h.elements.get('modal-body').textContent,/Setting could not be saved/);h.action('campaign-error-close');h.failSet.delete(SAVE_KEY);h.action('start');h.failSet.add(ACTIVE);h.action('left');h.action('home');assert.match(h.elements.get('continue-label').textContent,/Game save pending/);
});
test('queued playable checkpoint cannot overwrite terminal checkpoint during failed reward persistence',()=>{
 const h=boot(fixture());h.action('start');h.failSet.add(ACTIVE);h.action('left');h.action('right');h.failSet.delete(ACTIVE);h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(active(h).checkpoint.status,'won');h.advance(1000);assert.equal(active(h).checkpoint.status,'won');h.failSet.delete(SAVE_KEY);h.action('campaign-save-retry');winOnce(h);h.advance(1000);assert.equal(h.storage.has(ACTIVE),false);
});
