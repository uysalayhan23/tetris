/* Explicit, offline, independent Word Rain backup. Never reads or writes campaign slots. */
(function(root,factory){
  const isNode=typeof module==='object'&&module.exports;
  const api=factory(isNode?require('./word-rain.js'):root.CrystalWordRain,
    isNode?require('./word-mastery.js'):root.CrystalWordMastery);
  if(isNode)module.exports=api;
  if(root)root.CrystalWordLearningBackup=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(Words,Mastery){
  'use strict';
  const FORMAT='crystal-word-learning',VERSION=2,MAX_LENGTH=60000;
  const KEYS=['crystal-word-rain-v1','crystal-word-mastery-v1','crystal-word-review-v1'];
  const JOURNAL='crystal-word-import-journal-v1';
  const bad=()=>{throw new RangeError('Invalid Word Learning backup');};
  const object=x=>Boolean(x)&&typeof x==='object'&&!Array.isArray(x);
  const exact=(value,keys)=>object(value)&&Object.keys(value).sort().join(',')===keys.slice().sort().join(',');
  const number=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const language=x=>x==='en'||x==='tr';

  // Non-cryptographic corruption detection for independently saved JSON files.
  // It catches accidental edits/truncation, not malicious tampering or theft.
  function integrity(learning){
    const raw=JSON.stringify(learning);let hash=0x811c9dc5;
    for(let i=0;i<raw.length;i++)hash=Math.imul((hash^raw.charCodeAt(i))>>>0,0x01000193)>>>0;
    return 'fnv1a32:'+hash.toString(16).padStart(8,'0');
  }

  function normalize(learning){
    if(!exact(learning,['progress','mastery','review']))bad();
    const {progress,mastery,review}=learning;
    if(!exact(progress,['version','language','unlocked','sessions'])||progress.version!==1||
      !language(progress.language)||!exact(progress.unlocked,['en','tr'])||
      !exact(progress.sessions,['en','tr'])||!['en','tr'].every(l=>number(progress.unlocked[l],1,Words.MAX_STAGE)))bad();
    const sessions={en:null,tr:null};
    try{
      for(const l of ['en','tr'])if(progress.sessions[l]!==null){
        const game=Words.fromCheckpoint(progress.sessions[l]);
        const state=game.getState();
        if(state.language!==l||state.stage>progress.unlocked[l]||state.practiceWord!==null)bad();
        sessions[l]=game.toCheckpoint();
      }
      const memory=Mastery.fromCheckpoint(mastery);
      const cleanMastery=memory.toCheckpoint();
      for(const l of ['en','tr'])for(let stage=1;stage<=Words.MAX_STAGE;stage++){
        if(stage<=progress.unlocked[l])continue;
        if(Words.EXTENDED_PACKS[l][stage-1].some(entry=>cleanMastery.records[l][entry.word]))bad();
      }
      let cleanReview=null;
      if(review!==null){
        if(!exact(review,['version','language','word','stage','checkpoint'])||review.version!==1||
          !language(review.language)||typeof review.word!=='string'||
          !number(review.stage,1,progress.unlocked[review.language])||!cleanMastery.enabled||
          !cleanMastery.records[review.language][review.word])bad();
        const game=Words.fromCheckpoint(review.checkpoint),state=game.getState();
        if(state.language!==review.language||state.stage!==review.stage||
          state.practiceWord!==review.word||!['playing','paused'].includes(state.status))bad();
        cleanReview={version:1,language:review.language,word:review.word,
          stage:review.stage,checkpoint:game.toCheckpoint()};
      }
      return {progress:{version:1,language:progress.language,unlocked:{...progress.unlocked},sessions},
        mastery:cleanMastery,review:cleanReview};
    }catch(_){bad();}
  }
  function create(learning){
    const clean=normalize(learning);
    const data={format:FORMAT,version:VERSION,learning:clean,integrity:integrity(clean)};
    const result=JSON.stringify(data);
    if(result.length>MAX_LENGTH)bad();
    return result;
  }
  function parse(raw){
    if(typeof raw!=='string'||raw.length<20||raw.length>MAX_LENGTH)bad();
    let data;try{data=JSON.parse(raw);}catch(_){bad();}
    if(!object(data)||data.format!==FORMAT||
      !(data.version===1&&exact(data,['format','version','learning'])||
        data.version===VERSION&&exact(data,['format','version','learning','integrity'])))bad();
    const clean=normalize(data.learning);
    if(data.version===VERSION&&data.integrity!==integrity(clean))bad();
    return clean;
  }
  function validateStorage(storage){
    if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||
      typeof storage.removeItem!=='function')bad();
  }
  function recover(storage){
    validateStorage(storage);
    let raw;
    try{raw=storage.getItem(JOURNAL);}catch(_){bad();}
    if(raw===null)return false;
    if(typeof raw!=='string'||raw.length>MAX_LENGTH*3)bad();
    let state;try{state=JSON.parse(raw);}catch(_){bad();}
    if(!exact(state,['version','previous'])||state.version!==1||!exact(state.previous,KEYS)||
      !KEYS.every(k=>state.previous[k]===null||(typeof state.previous[k]==='string'&&state.previous[k].length<=MAX_LENGTH)))bad();
    try{
      for(const key of KEYS){const old=state.previous[key];if(old===null)storage.removeItem(key);else storage.setItem(key,old);}
      storage.removeItem(JOURNAL);
    }catch(_){throw new RangeError('Word Learning backup recovery failed');}
    return true;
  }
  function install(storage,learning){
    validateStorage(storage);
    const clean=normalize(learning); // Validate the entire graph before the first write.
    const values=[JSON.stringify(clean.progress),JSON.stringify(clean.mastery),clean.review===null?null:JSON.stringify(clean.review)];
    if(values.some(value=>value!==null&&value.length>MAX_LENGTH))bad();
    try{
      recover(storage);
      const previous={};for(const key of KEYS){
        previous[key]=storage.getItem(key);
        if(previous[key]!==null&&(typeof previous[key]!=='string'||previous[key].length>MAX_LENGTH))bad();
      }
      // Do not begin a transaction if its undo record itself exceeds the
      // size accepted by recover(): otherwise a restart could strand a journal.
      const journal=JSON.stringify({version:1,previous});
      if(journal.length>MAX_LENGTH*3)bad();
      storage.setItem(JOURNAL,journal);
      for(let i=0;i<KEYS.length;i++){
        if(values[i]===null)storage.removeItem(KEYS[i]);else storage.setItem(KEYS[i],values[i]);
      }
      storage.removeItem(JOURNAL);
      return true;
    }catch(_){
      try{recover(storage);}catch(_){/* Keep journal for the next safe startup. */}
      throw new RangeError('Word Learning backup could not be saved');
    }
  }
  return {FORMAT,VERSION,MAX_LENGTH,KEYS,JOURNAL,create,parse,install,recover};
});
