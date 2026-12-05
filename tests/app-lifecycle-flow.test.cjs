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
  const listeners={},timers=[],musicTimers=new Map();let audioContexts=0,musicId=0;
  class FakeAudioContext{constructor(){audioContexts++;this.state='running';this.currentTime=0;this.destination={};}createOscillator(){return {frequency:{setValueAtTime:noOp},connect:noOp,start:noOp,stop:noOp};}createGain(){return {gain:{setValueAtTime:noOp,exponentialRampToValueAtTime:noOp},connect:noOp};}}let frame,time=100,activeScreen="home";
  class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
  const context=vm.createContext({console,Date:Clock,Math,JSON,Number,String,Array,Object,Set,Map,AudioContext:FakeAudioContext,setInterval:fn=>{musicTimers.set(++musicId,fn);return musicId;},clearInterval:id=>musicTimers.delete(id),
    localStorage:{getItem:k=>{if(failGet.has(k))throw Error("fixture read failure");return storage.get(k)??null;},setItem:(k,v)=>{attempts.push([k,"set",clock]);if(failSet.has(k))throw Error("fixture write failure");storage.set(k,String(v));},removeItem:k=>{attempts.push([k,"remove",clock]);if(failRemove.has(k))throw Error("fixture remove failure");storage.delete(k);}},
    document:{body:{classList:{toggle:noOp}},getElementById:id=>elements.get(id)||null,querySelectorAll:selector=>selector==='.screen'?[...elements.values()].filter(e=>e.id.startsWith('screen-')).map(e=>({...e,classList:{toggle:(k,on)=>{if(k==='active'&&on)activeScreen=e.id.slice(7);}}})):[],querySelector:()=>null,addEventListener:(n,cb)=>listeners[n]=cb,createElement:()=>({click:noOp})},
    scrollTo:noOp,requestAnimationFrame:cb=>{frame=cb;},setTimeout:cb=>{timers.push(cb);},URL:{createObjectURL:()=>'',revokeObjectURL:noOp},Blob:class{},
    AndroidGame:{speechStatus:()=> 'ready',speakWord:()=>true,speechPlaybackStatus:()=> 'done'}});
  context.window=context;
  for(const name of ['engine','progression','i18n','controls','moon-trials','word-rain','word-mastery','word-learning-backup','word-pronunciation','audio','app'])vm.runInContext(fs.readFileSync(path.join(assets,'js',name+'.js'),'utf8'),context,{filename:name+'.js'});
  const action=(name,id)=>{const target={disabled:false,dataset:{action:name,id,region:id},closest:()=>target};listeners.click({target});};
  const step=()=>{const cb=frame;assert.equal(typeof cb,'function');cb(time++);};
  return {audioState:()=>({contexts:audioContexts,timers:musicTimers.size}),screen:()=>activeScreen,visibility:hidden=>{context.document.hidden=hidden;listeners.visibilitychange();},frameBy:ms=>{clock+=ms;time+=ms;frame(time);},choose:(kind,file)=>{const id=kind==='campaign'?'save-file-input':'word-backup-file-input',target=elements.get(id);target.files=[file];target.value=file.name||'fixture.json';return listeners[id+":change"]({target});},attempts,storage,elements,action,setting:(id,value)=>{const field=elements.get(id);field.checked=value;field.value=value;listeners[id+":change"]({target:field});},step,timers,failGet,failSet,failRemove,importBackup:json=>context.window.importWordLearningBackup(json),importCampaign:json=>context.window.importGameBackup(json),back:()=>context.window.gameBack(),hide:()=>{context.document.hidden=true;listeners.visibilitychange();},advance:ms=>{clock+=ms;step();},saved:()=>JSON.parse(storage.get(WORD))};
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

test('background Word Rain frames cannot advance or overwrite the saved lesson',()=>{
 const h=boot(learningFixture());h.action('words');h.frameBy(20);h.visibility(true);const before=h.storage.get(WORD);
 for(let i=0;i<30;i++)h.frameBy(200);
 assert.equal(h.storage.get(WORD),before);
 h.visibility(false);h.frameBy(60000);h.action('home');
 assert.deepEqual(JSON.parse(h.storage.get(WORD)),JSON.parse(before),'first resumed frame must not charge hidden time');
});
test('backgrounding a playing campaign preserves an existing error modal',()=>{
 const h=boot(fixture());h.action('start');h.importCampaign('invalid json');const title=h.elements.get('modal-title').textContent,body=h.elements.get('modal-body').textContent,buttons=actions(h);
 h.visibility(true);assert.equal(h.elements.get('modal-title').textContent,title);assert.equal(h.elements.get('modal-body').textContent,body);assert.equal(actions(h),buttons);
 const before=h.storage.get(ACTIVE);for(let i=0;i<20;i++)h.frameBy(200);assert.equal(h.storage.get(ACTIVE),before);
 h.visibility(false);h.back();h.action('drop');winOnce(h);
});
test('Android back after automatic campaign advance pauses the next level without losing or repeating reward',()=>{
 const h=boot(fixture());h.action('start');h.action('drop');const awarded=h.storage.get(SAVE_KEY);winOnce(h);assert.equal(h.elements.get('screen-play').dataset.level,'2');assert.equal(h.elements.get('modal').hidden,true);h.back();assert.equal(h.screen(),'play');assert.equal(active(h).checkpoint.status,'paused');assert.match(actions(h),/data-action="resume"/);h.action('map');assert.equal(h.screen(),'map');h.action('home');assert.equal(h.storage.get(SAVE_KEY),awarded);h.action('start');assert.equal(h.elements.get('screen-play').dataset.level,'2');assert.equal(progress(h).completed[1].plays,1);
});
test('Android back from pending reward preserves durable terminal and home retry',()=>{
 const h=boot(fixture());h.action('start');h.failSet.add(SAVE_KEY);h.action('drop');assert.equal(active(h).checkpoint.status,'won');const raw=h.storage.get(ACTIVE);h.back();assert.equal(h.screen(),'home');assert.equal(h.storage.get(ACTIVE),raw);h.failSet.clear();h.action('start');winOnce(h);
});
test('ordinary background pause still freezes campaign and explicit resume works',()=>{
 const h=boot(fixture());h.action('start');h.visibility(true);assert.match(actions(h),/data-action="resume"/);assert.equal(active(h).checkpoint.status,'paused');h.visibility(false);h.back();h.action('drop');winOnce(h);
});

test('Android back from a genuine campaign loss returns home and allows a fresh game',()=>{
 const data=fixture(),e=Engine.fromCheckpoint(JSON.parse(data[ACTIVE]).checkpoint);
 e.board=Array.from({length:20},()=>Array(10).fill(null));e.board[1][4]='J';e.board[1][5]='J';e._spawn('O');e.queue=['I','T','J','L','S','Z','O'];
 const cp=e.exportCheckpoint();e.hardDrop();assert.equal(e.status,'lost');data[ACTIVE]=JSON.stringify({version:1,levelId:1,checkpoint:cp});
 const h=boot(data);h.action('start');h.action('drop');assert.match(actions(h),/restart/);h.back();assert.equal(h.screen(),'home');assert.equal(h.storage.has(ACTIVE),false);h.action('start');assert.equal(active(h).checkpoint.status,'playing');
});
test('background SRS review frames do not change the review, mastery or ordinary lesson',()=>{
 const h=boot(learningFixture());h.action('words');h.action('word-review-start');assert.equal(JSON.parse(h.storage.get(REVIEW)).checkpoint.practiceWord,'CAT');h.frameBy(20);h.visibility(true);
 const keys=[REVIEW,MASTERY,WORD],before=keys.map(k=>h.storage.get(k));for(let i=0;i<30;i++)h.frameBy(200);assert.deepEqual(keys.map(k=>h.storage.get(k)),before);
 h.visibility(false);h.frameBy(60000);h.action('home');assert.deepEqual(keys.map(k=>h.storage.get(k)),before);
});

test('Android back from a finished Moon Temple returns to quests without campaign writes',()=>{
 const h=boot(fixture()),before=h.storage.get(SAVE_KEY),checkpoint=h.storage.get(ACTIVE);h.action('trial','moon-bridge');
 for(let i=0;i<30&&!/trial-quests/.test(actions(h));i++)h.action('drop');
 assert.match(actions(h),/trial-quests/);h.back();assert.equal(h.screen(),'quests');assert.equal(h.storage.get(SAVE_KEY),before);assert.equal(h.storage.get(ACTIVE),checkpoint);
});


test('audio lifecycle restores enabled ambient music after repeated foreground transitions',()=>{
 const h=boot(fixture());assert.deepEqual(h.audioState(),{contexts:0,timers:0});
 h.visibility(true);h.visibility(false);assert.deepEqual(h.audioState(),{contexts:0,timers:0});
 h.action('home');assert.deepEqual(h.audioState(),{contexts:1,timers:1});
 for(let i=0;i<4;i++){h.visibility(true);assert.equal(h.audioState().timers,0);h.visibility(false);assert.deepEqual(h.audioState(),{contexts:1,timers:1});h.visibility(false);assert.equal(h.audioState().timers,1);}
 h.setting('setting-music',false);h.visibility(true);h.visibility(false);assert.equal(h.audioState().timers,0);
});
test('audio lifecycle never schedules music from hidden navigation or settings changes',()=>{
 const h=boot(fixture());h.action('home');h.visibility(true);h.action('home');assert.equal(h.audioState().timers,0);
 h.setting('setting-music',false);h.setting('setting-music',true);assert.equal(h.audioState().timers,0);
 h.visibility(false);assert.equal(h.audioState().timers,1);
});

test('single-language spelling mode keeps legacy progress and removes opposite-language clues',()=>{
 const h=boot(learningFixture());h.action('words');
 const before=h.saved().sessions.en,mastery=h.storage.get(MASTERY),review=h.storage.get(REVIEW);
 assert.equal(h.elements.get('word-clue').textContent,'KEDİ');
 h.action('word-mode','mono');
 assert.equal(h.elements.get('word-clue').textContent,'CAT');
 assert.equal(progress(h).settings.language,'en');
 assert.equal(h.storage.get('crystal-word-display-v1'),'mono');
 assert.deepEqual(h.saved().sessions.en,before);assert.equal(h.storage.get(MASTERY),mastery);assert.equal(h.storage.get(REVIEW),review);
 h.action('word-lang','tr');assert.equal(h.elements.get('word-clue').textContent,'BAL');assert.equal(progress(h).settings.language,'tr');
 h.action('word-lang','en');assert.deepEqual(h.saved().sessions.en,before);
 h.action('word-mode','bilingual');assert.equal(h.elements.get('word-clue').textContent,'KEDİ');assert.deepEqual(h.saved().sessions.en,before);
});
test('single-language preference survives reopen, invalid values fall back and a failed write keeps the current mode',()=>{
 const h=boot(learningFixture());h.action('words');h.action('word-mode','mono');
 const reopened=boot(snapshot(h));reopened.action('words');assert.equal(reopened.elements.get('word-clue').textContent,'CAT');
 reopened.failSet.add('crystal-word-display-v1');reopened.action('word-mode','bilingual');assert.equal(reopened.elements.get('word-clue').textContent,'CAT');
 const bad=boot({...snapshot(h),'crystal-word-display-v1':'invalid'});bad.action('words');assert.equal(bad.elements.get('word-clue').textContent,'KEDİ');
});

test('expanded mastery is not silently discarded on reopen and new rounds use the latest catalog',()=>{
 const m=Mastery.create();m.setEnabled(true);
 for(const lang of ['en','tr'])for(const e of (Words.CATALOG_PACKS||Words.EXTENDED_PACKS)[lang].flat())assert.ok(m.study(lang,e.word,now));
 const f=learningFixture();f[MASTERY]=JSON.stringify(m.toCheckpoint());const p=JSON.parse(f[WORD]);p.unlocked={en:5,tr:5};f[WORD]=JSON.stringify(p);delete f[REVIEW];
 const h=boot(f);h.action('words');assert.match(h.elements.get('word-mastery-summary').textContent,/350\/350/);h.action('word-restart');assert.equal(h.saved().sessions.en.catalogVersion,'kd02c-v1');assert.deepEqual(JSON.parse(h.storage.get(MASTERY)),m.toCheckpoint());
});
