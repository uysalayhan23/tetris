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
  const attempts=[];const failGet=new Set(initialFailures),failSet=new Set(),failRemove=new Set();let clock=now;
  const storage=new Map(Object.entries(initial)),noOp=()=>{},ids=[...fs.readFileSync(path.join(assets,'index.html'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const canvas=new Proxy({createLinearGradient:()=>({addColorStop:noOp})},{get:(o,k)=>o[k]||noOp});
  const elements=new Map(ids.map(id=>[id,{id,hidden:false,disabled:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:(name,fn)=>listeners[id+":"+name]=fn,setAttribute:noOp,getContext:()=>canvas,width:300,height:600,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={},timers=[];let frame,time=100;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,
    localStorage:{getItem:k=>{if(failGet.has(k))throw Error("fixture read failure");return storage.get(k)??null;},setItem:(k,v)=>{attempts.push([k,"set",clock]);if(failSet.has(k))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{attempts.push([k,"remove",clock]);if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{body:{classList:{toggle:noOp}},getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id,region:id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {attempts,storage,elements,action,setting:(id,value)=>{const field=elements.get(id);field.checked=value;field.value=value;listeners[id+":change"]({target:field});},step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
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

const actions=h=>h.elements.get('modal-actions').innerHTML;
const backup=(h,coins=123)=>JSON.stringify({format:'crystal-kingdom',state:{...progress(h),coins}});
test('restore invalidates the old active board even if cleanup fails and process restarts',()=>{
 const h=boot(fixture());h.action('start');const old=h.storage.get(ACTIVE);h.failRemove.add(ACTIVE);h.importCampaign(backup(h));h.action('campaign-restore-confirm');assert.equal(progress(h).coins,123);
 const re=boot(Object.fromEntries(h.storage));re.action('start');assert.notDeepEqual(active(re).checkpoint.board,JSON.parse(old).checkpoint.board);assert.equal(progress(re).coins,123);
});
test('restore cancels old pending normal snapshot and old engine on navigation',()=>{
 const h=boot(fixture());h.action('start');h.failSet.add(ACTIVE);h.action('left');h.importCampaign(backup(h));h.action('campaign-restore-confirm');assert.equal(progress(h).coins,123);h.failSet.delete(ACTIVE);h.action('home');h.advance(1000);
 assert.equal(h.storage.has(ACTIVE),false);h.action('start');assert.notDeepEqual(active(h).checkpoint.board,JSON.parse(fixture()[ACTIVE]).checkpoint.board);
});
test('failed restore leaves old campaign and queued board intact',()=>{
 const h=boot(fixture());h.action('start');const before=h.storage.get(SAVE_KEY),x=active(h).checkpoint.active.x;h.failSet.add(ACTIVE);h.action('left');h.failSet.add(SAVE_KEY);h.importCampaign(backup(h));h.action('campaign-restore-confirm');assert.equal(h.storage.get(SAVE_KEY),before);h.failSet.clear();h.advance(1000);assert.equal(active(h).checkpoint.active.x,x-1);
});
test('restore must not remove completion receipt while durable terminal cleanup is pending',()=>{
 const h=boot(fixture()),old=backup(h);h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(active(h).checkpoint.status,'won');h.failSet.delete(SAVE_KEY);h.failRemove.add(ACTIVE);h.action('campaign-save-retry');const awarded=h.storage.get(SAVE_KEY);assert.equal(active(h).checkpoint.status,'won');h.importCampaign(old);assert.equal(h.storage.get(SAVE_KEY),awarded);assert.equal(active(h).checkpoint.status,'won');
 const re=boot(Object.fromEntries(h.storage));re.action('start');assert.equal(re.storage.get(SAVE_KEY),awarded);assert.equal(re.storage.has(ACTIVE),false);
});
test('restore blocked by durable active read outage even with pending RAM checkpoint',()=>{
 const h=boot(fixture());h.action('start');const old=h.storage.get(SAVE_KEY);h.failSet.add(ACTIVE);h.action('left');h.failGet.add(ACTIVE);h.importCampaign(backup(h));assert.equal(h.storage.get(SAVE_KEY),old);
});
test('clock rollback does not stall pending active retry and still throttles repeated attempts',()=>{
 const h=boot(fixture());h.action('start');const x=active(h).checkpoint.active.x;h.failSet.add(ACTIVE);h.action('left');h.action('home');h.advance(-3600000);const n=h.attempts.length;for(let i=0;i<10;i++)h.advance(10);assert.equal(h.attempts.length,n);h.failSet.delete(ACTIVE);h.advance(1000);assert.equal(active(h).checkpoint.active.x,x-1);
});
for(const raw of ['{"version":1,"checkpoint":{"status":"won",','{"completionId":"lost-tail','{"version":1,"completionId":"large","padding":"'+'x'.repeat(30001)+'"}'])test('ambiguous terminal evidence is not offered destructive consent: '+raw.slice(0,45),()=>{
 const h=boot({...fixture(),[ACTIVE]:raw});h.action('start');assert.doesNotMatch(actions(h),/campaign-discard-confirm/);h.action('campaign-discard-confirm');assert.equal(h.storage.get(ACTIVE),raw);
});
test('new restored generation survives reload and can award a genuine game once',()=>{
 const h=boot(fixture());h.importCampaign(backup(h,0));h.action('campaign-restore-confirm');h.action('start');const current=active(h);assert.ok(current.generation);assert.equal(current.generation,progress(h).activeGeneration);
 const e=Engine.fromCheckpoint(JSON.parse(fixture()[ACTIVE]).checkpoint);const record={...current,checkpoint:e.exportCheckpoint()};const re=boot({...Object.fromEntries(h.storage),[ACTIVE]:JSON.stringify(record)});re.action('start');re.action('drop');winOnce(re);
});
