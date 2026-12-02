/* Optional, entirely local day-based word memory. It never writes campaign data. */
(function(root,factory){const words=typeof module==='object'&&module.exports?require('./word-rain.js'):root.CrystalWordRain;const api=factory(words);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalWordMastery=api;})(typeof globalThis!=='undefined'?globalThis:this,function(Words){
  'use strict';
  const DAY=86400000,INTERVALS=[1,3,7,14,30];
  const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER-30*DAY;
  const validLanguage=language=>language==='en'||language==='tr';
  const entries={en:[],tr:[]};
  for(const lang of ['en','tr'])for(let i=0;i<Words.MAX_STAGE;i++)for(const item of Words.EXTENDED_PACKS[lang][i])entries[lang].push({...item,stage:i+1});
  const lookup=(language,word)=>validLanguage(language)?entries[language].find(item=>item.word===word):null;
  const empty=()=>({en:{},tr:{}});

  class Memory{
    constructor(records,enabled){this.enabled=enabled;this.records=records;}
    setEnabled(value){if(typeof value!=='boolean')return false;this.enabled=value;return true;}
    study(language,word,now){
      if(!this.enabled||!lookup(language,word)||!validTime(now)||this.records[language][word])return false;
      this.records[language][word]={level:1,lastAt:now,dueAt:now+DAY};return true;
    }
    review(language,word,now){
      if(!this.enabled||!lookup(language,word)||!validTime(now))return false;
      const old=this.records[language][word];
      if(!old||now<old.dueAt||now<old.lastAt)return false;
      old.level=Math.min(INTERVALS.length,old.level+1);old.lastAt=now;
      old.dueAt=now+INTERVALS[old.level-1]*DAY;return true;
    }
    getDue(language,now){
      if(!validLanguage(language)||!validTime(now))return [];
      return entries[language].filter(({word})=>this.records[language][word]?.dueAt<=now)
        .map(item=>({...item,...this.records[language][item.word]}))
        .sort((a,b)=>a.dueAt-b.dueAt||a.stage-b.stage||a.word.localeCompare(b.word));
    }
    getSummary(language,now){
      if(!validLanguage(language)||!validTime(now))throw new RangeError('Invalid mastery query');
      const stages=Words.EXTENDED_PACKS[language].map((pack,index)=>{
        const records=pack.map(item=>{
          const progress=this.records[language][item.word];
          return {...item,level:progress?.level||0,dueAt:progress?.dueAt||null,isDue:Boolean(progress&&progress.dueAt<=now)};
        });
        return {stage:index+1,learned:records.filter(r=>r.level>0).length,mastered:records.filter(r=>r.level>=3).length,
          due:records.filter(r=>r.isDue).length,entries:records};
      });
      return {enabled:this.enabled,total:entries[language].length,learned:stages.reduce((n,s)=>n+s.learned,0),
        mastered:stages.reduce((n,s)=>n+s.mastered,0),due:stages.reduce((n,s)=>n+s.due,0),stages};
    }
    getGarden(language,now){
      if(!validLanguage(language)||!validTime(now))throw new RangeError('Invalid learning garden query');
      // Local calendar boundaries follow the handset, including DST changes. No remote time or account is required.
      const day=new Date(now),dayKey=`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
      const sameDay=time=>{const d=new Date(time);return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`===dayKey&&time<=now;};
      const records=Object.values(this.records[language]);
      const learnedToday=records.filter(r=>r.level===1&&sameDay(r.lastAt)).length;
      const reviewedToday=records.filter(r=>r.level>=2&&sameDay(r.lastAt)).length;
      const learned=records.length;
      const badges=[
        {id:'first',unlocked:learned>=1},
        {id:'three',unlocked:learned>=3},
        {id:'firstReview',unlocked:records.some(r=>r.level>=2)},
        {id:'masterStage',unlocked:Words.PACKS[language].some(pack=>pack.every(e=>this.records[language][e.word]?.level>=3))}
      ];
      const quests=[
        {id:'learn',progress:Math.min(learnedToday,2),goal:2,complete:this.enabled&&learnedToday>=2},
        {id:'review',progress:Math.min(reviewedToday,1),goal:1,complete:this.enabled&&reviewedToday>=1}
      ];
      return {dayKey,enabled:this.enabled,badges,quests};
    }
    getNextReview(language,now){
      if(!validLanguage(language)||!validTime(now))throw new RangeError('Invalid next word review query');
      if(!this.enabled)return null;
      const pending=entries[language].filter(({word})=>Boolean(this.records[language][word]))
        .map(item=>({...item,dueAt:this.records[language][item.word].dueAt}))
        .sort((a,b)=>a.dueAt-b.dueAt||a.stage-b.stage||a.word.localeCompare(b.word));
      if(!pending.length)return null;
      const {word,stage,dueAt}=pending[0];
      return {word,stage,dueAt,remainingHours:Math.ceil(Math.max(0,dueAt-now)/3600000)};
    }
    toCheckpoint(){
      const records=empty();
      for(const language of ['en','tr'])for(const [word,record] of Object.entries(this.records[language]))records[language][word]={...record};
      return {version:1,enabled:this.enabled,records};
    }
  }
  function fromCheckpoint(cp){
    const fail=()=>{throw new RangeError('Invalid Word Mastery checkpoint');};
    if(!cp||typeof cp!=='object'||Array.isArray(cp)||cp.version!==1||typeof cp.enabled!=='boolean'||
      !cp.records||typeof cp.records!=='object'||Array.isArray(cp.records))fail();
    const records=empty();
    if(Object.keys(cp.records).sort().join(',')!=='en,tr')fail();
    for(const language of ['en','tr']){
      const group=cp.records[language];
      if(!group||typeof group!=='object'||Array.isArray(group)||Object.keys(group).length>entries[language].length)fail();
      for(const [word,record] of Object.entries(group)){
        if(!lookup(language,word)||!record||typeof record!=='object'||Array.isArray(record)||
          !Number.isSafeInteger(record.level)||record.level<1||record.level>5||!validTime(record.lastAt)||
          !validTime(record.dueAt)||record.dueAt!==record.lastAt+INTERVALS[record.level-1]*DAY)fail();
        records[language][word]={level:record.level,lastAt:record.lastAt,dueAt:record.dueAt};
      }
    }
    return new Memory(records,cp.enabled);
  }
  return {DAY,INTERVALS,create:()=>new Memory(empty(),false),fromCheckpoint};
});
