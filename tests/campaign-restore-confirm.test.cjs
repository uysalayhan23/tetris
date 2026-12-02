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
  return {attempts,storage,elements,action,setting:(id,value)=>{const field=elements.get(id);field.checked=value;field.value=value;listeners[id+":change"]({target:field});},step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),back:()=>context.window.gameBack(),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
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
const snapshot=h=>Object.fromEntries(h.storage);
const confirm=h=>h.action('campaign-restore-confirm');
const cancel=h=>h.action('campaign-restore-cancel');
test('valid legacy backup waits for explicit confirmation, cancel preserves all bytes',()=>{
 const h=boot(fixture());h.action('start');const before=snapshot(h);h.importCampaign(backup(h));assert.deepEqual(snapshot(h),before);assert.match(actions(h),/campaign-restore-confirm/);assert.match(h.elements.get('modal-body').textContent,/aktif Tetris/i);cancel(h);confirm(h);assert.deepEqual(snapshot(h),before);
});
test('confirmed legacy backup restores exactly once and assigns new generation',()=>{
 const h=boot(fixture());h.importCampaign(backup(h));assert.equal(progress(h).coins,0);confirm(h);assert.equal(progress(h).coins,123);assert.ok(progress(h).activeGeneration);assert.equal(h.storage.has(ACTIVE),false);const before=snapshot(h);confirm(h);assert.deepEqual(snapshot(h),before);
});
test('cancel via Android back invalidates queued confirmation',()=>{
 const h=boot(fixture());const before=snapshot(h);h.importCampaign(backup(h));h.back();confirm(h);assert.deepEqual(snapshot(h),before);
});
test('another file selection replaces previous candidate, invalid file clears it',()=>{
 const h=boot(fixture());const before=snapshot(h);h.importCampaign(backup(h,1));h.importCampaign('bad json');confirm(h);assert.deepEqual(snapshot(h),before);h.importCampaign(backup(h,2));h.importCampaign(backup(h,3));confirm(h);assert.equal(progress(h).coins,3);
});
test('confirm rechecks active read outage rather than erasing unreadable slot',()=>{
 const h=boot(fixture());const before=snapshot(h);h.importCampaign(backup(h));h.failGet.add(ACTIVE);confirm(h);assert.deepEqual(snapshot(h),before);h.failGet.delete(ACTIVE);confirm(h);assert.deepEqual(snapshot(h),before);
});
test('confirm rechecks newly appeared terminal record and protects receipt',()=>{
 const h=boot(fixture());h.importCampaign(backup(h));const e=Engine.fromCheckpoint(active(h).checkpoint);e.hardDrop();h.storage.set(ACTIVE,JSON.stringify({version:1,levelId:1,checkpoint:e.exportCheckpoint(),completionId:'late-terminal'}));const before=snapshot(h);confirm(h);assert.deepEqual(snapshot(h),before);assert.doesNotMatch(actions(h),/campaign-restore-confirm/);
});
test('confirmation write failure preserves old queued normal board and campaign',()=>{
 const h=boot(fixture());h.action('start');const x=active(h).checkpoint.active.x;h.failSet.add(ACTIVE);h.action('left');const before=snapshot(h);h.importCampaign(backup(h));h.failSet.add(SAVE_KEY);confirm(h);assert.deepEqual(snapshot(h),before);h.failSet.clear();h.advance(1000);assert.equal(active(h).checkpoint.active.x,x-1);confirm(h);assert.equal(progress(h).coins,0);
});
test('confirmed campaign restore preserves all learning slots byte-for-byte',()=>{
 const h=boot(fixture());h.action('words');h.action('word-mastery-toggle');h.action('home');const keys=[WORD,'crystal-word-mastery-v1','crystal-word-review-v1'];const before=keys.map(k=>h.storage.get(k));h.importCampaign(backup(h));assert.equal(progress(h).coins,0);confirm(h);assert.equal(progress(h).coins,123);assert.deepEqual(keys.map(k=>h.storage.get(k)),before);
});
test('English confirmation explains replacement, invalid generation has no confirm button',()=>{
 const f=fixture(),s=JSON.parse(f[SAVE_KEY]);s.settings.language='en';f[SAVE_KEY]=JSON.stringify(s);const h=boot(f);const before=snapshot(h);h.importCampaign(backup(h));assert.match(h.elements.get('modal-body').textContent,/active Tetris game/i);cancel(h);h.importCampaign(JSON.stringify({format:'crystal-kingdom',state:{...progress(h),activeGeneration:7}}));assert.doesNotMatch(actions(h),/campaign-restore-confirm/);confirm(h);assert.deepEqual(snapshot(h),before);
});
test('replacement modal invalidates previous campaign consent',()=>{
 const h=boot(fixture());const before=snapshot(h);h.importCampaign(backup(h));h.importBackup('invalid learning archive');confirm(h);assert.deepEqual(snapshot(h),before);
});
test('confirm rechecks campaign read outage even if previously loaded',()=>{
 const h=boot(fixture());const before=snapshot(h);h.importCampaign(backup(h));h.failGet.add(SAVE_KEY);confirm(h);assert.deepEqual(snapshot(h),before);
});
