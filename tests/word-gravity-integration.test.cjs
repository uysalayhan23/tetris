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
  const storage=new Map(Object.entries(initial)),noOp=()=>{},ids=[...fs.readFileSync(path.join(assets,'index.html'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const canvas=new Proxy({createLinearGradient:()=>({addColorStop:noOp})},{get:(o,k)=>o[k]||noOp});
  const elements=new Map(ids.map(id=>[id,{id,hidden:false,disabled:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:noOp,setAttribute:noOp,getContext:()=>canvas,width:300,height:600,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={},timers=[];let frame,time=100;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {storage,elements,action,step,timers,saved:()=>JSON.parse(storage.get(WORD))};
}
function lesson(language,stage,index){return {version:1,language,unlocked:{en:language==='en'?stage:1,tr:language==='tr'?stage:1},sessions:{en:language==='en'?ready(language,stage,index):null,tr:language==='tr'?ready(language,stage,index):null}};}
for(const language of ['en','tr']){
  test(`${language}: gravity target transition clears help and saves the real new target immediately`,()=>{
    const initial=lesson(language,1,0),h=boot({[WORD]:JSON.stringify(initial)});h.action('words');h.action('word-hint');h.action('word-pronounce');
    assert.equal(h.elements.get('word-slots').dataset.hint,'1');assert.equal(h.elements.get('word-pronunciation').hidden,false);
    h.step();h.step();
    assert.equal(h.elements.get('word-slots').dataset.hint,'0');assert.equal(h.elements.get('word-pronunciation').hidden,true);
    assert.equal(h.saved().sessions[language].wordsSolved,1);assert.equal(h.saved().unlocked[language],1);
    assert.equal(h.elements.get('word-clue').textContent,Words.PACKS[language][0][1].translation);
    const before=h.elements.get('word-pronunciation').textContent;for(const cb of h.timers.splice(0))cb();assert.equal(h.elements.get('word-pronunciation').textContent,before);
    assert.equal(h.saved().unlocked[language==='en'?'tr':'en'],1);
  });
  test(`${language}: last gravity letter unlocks only next lesson, persists before save throttle and survives reload`,()=>{
    const initial=lesson(language,1,2),h=boot({[WORD]:JSON.stringify(initial)});h.action('words');h.step();h.step();
    assert.equal(h.saved().sessions[language].status,'won');assert.equal(h.saved().unlocked[language],2);assert.equal(h.elements.get('word-next-stage').hidden,false);
    const reopened=boot(Object.fromEntries(h.storage));reopened.action('words');reopened.action('word-next-stage');assert.equal(reopened.saved().sessions[language].stage,2);assert.equal(reopened.saved().unlocked[language==='en'?'tr':'en'],1);
  });
}
test('gravity on final stage never exceeds maximum; hard-drop path yields same saved progression',()=>{
  const initial=lesson('en',5,2),a=boot({[WORD]:JSON.stringify(initial)}),b=boot({[WORD]:JSON.stringify(initial)});
  a.action('words');b.action('words');a.step();a.step();b.action('word-drop');
  assert.equal(a.saved().sessions.en.status,'won');assert.equal(a.saved().unlocked.en,5);assert.equal(a.elements.get('word-next-stage').hidden,true);
  assert.equal(a.saved().sessions.en.score,b.saved().sessions.en.score);assert.deepEqual(a.saved().unlocked,b.saved().unlocked);
});
test('gravity completion of due single-word practice clears review slot without advancing main lesson',()=>{
  const m=Mastery.create();m.setEnabled(true);assert.ok(m.study('en','CAT',now-86400000));
  const initial=lesson('en',1,0),review={version:1,language:'en',word:'CAT',stage:1,checkpoint:ready('en',1,0,'CAT')};
  const h=boot({[WORD]:JSON.stringify(initial),[REVIEW]:JSON.stringify(review),[MASTERY]:JSON.stringify(m.toCheckpoint())});h.action('words');const main=h.storage.get(WORD);h.action('word-review-start');h.step();h.step();
  assert.equal(h.storage.has(REVIEW),false);assert.equal(h.storage.get(WORD),main);assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,2);
  assert.equal(h.elements.get('word-next-stage').hidden,true);assert.equal(h.elements.get('word-review-return').hidden,false);
  h.step();assert.equal(JSON.parse(h.storage.get(MASTERY)).records.en.CAT.level,2);
});
test('a previously saved genuine completed lesson repairs its missing unlock on reopening',()=>{
  const initial=lesson('tr',2,2),g=Words.fromCheckpoint(initial.sessions.tr);g.tick(1);
  assert.equal(g.getState().status,'won');initial.sessions.tr=g.toCheckpoint();
  const h=boot({[WORD]:JSON.stringify(initial)});h.action('words');
  assert.equal(h.saved().unlocked.tr,3);assert.equal(h.saved().unlocked.en,1);
  assert.equal(h.saved().sessions.tr.score,g.getState().score);h.action('word-next-stage');assert.equal(h.saved().sessions.tr.stage,3);
});
test('an ordinary nonlocking frame does not reset hints, overwrite progress or unlock a lesson',()=>{
  const g=Words.create({language:'en',seed:7}),initial={version:1,language:'en',unlocked:{en:1,tr:1},sessions:{en:g.toCheckpoint(),tr:null}};
  const h=boot({[WORD]:JSON.stringify(initial)});h.action('words');h.action('word-hint');h.action('word-pronounce');const before=h.storage.get(WORD);
  h.step();h.step();assert.equal(h.elements.get('word-slots').dataset.hint,'1');assert.equal(h.elements.get('word-pronunciation').hidden,false);
  assert.equal(h.storage.get(WORD),before);assert.equal(h.saved().unlocked.en,1);assert.equal(h.elements.get('word-next-stage').hidden,true);
});
