const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assets=path.resolve(__dirname,'../app/src/main/assets');
const {ProgressionStore,SAVE_KEY}=require(path.join(assets,'js/progression.js'));
const ACTIVE='crystal-kingdom-active-v1',WORD='crystal-word-rain-v1';
const now=Date.UTC(2026,11,2,8);
function boot(initial,initialFailures=[],audioProbe=false){
  const failGet=new Set(initialFailures),failSet=new Set(),failRemove=new Set();let failNextActive=false;let clock=now;
  const storage=new Map(Object.entries(initial)),noOp=()=>{},ids=[...fs.readFileSync(path.join(assets,'index.html'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const canvas=new Proxy({createLinearGradient:()=>({addColorStop:noOp})},{get:(o,k)=>o[k]||noOp});
  const elements=new Map(ids.map(id=>[id,{id,hidden:false,disabled:false,value:'tr',dataset:{},style:{},classList:{toggle:noOp},addEventListener:noOp,setAttribute:noOp,getContext:()=>canvas,width:300,height:600,innerHTML:'',textContent:'',scrollTop:0}]));
  const listeners={},timers=[];let frame,time=100;
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  const musicTimers=new Map(),pitches=[];let musicId=0;
  class ProbeContext{constructor(){this.state='running';this.currentTime=0;this.destination={};}createOscillator(){let f;return {frequency:{setValueAtTime(v){f=v}},connect:noOp,start(){pitches.push(f)},stop:noOp};}createGain(){return {gain:{setValueAtTime:noOp,exponentialRampToValueAtTime:noOp},connect:noOp};}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,...(audioProbe?{AudioContext:ProbeContext,setInterval:(fn,ms)=>{musicTimers.set(++musicId,{fn,ms});return musicId},clearInterval:id=>musicTimers.delete(id)}:{}),
    localStorage:{getItem:k=>{if(failGet.has(k))throw Error("fixture read failure");return storage.get(k)??null;},setItem:(k,v)=>{if(failSet.has(k)||(failNextActive&&k===ACTIVE&&JSON.parse(v).checkpoint?.status==='playing'&&JSON.parse(v).levelId>1))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  // Observe the actual engine used by the app frame without altering gravity.
  vm.runInContext(`{const original=TetrisEngine.prototype.tick;TetrisEngine.prototype.tick=function(ms){window.observedGravity=this.campaignDropMs;return original.call(this,ms);};}`,context);
  return {observedGravity:()=>context.observedGravity,musicTimers,pitches,storage,elements,action,step,timers,failGet,failSet,failRemove,failNextActive:v=>{failNextActive=v;},importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
}

const Engine=require(path.join(assets,'js/engine.js'));
const {LEVELS,createLevelSetup}=require(path.join(assets,'js/progression.js'));
function fixture(id=1){
 const m=new Map(),p=new ProgressionStore({storage:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))},now:()=>new Date(now)});
 for(let n=1;n<id;n++)assert.equal(p.completeLevel(n,{score:100000,lines:100,combo:20,crystals:20,ice:20,locked:20,blooms:20}).ok,true);
 const l=LEVELS[id-1],e=new Engine({seed:7,level:l.gravityLevel,...createLevelSetup(l)});e.start();
 e.board=Array.from({length:20},()=>Array(10).fill(null));
 for(const y of [18,19])for(let x=0;x<10;x++)if(x!==4&&x!==5)e.board[y][x]='J';
 const target=l.objective.target;
 switch(l.objective.type){
 case 'lines':e.lines=Math.max(0,target-2);break;
 case 'score':e.score=target-1;break;
 case 'combo':e.combo=target-1;e.maxCombo=target-1;break;
 case 'crystals':e.crystals=target-1;e.board[19][3]={type:'J',crystal:true};break;
 case 'ice':e.iceCleared=target-1;e.board[19][3]={type:'J',ice:1};break;
 case 'locked':e.locksOpened=target-1;e.board[19][3]={type:'J',locked:true};break;
 case 'bloom':e.bloomsGrown=target-1;e.board[19][3]={type:'J',seed:true};break;
 }
 e._spawn('O');const cp=e.exportCheckpoint();assert.equal(e.objectiveCompleted(),false);e.hardDrop();assert.equal(e.status,'won',`fixture ${id}`);
 return {[SAVE_KEY]:m.get(SAVE_KEY),[ACTIVE]:JSON.stringify({version:1,levelId:id,checkpoint:cp})};
}
const progress=h=>JSON.parse(h.storage.get(SAVE_KEY));
const active=h=>JSON.parse(h.storage.get(ACTIVE));
const stage=h=>Number(h.elements.get('screen-play').dataset.level);
const modal=h=>h.elements.get('modal');
for(const l of LEVELS.slice(0,99))test(`campaign ${l.id} → ${l.id+1}: immediate playable next stage and exactly-once reward`,()=>{
 const h=boot(fixture(l.id));const before=progress(h);h.action('start');h.action('drop');
 assert.equal(stage(h),l.id+1);assert.equal(modal(h).hidden,true);assert.equal(active(h).levelId,l.id+1);assert.equal(active(h).checkpoint.status,'playing');
 assert.deepEqual(active(h).checkpoint.objectives,createLevelSetup(LEVELS[l.id]).objectives);
 assert.equal(progress(h).completed[l.id].plays,1);assert.equal(progress(h).coins,before.coins+l.reward.coins);assert.equal(progress(h).crystals,before.crystals+l.reward.crystals);assert.equal(progress(h).daily.progress.play,before.daily.progress.play+1);
 const p=progress(h);h.action('left');h.action('right');h.step();assert.deepEqual(progress(h),p);assert.equal(active(h).checkpoint.status,'playing');
});
test('100th stage completes campaign without starting a nonexistent stage',()=>{const h=boot(fixture(100));h.action('start');h.action('drop');assert.equal(stage(h),100);assert.equal(modal(h).hidden,false);assert.doesNotMatch(h.elements.get('modal-actions').innerHTML,/data-action="next"/);assert.equal(progress(h).completed[100].plays,1);assert.equal(progress(h).unlockedLevel,100);assert.equal(h.storage.has(ACTIVE),false);});
test('next-stage checkpoint replaces terminal without a destructive remove',()=>{const h=boot(fixture());h.action('start');h.failRemove.add(ACTIVE);h.action('drop');assert.equal(active(h).levelId,2);assert.equal(active(h).checkpoint.status,'playing');const p=progress(h);const re=boot(Object.fromEntries(h.storage));re.action('start');assert.equal(stage(re),2);assert.deepEqual(progress(re),p);});
test('failed next checkpoint keeps awarded terminal durable and restart never pays twice',()=>{const h=boot(fixture());h.action('start');h.failNextActive(true);h.action('drop');assert.equal(stage(h),2);assert.equal(active(h).checkpoint.status,'won');assert.equal(progress(h).completed[1].plays,1);const p=progress(h);const re=boot(Object.fromEntries(h.storage));re.action('start');assert.deepEqual(progress(re),p);assert.equal(modal(re).hidden,false);re.action('next');assert.equal(stage(re),2);assert.equal(active(re).checkpoint.status,'playing');});
test('reward write failure blocks progression and retry preserves receipt',()=>{const h=boot(fixture());h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(stage(h),1);assert.equal(active(h).checkpoint.status,'won');assert.match(h.elements.get('modal-actions').innerHTML,/campaign-save-retry/);h.failSet.delete(SAVE_KEY);h.action('campaign-save-retry');assert.equal(progress(h).completed[1].plays,1);h.action('next');assert.equal(stage(h),2);});
test('automatic stage resumes normally after reload and can be paused manually',()=>{const h=boot(fixture());h.action('start');h.action('drop');const re=boot(Object.fromEntries(h.storage));re.action('start');assert.equal(stage(re),2);assert.equal(modal(re).hidden,true);re.action('pause');assert.equal(active(re).checkpoint.status,'paused');re.action('resume');assert.equal(active(re).checkpoint.status,'playing');});

const music=require(path.join(assets,'js/audio.js'));
for(const l of LEVELS.slice(0,99))test(`R3 music: ${l.id} → ${l.id+1} switches to next original theme`,()=>{
 const h=boot(fixture(l.id),[],true);h.action('start');
 const before=[...h.musicTimers.keys()][0];assert.equal(h.musicTimers.size,1);
 const prev=music.themeForLevel(l.id);assert.ok(Math.abs(h.musicTimers.get(before).ms-240000/prev.bpm)<1e-9);
 h.action('drop');assert.equal(stage(h),l.id+1);assert.equal(h.musicTimers.size,1);assert.ok(!h.musicTimers.has(before));
 const next=music.themeForLevel(l.id+1);assert.ok(Math.abs([...h.musicTimers.values()][0].ms-240000/next.bpm)<1e-9);
 const expected=next.melody.slice(0,4).map(n=>440*2**((n-69)/12));assert.deepEqual(h.pitches.slice(-6,-2),expected);
 const timer=[...h.musicTimers.keys()][0];h.action('left');assert.ok(h.musicTimers.has(timer));
});

// R5: all real app transitions, including restoration of the old checkpoint schema.
for(const l of LEVELS.slice(0,99))test(`R5 app gravity: ${l.id} → ${l.id+1} applies gentle stage interval`,()=>{
 const h=boot(fixture(l.id));h.action('start');h.step();assert.equal(h.observedGravity(),900-Math.round(250*(l.id-1)/99));
 h.action('drop');h.step();assert.equal(stage(h),l.id+1);assert.equal(h.observedGravity(),900-Math.round(250*l.id/99));
 assert.equal(active(h).checkpoint.version,1);assert.equal(Object.hasOwn(active(h).checkpoint,'campaignDropMs'),false);
});
test('R5 resume and reload use the same stage speed; trial retains its previous gravity',()=>{
 const h=boot(fixture(80));h.action('start');h.step();assert.equal(h.observedGravity(),LEVELS[79].campaignDropMs);
 h.action('pause');h.action('resume');h.step();assert.equal(h.observedGravity(),LEVELS[79].campaignDropMs);
 const re=boot(Object.fromEntries(h.storage));re.action('start');re.step();assert.equal(re.observedGravity(),LEVELS[79].campaignDropMs);
 re.action('trial');re.step();assert.equal(re.observedGravity(),null);
});
