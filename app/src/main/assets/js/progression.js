/* Crystal Kingdom - offline campaign, local economy, and portable save format. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root){root.ProgressionStore=api.ProgressionStore;root.CrystalCampaign=api;}})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1, SAVE_KEY='crystal-kingdom-save-v1';
const REGIONS=Object.freeze([
  {id:'royal-garden',name:'Kraliyet Bahçesi',start:1,end:20,icon:'🌷',description:'Solmuş bahçeyi canlandır.'},
  {id:'crystal-forest',name:'Kristal Ormanı',start:21,end:40,icon:'🌲',description:'Işıldayan ormanı keşfet.'},
  {id:'cloud-castle',name:'Bulut Şatosu',start:41,end:60,icon:'🏰',description:'Gökyüzündeki şatoyu onar.'},
  {id:'star-harbor',name:'Yıldız Limanı',start:61,end:80,icon:'⛵',description:'Yıldızların limanını yenile.'},
  {id:'moon-kingdom',name:'Ayışığı Krallığı',start:81,end:100,icon:'🌙',description:'Ayışığı tacını yeniden parlat.'}
]);
const FINALE_NAMES=Object.freeze(['Çiçeklerin Yemini','Köklerdeki Kristal','Bulut Tahtı','Yıldızların Rotası','Ayışığı Tacı']);
const GOAL_KEYS=Object.freeze({lines:'targetLines',score:'targetScore',combo:'targetCombo',crystals:'targetCrystals',ice:'targetIce',locked:'targetUnlocks',bloom:'targetBlooms'});
function goalType(id){
 if(id===100)return 'lines'; // The finale rewards sustained play, not a brittle chain.
 if(id<=8)return id%2?'lines':'score';
 if(id===9)return 'combo';
 if(id<15)return ['lines','score','combo'][((id-10)%3)];
 if(id===15)return 'crystals';
 if(id<25)return ['lines','score','combo','crystals'][(id-16)%4];
 if(id===25)return 'locked';
 if(id<35)return ['lines','score','combo','crystals','locked'][(id-26)%5];
 if(id===35)return 'ice';
 if(id<55)return ['lines','score','combo','crystals','locked','ice'][(id-36)%6];
 if(id===55)return 'bloom';
 return ['lines','score','combo','crystals','locked','ice','bloom'][(id-56)%7];
}
const LEVELS=Object.freeze(Array.from({length:100},(_,i)=>{
 const id=i+1,chapter=Math.floor(i/20),step=i%20+1,tier=Math.floor(i/10);
 const type=goalType(id);
 const targets={lines:Math.min(13,2+Math.floor(i/9)),score:650+tier*550+step*60,combo:chapter>=3&&(step===12||step===13)?1:Math.min(2,1+Math.floor(i/35)),crystals:Math.min(6,1+Math.floor(i/18)),ice:id<55?1:2,locked:id<45?1:2,bloom:id<76?1:4};
 const target=targets[type],labels={lines:`${target} satır temizle`,score:`${target} puan kazan`,combo:`${target} combo yap`,crystals:`${target} kristal topla`,ice:`${target} buz hücresi temizle`,locked:`${target} kilit aç`,bloom:`${target} ışık filizi büyüt`};
 const base=700+tier*600;
 return Object.freeze({id,regionId:REGIONS[chapter].id,chapter:chapter+1,name:step===20?FINALE_NAMES[chapter]:id===76?'Işık Zinciri':`Bölüm ${id}`,
  objective:Object.freeze({type,target,label:labels[type]}),theme:['garden','forest','castle','harbor','moon'][chapter],
  gravityLevel:Math.min(8,1+Math.floor(i/13)),campaignDropMs:900-Math.round(250*i/99),starScore:Object.freeze([Math.round(base*.6),base,Math.round(base*1.6)]),
  reward:Object.freeze({coins:30+tier*7+(step===20?100:0),crystals:id%10===0?1:0}),
  tutorial:id<=5?['Yatay satırları tamamla.','Düşen taşı döndür.','Hızlı bırakmayı dene.','Birden fazla satır temizle.','Sonraki taşı ve tutmayı kullan.'][i]:
   ({9:'Arka arkaya iki hamlede satır temizleyerek combo yap.',15:'Kristalleri toplamak için bulundukları satırı temizle.',25:'Kilidi açmak için kilitli hücrenin yanına bir blok yerleştir.',35:'Buzlu satırı iki kez tamamla: ilk darbe buzu çatlatır.',55:'Işık Filizi uyuyor. Yanına bir taş yerleştirerek çiçeği uyandır!',76:'Işık Zinciri: bir filizi uyandır, yanındaki filizler ışığı zincir halinde birbirine aktarsın.'}[id]||null)});
}));
/** A reproducible, human-readable starting puzzle shared by play UI and tests. */
function createLevelSetup(level){
 if(!level||!GOAL_KEYS[level.objective?.type])throw new RangeError('Unknown campaign objective');
 const {type,target}=level.objective;
 const initialBoard=Array.from({length:20},()=>Array(10).fill(null));
 const crystals=[];
 if(['crystals','ice','locked','bloom'].includes(type)){
  // A small two-wide runway teaches the special material without blocking the spawn.
  for(const x of [0,1,2,3,6,7,8,9])initialBoard[19][x]={type:x<4?'J':'L'};
  if(type==='crystals'){
   const placements=[0,9,1,8,2,7];
   for(const x of placements.slice(0,target))crystals.push([x,19]);
  }
  if(type==='ice')for(const x of [0,9])initialBoard[19][x]={type:'I',ice:2};
  if(type==='locked')for(const x of [3,6])initialBoard[19][x]={type:'T',locked:true};
  if(type==='bloom')for(const x of (level.id>=76?[2,3,6,7]:[3,6]))initialBoard[19][x]={type:'S',seed:true};
 }
 return {objectives:{[GOAL_KEYS[type]]:target},initialBoard,crystals,campaignDropMs:level.campaignDropMs};
}
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const integer=(x,fallback=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:fallback;
function blank(){return {version:VERSION,completed:{},unlockedLevel:1,coins:0,crystals:0,stars:0,totalScore:0,
  regions:{'royal-garden':{stage:0}},achievements:[],daily:{day:'',progress:{},claimed:[]},
  settings:{language:'tr',music:true,sound:true,musicVolume:100,soundVolume:100,vibration:true,reducedMotion:false,graphics:'balanced'},updatedAt:0};}
function validate(value){
 if(!isObject(value)||value.version!==VERSION||!isObject(value.completed))throw Error('Geçersiz veya uyumsuz kayıt.');
 const out=blank();
 for(const [key,item] of Object.entries(value.completed)){
  const id=Number(key);if(!Number.isInteger(id)||id<1||id>100||!isObject(item)||!Number.isInteger(item.stars)||item.stars<1||item.stars>3||integer(item.bestScore,-1)<0)throw Error('Bozuk bölüm kaydı.');
  out.completed[id]={stars:item.stars,bestScore:item.bestScore,plays:Math.max(1,integer(item.plays,1,1000000))};
 }
 out.unlockedLevel=Math.max(1,Math.min(100,integer(value.unlockedLevel,1,100)));
 for(const k of ['coins','crystals','totalScore'])out[k]=integer(value[k]);out.stars=integer(value.stars,0,300);
 if(isObject(value.regions)){out.regions={};for(const region of REGIONS){const stage=integer(value.regions[region.id]?.stage,0,5);if(stage||region.start===1)out.regions[region.id]={stage};}}
 if(Array.isArray(value.achievements))out.achievements=[...new Set(value.achievements.filter(x=>typeof x==='string'&&x.length<80))].slice(0,100);
 if(isObject(value.daily)){out.daily.day=/^\d{4}-\d{2}-\d{2}$/.test(value.daily.day||'')?value.daily.day:'';
  if(isObject(value.daily.progress))for(const key of ['play','lines','score'])out.daily.progress[key]=integer(value.daily.progress[key],0,10000000);
  if(Array.isArray(value.daily.claimed))out.daily.claimed=[...new Set(value.daily.claimed.filter(x=>['play','lines','score'].includes(x)))];}
 if(isObject(value.settings)){if(['tr','en'].includes(value.settings.language))out.settings.language=value.settings.language;
  if(['economy','balanced','high'].includes(value.settings.graphics))out.settings.graphics=value.settings.graphics;
  for(const k of ['music','sound','vibration','reducedMotion'])if(typeof value.settings[k]==='boolean')out.settings[k]=value.settings[k];
  for(const [k,max] of [['musicVolume',100],['soundVolume',200]])if(Number.isFinite(value.settings[k]))out.settings[k]=Math.max(0,Math.min(max,Math.round(value.settings[k])));}
 if(typeof value.lastCompletionId==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(value.lastCompletionId))out.lastCompletionId=value.lastCompletionId;
 if(value.activeGeneration!==undefined){if(typeof value.activeGeneration!=='string'||!/^[A-Za-z0-9-]{1,100}$/.test(value.activeGeneration))throw Error('Invalid active generation');out.activeGeneration=value.activeGeneration;}
 out.updatedAt=integer(value.updatedAt);return out;
}
class ProgressionStore{
 constructor(options={}){this.storage=options.storage||(typeof localStorage!=='undefined'?localStorage:null);this.now=options.now||(()=>new Date());this.levels=LEVELS;this.regions=REGIONS;this.state=blank();this.loadError=null;this.loaded=false;this.readSucceeded=false;
  this._refreshDaily();}
 // An unreadable save is not an empty save. Never refresh or mutate defaults
 // until the original bytes have been read and validated.
 ensureLoaded(){if(this.loaded)return true;this.readSucceeded=false;
  try{const raw=this.storage?this.storage.getItem(SAVE_KEY):null;this.readSucceeded=true;
   this.state=raw==null?blank():validate(JSON.parse(raw));this.loaded=true;this.loadError=null;return true;
  }catch(err){this.loadError=err.message;return false;}}

 getLevel(id){return LEVELS[id-1]||null;}
 getUnlockedLevel(){return this.state.unlockedLevel;}
 isUnlocked(id){return Number.isInteger(id)&&id>=1&&id<=this.state.unlockedLevel;}
 getRegionInfo(){return REGIONS.map(r=>({...r,unlocked:this.isUnlocked(r.start),stage:this.state.regions[r.id]?.stage||0,completed:LEVELS.slice(r.start-1,r.end).filter(l=>this.state.completed[l.id]).length}));}
 save(){if(!this.loaded)throw Error('Campaign storage unavailable');this.state.updatedAt=Date.now();if(this.storage)this.storage.setItem(SAVE_KEY,JSON.stringify(this.state));return true;}
 _refreshDaily(){if(!this.ensureLoaded())return false;const day=this.now().toISOString().slice(0,10);if(this.state.daily.day!==day){const prior=this.state.daily,updatedAt=this.state.updatedAt;this.state.daily={day,progress:{play:0,lines:0,score:0},claimed:[]};try{this.save();}catch(_){this.state.daily=prior;this.state.updatedAt=updatedAt;return false;}}return true;}
 getDailyQuests(){if(!this._refreshDaily())return [];return [{id:'play',title:'2 bölüm tamamla',target:2,reward:50},{id:'lines',title:'10 satır temizle',target:10,reward:65},{id:'score',title:'3000 puan kazan',target:3000,reward:80}].map(q=>({...q,current:this.state.daily.progress[q.id]||0,claimed:this.state.daily.claimed.includes(q.id)}));}
 // Return a storage failure without leaking uncommitted wallet or settings changes.
 _commitMutation(prior){try{this.save();this.lastMutationError=null;return true;}catch(_){this.state=prior;this.lastMutationError='storage';return false;}}
 claimDailyQuest(id){this.lastMutationError=null;if(!this._refreshDaily()){this.lastMutationError='storage';return false;}const q=this.getDailyQuests().find(q=>q.id===id);if(!q||q.claimed||q.current<q.target)return false;const prior=JSON.parse(JSON.stringify(this.state));this.state.daily.claimed.push(id);this.state.coins+=q.reward;return this._commitMutation(prior);}
 completeLevel(id,stats={},completionId=null){
  if(!this.ensureLoaded())return {ok:false,reason:'storage'};
  if(completionId!==null&&(typeof completionId!=='string'||!/^[A-Za-z0-9-]{1,100}$/.test(completionId)))return {ok:false,reason:'completion'};
  if(completionId!==null&&this.state.lastCompletionId===completionId)return {ok:true,alreadyApplied:true,stars:this.state.completed[id]?.stars||1,firstClear:false,reward:{coins:0,crystals:0},nextLevel:this.state.unlockedLevel};
  if(!this._refreshDaily())return {ok:false,reason:'storage'};
  const level=this.getLevel(id);if(!level||!this.isUnlocked(id))return {ok:false,reason:'locked'};
  const score=integer(stats.score),lines=integer(stats.lines,0,1000),combo=integer(stats.maxCombo??stats.combo,0,1000);
  const crystals=integer(stats.crystals,0,1000),ice=integer(stats.ice,0,1000),locked=integer(stats.locked,0,1000),bloom=integer(stats.blooms,0,1000);
  const current={score,lines,combo,crystals,ice,locked,bloom}[level.objective.type];
  if(current<level.objective.target)return {ok:false,reason:'goal',current,target:level.objective.target};
  const prior=JSON.parse(JSON.stringify(this.state));
  const stars=score>=level.starScore[2]?3:score>=level.starScore[1]?2:1,old=this.state.completed[id],firstClear=!old,previousStars=old?.stars||0;
  this.state.completed[id]={stars:Math.max(stars,previousStars),bestScore:Math.max(score,old?.bestScore||0),plays:old?old.plays+1:1};
  this.state.stars+=Math.max(0,stars-previousStars);
  if(firstClear){this.state.coins+=level.reward.coins;this.state.crystals+=level.reward.crystals;this.state.unlockedLevel=Math.min(100,Math.max(this.state.unlockedLevel,id+1));}
  this.state.totalScore+=score;this.state.daily.progress.play++;this.state.daily.progress.lines+=lines;this.state.daily.progress.score+=score;
  const count=Object.keys(this.state.completed).length;
  for(const [name,condition] of [['first-step',count>=1],['ten-levels',count>=10],['fifty-levels',count>=50],['kingdom-hero',count>=100],['star-collector',this.state.stars>=100]])if(condition&&!this.state.achievements.includes(name))this.state.achievements.push(name);
  if(completionId!==null)this.state.lastCompletionId=completionId;
  try{this.save();}catch(_){this.state=prior;return {ok:false,reason:'storage'};}
  return {ok:true,stars,firstClear,reward:firstClear?level.reward:{coins:0,crystals:0},nextLevel:this.state.unlockedLevel};
 }
 build(regionId,upgradeId){if(!this.ensureLoaded())return {ok:false,reason:'storage'};const region=REGIONS.find(r=>r.id===regionId);if(!region||!this.isUnlocked(region.start))return {ok:false,reason:'locked'};
  const stage=this.state.regions[regionId]?.stage||0;if(stage>=5)return {ok:false,reason:'complete'};
  if(upgradeId!=null&&upgradeId!==stage+1)return {ok:false,reason:'order'};
  const cost=(stage+1)*50;if(this.state.coins<cost)return {ok:false,reason:'coins',cost};
  const prior=JSON.parse(JSON.stringify(this.state));this.state.coins-=cost;this.state.regions[regionId]={stage:stage+1};return this._commitMutation(prior)?{ok:true,stage:stage+1,cost}:{ok:false,reason:'storage'};}
 setSetting(key,value){if(!this.ensureLoaded()){this.lastMutationError='storage';return false;}const prior=JSON.parse(JSON.stringify(this.state)),next=validate({...this.state,settings:{...this.state.settings,[key]:value}});this.state.settings=next.settings;return this._commitMutation(prior);}
 exportSave(){if(!this.ensureLoaded())throw Error('Campaign storage unavailable');return JSON.stringify({format:'crystal-kingdom',exportedAt:new Date().toISOString(),state:this.state},null,2);}
 static previewBackup(json){const payload=typeof json==='string'?JSON.parse(json):json;if(!isObject(payload)||payload.format!=='crystal-kingdom')throw Error('Geçersiz yedek dosyası.');return {format:'crystal-kingdom',state:validate(payload.state)};}
 importSave(json,activeGeneration=null){const restored=ProgressionStore.previewBackup(json).state;if(activeGeneration!==null){if(typeof activeGeneration!=='string'||!/^[A-Za-z0-9-]{1,100}$/.test(activeGeneration))throw Error('Invalid active generation');restored.activeGeneration=activeGeneration;}if(!this.ensureLoaded()&&!this.readSucceeded)throw Error('Campaign storage unavailable');const prior=this.state,loaded=this.loaded,error=this.loadError;this.state=restored;this.loaded=true;try{this.save();}catch(err){this.state=prior;this.loaded=loaded;this.loadError=error;throw err;}this.loadError=null;this._refreshDaily();return true;}
 reset(){if(!this.ensureLoaded())throw Error('Campaign storage unavailable');const prior=this.state;this.state=blank();try{this._refreshDaily();this.save();}catch(err){this.state=prior;throw err;}}
}
return {ProgressionStore,LEVELS,REGIONS,createLevelSetup,VERSION,SAVE_KEY};
});
