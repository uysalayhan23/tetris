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
  const elements=new Map(ids.map(id=>[id,{id,hidden:false,disabled:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:noOp,setAttribute:noOp,getContext:()=>canvas,width:300,height:600,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={},timers=[];let frame,time=100;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,
    localStorage:{getItem:k=>{if(failGet.has(k))throw Error("fixture read failure");return storage.get(k)||null;},setItem:(k,v)=>{if(failSet.has(k))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {storage,elements,action,step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
}

const win={score:10000,lines:40,maxCombo:20,crystals:20,ice:20,locked:20,blooms:20};
function fixture(){
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};
 const p=new ProgressionStore({storage,now:()=>new Date(now-86400000)});
 for(let n=1;n<=20;n++)assert.equal(p.completeLevel(n,win).ok,true);
 assert.equal(p.build('royal-garden').ok,true);assert.equal(p.claimDailyQuest('play'),true);p.setSetting('language','en');
 return m.get(SAVE_KEY);
}
function fault(raw=fixture()){
 let read=false,write=false;const m=new Map([[SAVE_KEY,raw]]),writes=[];
 const storage={getItem:k=>{if(read)throw Error('read failure');return m.get(k)??null},setItem:(k,v)=>{if(write)throw Error('write failure');writes.push(k);m.set(k,String(v));}};
 return {m,writes,storage,read:v=>read=v,write:v=>write=v,open:()=>new ProgressionStore({storage,now:()=>new Date(now)})};
}
test('startup read outage cannot replace any prior campaign bytes through daily refresh',()=>{
 const f=fault(),raw=f.m.get(SAVE_KEY);f.read(true);const p=f.open();assert.equal(f.m.get(SAVE_KEY),raw);assert.equal(f.writes.length,0);assert.deepEqual(p.getDailyQuests(),[]);assert.equal(f.m.get(SAVE_KEY),raw);
});
test('blocked campaign mutations cannot erase progress before a successful read',()=>{
 const f=fault(),raw=f.m.get(SAVE_KEY);f.read(true);const p=f.open();assert.equal(p.completeLevel(1,win).ok,false);assert.equal(p.build('royal-garden').ok,false);assert.equal(p.claimDailyQuest('play'),false);p.setSetting('music',false);assert.throws(()=>p.exportSave());assert.throws(()=>p.reset());assert.equal(f.m.get(SAVE_KEY),raw);
});
test('retry loads original campaign before refreshing the day or claiming reward',()=>{
 const f=fault(),old=JSON.parse(f.m.get(SAVE_KEY));f.read(true);const p=f.open();f.read(false);const q=p.getDailyQuests();assert.equal(q.length,3);assert.equal(p.getUnlockedLevel(),21);const next=JSON.parse(f.m.get(SAVE_KEY));for(const key of ['coins','crystals','stars','totalScore','completed','regions','achievements','settings'])assert.deepEqual(next[key],old[key],key);assert.equal(next.daily.day,'2026-12-02');assert.deepEqual(next.daily.claimed,[]);assert.equal(p.claimDailyQuest('play'),false);
});
test('daily rollover write failure leaves prior state and retries when writable',()=>{
 const f=fault(),raw=f.m.get(SAVE_KEY);f.write(true);const p=f.open();assert.equal(f.m.get(SAVE_KEY),raw);assert.equal(p.state.daily.day,JSON.parse(raw).daily.day);assert.deepEqual(p.getDailyQuests(),[]);f.write(false);assert.equal(p.getDailyQuests().length,3);assert.equal(JSON.parse(f.m.get(SAVE_KEY)).daily.day,'2026-12-02');assert.equal(p.state.coins,JSON.parse(raw).coins);
});
test('corrupt persisted campaign is not silently overwritten by daily defaults',()=>{
 const f=fault('invalid-json');const p=f.open();assert.ok(p.loadError);assert.equal(f.m.get(SAVE_KEY),'invalid-json');assert.equal(p.completeLevel(1,win).ok,false);assert.equal(f.m.get(SAVE_KEY),'invalid-json');
});
test('campaign startup outage blocks game start but permits independent word game; retry resumes unlocked campaign',()=>{
 const raw=fixture(),h=boot({[SAVE_KEY]:raw,[ACTIVE]:'preserved checkpoint'},[SAVE_KEY]);h.action('home');h.action('start');assert.equal(h.storage.get(SAVE_KEY),raw);assert.equal(h.storage.get(ACTIVE),'preserved checkpoint');h.action('home');h.action('words');assert.ok(h.storage.has(WORD));assert.equal(h.storage.get(SAVE_KEY),raw);h.failGet.delete(SAVE_KEY);h.action('home');h.action('start');assert.equal(h.storage.get(ACTIVE),'preserved checkpoint');assert.match(h.elements.get('modal-actions').innerHTML,/campaign-discard-confirm/);h.action('campaign-discard-confirm');h.action('start');assert.equal(h.elements.get('screen-play').dataset.level,'21');assert.equal(JSON.parse(h.storage.get(SAVE_KEY)).unlockedLevel,21);
});
test('explicit validated backup cannot replace an unreadable campaign; can repair a known corrupt record',()=>{
 const f=fault(),raw=f.m.get(SAVE_KEY),payload=JSON.stringify({format:'crystal-kingdom',state:JSON.parse(raw)});f.read(true);const p=f.open();assert.throws(()=>p.importSave(payload));assert.equal(f.m.get(SAVE_KEY),raw);f.read(false);f.m.set(SAVE_KEY,'corrupt');assert.equal(p.importSave(payload),true);assert.equal(p.state.unlockedLevel,21);
});
