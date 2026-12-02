const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/src/main/assets');
const Words=require(path.join(assets,'js/word-rain.js'));
const Mastery=require(path.join(assets,'js/word-mastery.js'));
const WORD='crystal-word-rain-v1', REVIEW='crystal-word-review-v1', MASTERY='crystal-word-mastery-v1';
const now=Date.UTC(2026,11,2,8);
// Solve preceding targets using public engine operations. Leave the final
// letter on its landing cell with one millisecond until the genuine lock.
function ready(language,stage,index,practiceWord=null){
  const g=Words.create({language,stage,practiceWord,seed:7});
  for(let n=0;n<=index;n++){
    const word=g.getState().target.word, used=new Set();
    for(let i=0;i<word.length;i++){
      const x=[...word].findIndex((c,j)=>c===g.getState().active.value&&!used.has(j));
      assert.ok(x>=0);used.add(x);
      while(g.getState().active.x!==x)assert.ok(g.move(Math.sign(x-g.getState().active.x)));
      if(n===index&&i===word.length-1){
        while(g.getState().active.y<Words.HEIGHT-1)assert.ok(g.softDrop());
        g.tick([1600,1400,1200,1100,1000][stage-1]-1);
        const cp=g.toCheckpoint();assert.equal(cp.wordsSolved,index);assert.equal(cp.status,'playing');return cp;
      }
      g.hardDrop();
    }
  }
  assert.fail('fixture did not reach final landing');
}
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
function lesson(language,stage,index){return {version:1,language,unlocked:{en:language==='en'?stage:1,tr:language==='tr'?stage:1},sessions:{en:language==='en'?ready(language,stage,index):null,tr:language==='tr'?ready(language,stage,index):null}};}

function dueReview(checkpoint=ready('en',1,0,'CAT')){
  const m=Mastery.create();m.setEnabled(true);assert.ok(m.study('en','CAT',now-86400000));
  return {[WORD]:JSON.stringify(lesson('en',1,0)),[REVIEW]:JSON.stringify({version:1,language:'en',word:'CAT',stage:1,checkpoint}),[MASTERY]:JSON.stringify(m.toCheckpoint())};
}
const Backup=require(path.join(assets,'js/word-learning-backup.js'));
const JOURNAL=Backup.JOURNAL;
function snapshot(h){return Object.fromEntries(Backup.KEYS.map(k=>[k,h.storage.get(k)??null]));}
for(const key of [WORD,MASTERY,REVIEW,JOURNAL]){
  test(`startup read failure of ${key} cannot overwrite existing learning records; retry restores them`,()=>{
    const initial=dueReview(),h=boot(initial,[key]);const before=snapshot(h);
    h.action('words');h.action('word-mastery-toggle');h.advance(1000);h.hide();
    assert.deepEqual(snapshot(h),before);
    assert.equal(h.elements.get('modal').hidden,false);
    h.failGet.delete(key);h.action('word-backup-close');h.action('words');
    assert.equal(h.saved().sessions.en.wordsSolved,0);
    assert.equal(JSON.parse(h.storage.get(MASTERY)).enabled,true);
    assert.equal(h.storage.get(REVIEW),initial[REVIEW]);
    h.action('word-review-start');assert.equal(JSON.parse(h.storage.get(REVIEW)).checkpoint.active.y,11);
  });
}
test('malformed rollback journal blocks ordinary learning writes without deleting the journal',()=>{
  const initial={...dueReview(),[JOURNAL]:'damaged-journal'},h=boot(initial),before=snapshot(h);
  h.action('words');h.action('word-mastery-toggle');h.advance(1000);h.hide();
  assert.deepEqual(snapshot(h),before);assert.equal(h.storage.get(JOURNAL),'damaged-journal');
});
test('failed import rollback quarantines pending RAM writes until journal removal succeeds',()=>{
  const initial=dueReview(),progress=JSON.parse(initial[WORD]);
  progress.sessions.en=Words.create({language:'en',stage:1,seed:7}).toCheckpoint();initial[WORD]=JSON.stringify(progress);
  const h=boot(initial);h.action('words');const original=snapshot(h);
  h.failSet.add(WORD);h.action('word-right');
  const data=Backup.create({progress:lesson('tr',2,0),mastery:Mastery.create().toCheckpoint(),review:null});
  h.failRemove.add(JOURNAL);h.importBackup(data);h.action('word-backup-confirm');
  assert.ok(h.storage.has(JOURNAL));h.failSet.delete(WORD);h.action('word-backup-close');h.advance(1000);
  assert.ok(h.storage.has(JOURNAL));assert.equal(h.storage.get(WORD),original[WORD]);
  h.failRemove.delete(JOURNAL);h.advance(1000);
  assert.equal(h.storage.has(JOURNAL),false);assert.equal(h.saved().language,'en');
  assert.equal(h.saved().sessions.en.active.x,JSON.parse(original[WORD]).sessions.en.active.x+1);
  assert.equal(h.storage.get(MASTERY),original[MASTERY]);assert.equal(h.storage.get(REVIEW),original[REVIEW]);
});
test('review lookup after startup read outage cannot replace the loaded review checkpoint',()=>{
  const h=boot(dueReview());h.action('words');const old=h.storage.get(REVIEW);
  h.failGet.add(REVIEW);h.action('word-review-start');
  assert.equal(JSON.parse(h.storage.get(REVIEW)).checkpoint.active.y,JSON.parse(old).checkpoint.active.y);
});
test('confirmed successful restore discards previous pending snapshot, never replays it',()=>{
  const h=boot(dueReview());h.action('words');h.failSet.add(WORD);h.action('word-left');h.failSet.delete(WORD);
  const data=Backup.create({progress:lesson('tr',2,0),mastery:Mastery.create().toCheckpoint(),review:null});
  h.importBackup(data);h.action('word-backup-confirm');h.advance(1000);
  assert.equal(h.saved().language,'tr');assert.equal(h.saved().sessions.tr.stage,2);assert.equal(h.saved().sessions.en,null);assert.equal(h.storage.has(JOURNAL),false);
});
test('startup journal recovery completes before loading an older durable lesson',()=>{
  const previous=dueReview(),old=Object.fromEntries(Backup.KEYS.map(k=>[k,previous[k]??null]));
  const mixed={...previous,[WORD]:JSON.stringify(lesson('tr',2,0)),[JOURNAL]:JSON.stringify({version:1,previous:old})};
  const h=boot(mixed,[JOURNAL]);h.action('words');h.action('word-mastery-toggle');
  assert.equal(h.storage.get(WORD),mixed[WORD]);assert.ok(h.storage.has(JOURNAL));
  h.failGet.delete(JOURNAL);h.action('word-backup-close');h.action('words');
  assert.equal(h.storage.has(JOURNAL),false);assert.equal(h.saved().language,'en');
  assert.equal(h.saved().sessions.tr,null);assert.equal(h.storage.get(MASTERY),previous[MASTERY]);
  assert.equal(h.storage.get(REVIEW),previous[REVIEW]);
});
