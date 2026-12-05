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
    localStorage:{getItem:k=>{if(failGet.has(k))throw Error("fixture read failure");return storage.get(k)??null;},setItem:(k,v)=>{if(failSet.has(k))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {storage,elements,action,step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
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
for(const action of ['start','level'])test('active read outage preserves original checkpoint: '+action,()=>{
 const data=fixture(),h=boot(data,[ACTIVE]);h.action(action,'1');assert.equal(h.storage.get(ACTIVE),data[ACTIVE]);
 h.action('home');h.action('words');assert.equal(h.storage.get(ACTIVE),data[ACTIVE]);h.failGet.delete(ACTIVE);h.action('home');h.action('start');
 assert.deepEqual(active(h).checkpoint.board,JSON.parse(data[ACTIVE]).checkpoint.board);h.action('drop');winOnce(h);
});
test('blank campaign text is corrupt, not a new save',()=>{
 const h=boot({[SAVE_KEY]:''});assert.equal(h.storage.get(SAVE_KEY),'');h.action('start');assert.equal(h.storage.get(SAVE_KEY),'');assert.equal(h.storage.has(ACTIVE),false);
});
test('reward write failure preserves real terminal checkpoint, retries without double reward',()=>{
 const data=fixture(),h=boot(data);h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(h.storage.get(SAVE_KEY),data[SAVE_KEY]);assert.equal(active(h).checkpoint.status,'won');assert.match(h.elements.get('modal-actions').innerHTML,/campaign-save-retry/);
 h.failSet.delete(SAVE_KEY);h.action('campaign-save-retry');const p=winOnce(h);h.action('home');assert.deepEqual(progress(h),p);assert.equal(h.storage.has(ACTIVE),false);
});
test('terminal checkpoint survives process restart before reward write',()=>{
 const data=fixture(),h=boot(data);h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(active(h).checkpoint.status,'won');
 const re=boot(Object.fromEntries(h.storage));re.action('start');winOnce(re);assert.equal(re.storage.has(ACTIVE),false);
});
test('failed cleanup after reward write never awards the same completed game twice',()=>{
 const h=boot(fixture());h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(active(h).checkpoint.status,'won');h.failSet.delete(SAVE_KEY);h.failRemove.add(ACTIVE);h.action('campaign-save-retry');const p=winOnce(h);assert.equal(active(h).checkpoint.status,'won');
 const re=boot(Object.fromEntries(h.storage));re.action('start');assert.deepEqual(progress(re),p);assert.equal(re.storage.has(ACTIVE),false);
});
test('failure writing terminal checkpoint does not commit reward or discard the previous playable checkpoint',()=>{
 const h=boot(fixture());h.action('start');const prior=h.storage.get(ACTIVE),save=h.storage.get(SAVE_KEY);h.failSet.add(ACTIVE);h.action('drop');assert.equal(h.storage.get(SAVE_KEY),save);assert.equal(h.storage.get(ACTIVE),prior);
 h.failSet.delete(ACTIVE);h.action('campaign-save-retry');winOnce(h);assert.equal(h.storage.has(ACTIVE),false);
});
test('direct progression reward failure rolls back every in-memory mutation',()=>{
 const data=fixture(),m=new Map(Object.entries(data));let fail=false;const p=new ProgressionStore({storage:{getItem:k=>m.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('write failure');m.set(k,String(v));}},now:()=>new Date(now)});const before=JSON.stringify(p.state);fail=true;
 assert.equal(p.completeLevel(1,{score:300,lines:2},'test-victory-1').ok,false);assert.equal(JSON.stringify(p.state),before);fail=false;
 assert.equal(p.completeLevel(1,{score:300,lines:2},'test-victory-1').ok,true);const after=JSON.stringify(p.state);assert.equal(p.completeLevel(1,{score:300,lines:2},'test-victory-1').ok,true);assert.equal(JSON.stringify(p.state),after);
});
test('terminal restoration is opt-in and validates objective and inactive piece',()=>{
 const e=Engine.fromCheckpoint(JSON.parse(fixture()[ACTIVE]).checkpoint);e.hardDrop();const cp=e.exportCheckpoint();assert.throws(()=>Engine.fromCheckpoint(cp));assert.equal(Engine.fromCheckpoint(cp,{allowWon:true}).getState().status,'won');assert.throws(()=>Engine.fromCheckpoint({...cp,lines:0},{allowWon:true}));assert.throws(()=>Engine.fromCheckpoint({...cp,active:{type:'O',x:3,y:0,rotation:0}},{allowWon:true}));
});

test('pending reward prevents replacing the campaign through an import or a level selection',()=>{
 const data=fixture(),h=boot(data);h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');const pending=h.storage.get(ACTIVE);h.failSet.delete(SAVE_KEY);
 h.importCampaign(JSON.stringify({format:'crystal-kingdom',state:JSON.parse(data[SAVE_KEY])}));assert.equal(h.storage.get(ACTIVE),pending);assert.equal(h.storage.get(SAVE_KEY),data[SAVE_KEY]);
 h.action('level','1');winOnce(h);assert.equal(h.storage.has(ACTIVE),false);
});
test('a distinct genuine replay receives its own score and daily credit but no second first-clear reward',()=>{
 const h=boot(fixture());h.action('start');h.action('drop');const first=winOnce(h);const replay=fixture()[ACTIVE];
 const re=boot({...Object.fromEntries(h.storage),[ACTIVE]:replay});re.action('start');re.action('drop');const second=progress(re);
 assert.equal(second.completed[1].plays,2);assert.equal(second.coins,first.coins);assert.equal(second.totalScore,2*first.totalScore);assert.equal(second.daily.progress.play,2);assert.notEqual(second.lastCompletionId,first.lastCompletionId);
});
test('invalid terminal objective is quarantined instead of discarded or paid',()=>{
 const data=fixture(),e=Engine.fromCheckpoint(JSON.parse(data[ACTIVE]).checkpoint);e.hardDrop();const cp=e.exportCheckpoint();cp.lines=0;
 data[ACTIVE]=JSON.stringify({version:1,levelId:1,checkpoint:cp,completionId:'invalid-terminal'});const h=boot(data);h.action('start');h.action('level','1');assert.equal(h.storage.get(ACTIVE),data[ACTIVE]);assert.equal(h.storage.get(SAVE_KEY),data[SAVE_KEY]);
});
