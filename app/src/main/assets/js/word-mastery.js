/* Optional, entirely local day-based word memory. It never writes campaign data. */
(function(root,factory){const words=typeof module==='object'&&module.exports?require('./word-rain.js'):root.CrystalWordRain;const api=factory(words);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalWordMastery=api;})(typeof globalThis!=='undefined'?globalThis:this,function(Words){
  'use strict';
  const DAY=86400000,INTERVALS=[1,3,7,14,30];
  const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER-30*DAY;
  const validLanguage=language=>language==='en'||language==='tr';
  const entries={en:[],tr:[]};
  for(const lang of ['en','tr'])for(let i=0;i<Words.MAX_STAGE;i++)for(const item of Words.PACKS[lang][i])entries[lang].push({...item,stage:i+1});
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
      const stages=Words.PACKS[language].map((pack,index)=>{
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
