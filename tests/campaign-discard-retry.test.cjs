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
function lostFixture(){
 const data=fixture(),e=Engine.fromCheckpoint(JSON.parse(data[ACTIVE]).checkpoint);
 e.board=Array.from({length:20},()=>Array(10).fill(null));e.board[1][4]='J';e.board[1][5]='J';e._spawn('O');e.queue=['I','T','J','L','S','Z','O'];
 const cp=e.exportCheckpoint();e.hardDrop();assert.equal(e.status,'lost');data[ACTIVE]=JSON.stringify({version:1,levelId:1,checkpoint:cp});return data;
}
for(const raw of ['legacy invalid','',JSON.stringify({version:99}), 'x'.repeat(30001)])test('corrupt active slot requires explicit consent: '+raw.slice(0,20),()=>{
 const h=boot({...fixture(),[ACTIVE]:raw});const save=h.storage.get(SAVE_KEY);
 h.action('start');assert.equal(h.storage.get(ACTIVE),raw);assert.match(actions(h),/campaign-discard-confirm/);
 h.action('home');h.action('campaign-discard-confirm');assert.equal(h.storage.get(ACTIVE),raw,'stale confirmation');
 h.action('start');h.action('campaign-discard-confirm');assert.equal(h.storage.has(ACTIVE),false);assert.equal(h.storage.get(SAVE_KEY),save);
 h.action('start');assert.equal(active(h).checkpoint.status,'playing');
});
test('read outage cannot offer destructive confirmation; changed slot cannot be discarded',()=>{
 const raw='bad legacy',h=boot({...fixture(),[ACTIVE]:raw},[ACTIVE]);h.action('start');assert.doesNotMatch(actions(h),/campaign-discard-confirm/);h.action('campaign-discard-confirm');assert.equal(h.storage.get(ACTIVE),raw);
 h.failGet.delete(ACTIVE);h.action('start');assert.match(actions(h),/campaign-discard-confirm/);const valid=fixture()[ACTIVE];h.storage.set(ACTIVE,valid);h.action('campaign-discard-confirm');assert.equal(h.storage.get(ACTIVE),valid);
});
test('lost game with failed remove cannot resurrect after cold restart',()=>{
 const h=boot(lostFixture());h.action('start');h.failRemove.add(ACTIVE);h.action('drop');assert.ok(h.storage.has(ACTIVE));
 const raw=h.storage.get(ACTIVE);assert.deepEqual(JSON.parse(raw),{version:1,discarded:true});
 const re=boot(Object.fromEntries(h.storage));re.action('start');assert.notDeepEqual(active(re).checkpoint.board,JSON.parse(lostFixture()[ACTIVE]).checkpoint.board);assert.equal(progress(re).daily.progress.play,0);
});
test('continuous normal write failure is rate limited even with frequent input and frames',()=>{
 const h=boot(fixture());h.action('start');h.failSet.add(ACTIVE);const before=h.attempts.length,startX=active(h).checkpoint.active.x;
 h.action('left');for(let i=0;i<20;i++){h.action('right');h.action('left');h.advance(10);}
 assert.equal(h.attempts.slice(before).filter(x=>x[0]===ACTIVE&&x[1]==='set').length,1);h.failSet.delete(ACTIVE);h.advance(1000);assert.equal(active(h).checkpoint.active.x,startX-1);
});
test('failed lost cleanup cannot delete a later game after storage recovers',()=>{
 const h=boot(lostFixture());h.action('start');h.failRemove.add(ACTIVE);h.action('drop');assert.deepEqual(active(h),{version:1,discarded:true});h.action('restart');h.failRemove.delete(ACTIVE);h.advance(1000);assert.equal(active(h).checkpoint.status,'playing');
});
test('failed discard of corrupt data does not queue an unauthorized later deletion',()=>{
 const raw='bad legacy',h=boot({...fixture(),[ACTIVE]:raw});h.action('start');h.failSet.add(ACTIVE);h.failRemove.add(ACTIVE);h.action('campaign-discard-confirm');assert.equal(h.storage.get(ACTIVE),raw);h.action('home');h.failSet.delete(ACTIVE);h.failRemove.delete(ACTIVE);h.advance(1000);assert.equal(h.storage.get(ACTIVE),raw);
});
test('invalid terminal reward cannot be discarded via ordinary corrupt-record confirmation',()=>{
 const data=fixture(),e=Engine.fromCheckpoint(JSON.parse(data[ACTIVE]).checkpoint);e.hardDrop();const cp=e.exportCheckpoint();cp.lines=0;data[ACTIVE]=JSON.stringify({version:1,levelId:1,checkpoint:cp,completionId:'bad-terminal'});const h=boot(data);h.action('start');assert.doesNotMatch(actions(h),/campaign-discard-confirm/);h.action('campaign-discard-confirm');assert.equal(h.storage.get(ACTIVE),data[ACTIVE]);
});
