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
  return {choose:(kind,file)=>{const id=kind==='campaign'?'save-file-input':'word-backup-file-input',target=elements.get(id);target.files=[file];target.value=file.name||'fixture.json';return listeners[id+":change"]({target});},attempts,storage,elements,action,setting:(id,value)=>{const field=elements.get(id);field.checked=value;field.value=value;listeners[id+":change"]({target:field});},step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),back:()=>context.window.gameBack(),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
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
const backup=(h,coins)=>JSON.stringify({format:'crystal-kingdom',state:{...progress(h),coins}});
const snapshot=h=>Object.fromEntries(h.storage);
const confirm=h=>h.action('campaign-restore-confirm');
const Words=require(path.join(assets,'js/word-rain.js'));
const Mastery=require(path.join(assets,'js/word-mastery.js'));
const Backup=require(path.join(assets,'js/word-learning-backup.js'));
const REVIEW='crystal-word-review-v1',MASTERY='crystal-word-mastery-v1';
function learning(language='en'){
 const m=Mastery.create();m.setEnabled(true);assert.ok(m.study('en','CAT',now-86400000));
 const review=Words.create({language:'en',stage:1,practiceWord:'CAT',seed:7});review.move(-1);
 return {progress:{version:1,language,unlocked:{en:1,tr:1},sessions:{en:Words.create({language:'en',stage:1,seed:9}).toCheckpoint(),tr:null}},mastery:m.toCheckpoint(),review:{version:1,language:'en',word:'CAT',stage:1,checkpoint:review.toCheckpoint()}};
}
function learningFixture(){const data=learning();return {...fixture(),[WORD]:JSON.stringify(data.progress),[MASTERY]:JSON.stringify(data.mastery),[REVIEW]:JSON.stringify(data.review)};}
function deferred(h,kind){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});const done=h.choose(kind,{size:100,name:kind+'.json',text:()=>promise});return {done,resolve,reject};}
for(const kind of ['campaign','word'])test(kind+' last selection wins even when older file resolves last',async()=>{
 const h=boot(learningFixture()),a=deferred(h,kind),b=deferred(h,kind);const before=snapshot(h);
 const raw=(n)=>kind==='campaign'?backup(h,n):Backup.create(learning(n===1?'en':'tr'));
 b.resolve(raw(2));await b.done;a.resolve(raw(1));await a.done;assert.deepEqual(snapshot(h),before);
 h.action(kind==='campaign'?'campaign-restore-confirm':'word-backup-confirm');assert.equal(kind==='campaign'?progress(h).coins:h.saved().language,kind==='campaign'?2:'tr');
});
for(const kind of ['campaign','word'])test(kind+' Android back cancels in-flight read, late result never opens consent',async()=>{
 const h=boot(learningFixture()),before=snapshot(h),a=deferred(h,kind);h.back();a.resolve(kind==='campaign'?backup(h,5):Backup.create(learning('tr')));await a.done;
 assert.equal(h.elements.get('modal').hidden,true);h.action(kind==='campaign'?'campaign-restore-confirm':'word-backup-confirm');assert.deepEqual(snapshot(h),before);
});
test('older read rejection cannot replace newer valid consent',async()=>{
 const h=boot(fixture()),a=deferred(h,'campaign'),b=deferred(h,'campaign');b.resolve(backup(h,22));await b.done;a.reject(Error('stale read'));await a.done;assert.match(actions(h),/campaign-restore-confirm/);confirm(h);assert.equal(progress(h).coins,22);
});
test('late campaign read cannot replace newer learning confirmation',async()=>{
 const h=boot(learningFixture()),before=h.storage.get(SAVE_KEY),a=deferred(h,'campaign');h.importBackup(Backup.create(learning('tr')));a.resolve(backup(h,77));await a.done;assert.match(actions(h),/word-backup-confirm/);h.action('word-backup-confirm');assert.equal(h.saved().language,'tr');assert.equal(h.storage.get(SAVE_KEY),before);
});
test('late learning read cannot replace newer campaign confirmation',async()=>{
 const h=boot(learningFixture()),before=h.storage.get(WORD),a=deferred(h,'word');h.importCampaign(backup(h,77));a.resolve(Backup.create(learning('tr')));await a.done;assert.match(actions(h),/campaign-restore-confirm/);confirm(h);assert.equal(progress(h).coins,77);assert.equal(h.storage.get(WORD),before);
});
test('closed learning consent cannot be applied by a stale action',()=>{
 const h=boot(learningFixture()),before=snapshot(h);h.importBackup(Backup.create(learning('tr')));h.action('word-backup-close');h.action('word-backup-confirm');assert.deepEqual(snapshot(h),before);
});
test('new pending file read invalidates previous learning consent immediately',async()=>{
 const h=boot(learningFixture()),before=snapshot(h);h.importBackup(Backup.create(learning('tr')));const a=deferred(h,'campaign');h.action('word-backup-confirm');assert.deepEqual(snapshot(h),before);a.resolve(backup(h,11));await a.done;confirm(h);assert.equal(progress(h).coins,11);
});
test('cancel during pending read prevents late success and stale confirm',async()=>{
 const h=boot(learningFixture()),before=snapshot(h),a=deferred(h,'word');h.action('word-backup-cancel');a.resolve(Backup.create(learning('tr')));await a.done;assert.equal(h.elements.get('modal').hidden,true);h.action('word-backup-confirm');assert.deepEqual(snapshot(h),before);
});
test('confirmed campaign restore preserves genuine populated SRS review and mastery bytes',()=>{
 const h=boot(learningFixture()),keys=[WORD,MASTERY,REVIEW],before=keys.map(k=>h.storage.get(k));assert.ok(before.every(Boolean));assert.equal(Words.fromCheckpoint(JSON.parse(before[2]).checkpoint).getState().practiceWord,'CAT');h.importCampaign(backup(h,99));confirm(h);assert.equal(progress(h).coins,99);assert.deepEqual(keys.map(k=>h.storage.get(k)),before);
});
