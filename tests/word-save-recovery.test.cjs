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
function boot(initial){
  const failSet=new Set(),failRemove=new Set();let clock=now;
  const storage=new Map(Object.entries(initial)),noOp=()=>{},ids=[...fs.readFileSync(path.join(assets,'index.html'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const canvas=new Proxy({createLinearGradient:()=>({addColorStop:noOp})},{get:(o,k)=>o[k]||noOp});
  const elements=new Map(ids.map(id=>[id,{id,hidden:false,disabled:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:noOp,setAttribute:noOp,getContext:()=>canvas,width:300,height:600,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={},timers=[];let frame,time=100;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(failSet.has(k))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {storage,elements,action,step,timers,failSet,failRemove,hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
}
function lesson(language,stage,index){return {version:1,language,unlocked:{en:language==='en'?stage:1,tr:language==='tr'?stage:1},sessions:{en:language==='en'?ready(language,stage,index):null,tr:language==='tr'?ready(language,stage,index):null}};}

function dueReview(checkpoint=ready('en',1,0,'CAT')){
  const m=Mastery.create();m.setEnabled(true);assert.ok(m.study('en','CAT',now-86400000));
  return {[WORD]:JSON.stringify(lesson('en',1,0)),[REVIEW]:JSON.stringify({version:1,language:'en',word:'CAT',stage:1,checkpoint}),[MASTERY]:JSON.stringify(m.toCheckpoint())};
}
test('terminal lesson write failure retries after storage returns without any extra game command',()=>{
  const h=boot({[WORD]:JSON.stringify(lesson('en',1,2))});h.action('words');h.failSet.add(WORD);h.step();h.step();
  assert.equal(h.saved().sessions.en.status,'playing');assert.equal(h.elements.get('word-next-stage').hidden,false);
  h.failSet.delete(WORD);h.advance(1000);
  assert.equal(h.saved().sessions.en.status,'won');assert.equal(h.saved().unlocked.en,2);
  const re=boot(Object.fromEntries(h.storage));re.action('words');assert.equal(re.saved().sessions.en.status,'won');
});
test('failed mastery write retains pending review until reward is durably saved and retries exactly once',()=>{
  const h=boot(dueReview());h.action('words');const main=h.storage.get(WORD);h.action('word-review-start');h.failSet.add(MASTERY);h.step();h.step();
  assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,1);assert.ok(h.storage.has(REVIEW));
  h.failSet.delete(MASTERY);h.advance(1000);
  assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,2);assert.equal(h.storage.has(REVIEW),false);assert.equal(h.storage.get(WORD),main);
  h.advance(1000);assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,2);
});
test('failed review deletion retries after returning to main lesson, without modifying the main lesson',()=>{
  const h=boot(dueReview());h.action('words');const main=h.storage.get(WORD);h.action('word-review-start');h.failRemove.add(REVIEW);h.step();h.step();
  assert.ok(h.storage.has(REVIEW));assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,2);
  h.action('word-review-return');h.action('home');h.failRemove.delete(REVIEW);h.advance(1000);
  assert.equal(h.storage.has(REVIEW),false);assert.equal(h.storage.get(WORD),main);
});
test('latest in-memory lesson snapshot supersedes failed older write after language switch',()=>{
  const h=boot({[WORD]:JSON.stringify(lesson('en',1,2))});h.action('words');h.failSet.add(WORD);h.step();h.step();h.action('word-lang','tr');
  h.failSet.delete(WORD);h.advance(1000);
  const s=h.saved();assert.equal(s.language,'tr');assert.equal(s.sessions.en.status,'won');assert.equal(s.unlocked.en,2);assert.equal(s.unlocked.tr,1);assert.equal(s.sessions.tr.stage,1);
});
test('genuine rescue bomb forces same-target SRS repeat, clears aid and defers reward until actual repeat',()=>{
  const g=Words.create({language:'en',stage:1,practiceWord:'CAT',seed:17,queue:Array(7).fill('C')});
  function place(x){while(g.getState().active.x!==x)assert.ok(g.move(Math.sign(x-g.getState().active.x)));g.hardDrop();}
  for(let x=0;x<7;x++)place(x);assert.equal(g.getState().active.kind,'bomb');place(7);assert.deepEqual(g.getState().reviewDue,[0]);
  const h=boot(dueReview(g.toCheckpoint()));h.action('words');h.action('word-review-start');h.action('word-hint');h.action('word-pronounce');
  function solve(h){for(let i=0;i<3;i++){const cp=JSON.parse(h.storage.get(REVIEW)).checkpoint,x='CAT'.indexOf(cp.active.value);for(let n=cp.active.x;n!==x;n+=Math.sign(x-n))h.action(n<x?'word-right':'word-left');h.action('word-drop');}}
  solve(h);const pending=JSON.parse(h.storage.get(REVIEW)).checkpoint;assert.equal(pending.status,'playing');assert.equal(pending.wordsSolved,1);assert.deepEqual(pending.reviewDue,[0]);assert.equal(h.elements.get('word-slots').dataset.hint,'0');assert.equal(h.elements.get('word-pronunciation').hidden,true);
  assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,1);
  const re=boot(Object.fromEntries(h.storage));re.action('words');re.action('word-review-start');assert.deepEqual(JSON.parse(re.storage.get(REVIEW)).checkpoint.reviewDue,[0]);
  solve(re);assert.equal(re.storage.has(REVIEW),false);assert.equal(JSON.parse(re.storage.get(MASTERY)).records.en.CAT.level,2);assert.equal(re.saved().unlocked.en,1);
});
test('failed active review snapshot is resumed from memory instead of stale persisted board',()=>{
  const h=boot(dueReview(Words.create({language:'en',stage:1,practiceWord:'CAT',seed:7}).toCheckpoint()));h.action('words');h.action('word-review-start');const before=JSON.parse(h.storage.get(REVIEW)).checkpoint;
  h.failSet.add(REVIEW);h.action('word-left');h.action('word-review-return');h.action('word-review-start');
  assert.equal(JSON.parse(h.storage.get(REVIEW)).checkpoint.active.x,before.active.x);
  h.failSet.delete(REVIEW);h.advance(1000);
  assert.equal(JSON.parse(h.storage.get(REVIEW)).checkpoint.active.x,before.active.x-1);
});
test('disabling mastery with a failed settings write does not delete the only durable review',()=>{
  const h=boot(dueReview());h.action('words');h.failSet.add(MASTERY);h.action('word-mastery-toggle');
  assert.equal(JSON.parse(h.storage.get(MASTERY)).enabled,true);assert.ok(h.storage.has(REVIEW));
  h.failSet.delete(MASTERY);h.advance(1000);
  assert.equal(JSON.parse(h.storage.get(MASTERY)).enabled,false);assert.equal(h.storage.has(REVIEW),false);
});
test('disabling mastery during a review returns to the ordinary lesson and never recreates the review',()=>{
  const h=boot(dueReview());h.action('words');const main=h.storage.get(WORD);h.action('word-review-start');h.action('word-mastery-toggle');
  assert.equal(h.elements.get('word-review-return').hidden,true);assert.equal(JSON.parse(h.storage.get(MASTERY)).enabled,false);
  h.action('home');h.advance(1000);assert.equal(h.storage.has(REVIEW),false);assert.equal(h.storage.get(WORD),main);
});
test('backgrounding the app attempts pending writes immediately even after leaving the word screen',()=>{
  const h=boot({[WORD]:JSON.stringify(lesson('en',1,2))});h.action('words');h.failSet.add(WORD);h.step();h.step();h.action('home');
  assert.equal(h.saved().sessions.en.status,'playing');h.failSet.delete(WORD);h.hide();
  assert.equal(h.saved().sessions.en.status,'won');assert.equal(h.saved().unlocked.en,2);
});
