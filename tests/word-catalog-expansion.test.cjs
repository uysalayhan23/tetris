const test=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');
const Mastery=require('../app/src/main/assets/js/word-mastery.js');
const Backup=require('../app/src/main/assets/js/word-learning-backup.js');
const Pronunciation=require('../app/src/main/assets/js/word-pronunciation.js');
const version='kd02c-v1';
const opts={roundSize:50,catalogVersion:version,orderSeed:42};
function solve(g){const letters=[...g.getState().target.word],used=new Set();for(const _ of letters){const a=g.getState().active;const lane=letters.findIndex((c,i)=>c===a.value&&!used.has(i));assert.ok(lane>=0);used.add(lane);while(g.getState().active.x!==lane)assert.ok(g.move(Math.sign(lane-g.getState().active.x)));g.hardDrop();}}
test('350 unique terms per language, preserved old pool, new 50-target rounds reach every new term',()=>{
 assert.equal(Words.CATALOG_VERSION,version);
 for(const language of ['en','tr']){
  const all=new Set();for(let stage=1;stage<=5;stage++){
   const old=Words.EXTENDED_PACKS[language][stage-1],pool=Words.CATALOG_PACKS[language][stage-1];assert.equal(old.length,50);assert.equal(pool.length,70);assert.deepEqual(pool.slice(0,50),old);
   for(const x of pool){assert.ok(!all.has(x.word));all.add(x.word);assert.ok(x.word.length>=3&&x.word.length<=8&&x.translation);}
   const seen=new Set();for(let orderSeed=0;orderSeed<20;orderSeed++){const g=Words.create({...opts,language,stage,orderSeed});const words=g.getState().targets.map(x=>x.word);assert.equal(new Set(words).size,50);assert.deepEqual(words.slice(0,3),old.slice(0,3).map(x=>x.word));words.forEach(x=>seen.add(x));}
   assert.equal(seen.size,70);
  }assert.equal(all.size,350);
 }
});
test('all new terms are actually solvable and eligible for local SRS and speech',()=>{
 for(const language of ['en','tr']){const m=Mastery.create();m.setEnabled(true);for(let stage=1;stage<=5;stage++)for(const {word} of Words.CATALOG_PACKS[language][stage-1].slice(50)){
  let g=Words.create({language,stage,practiceWord:word,seed:3});solve(g);assert.equal(g.getState().status,'won');const cp=g.toCheckpoint();assert.deepEqual(Words.fromCheckpoint(cp).toCheckpoint(),cp);assert.ok(m.study(language,word,0));assert.equal(Pronunciation.speakNative(language,word,{speakWord:()=>true}),true);
 }assert.equal(m.getDue(language,Mastery.DAY).length,100);assert.deepEqual(Mastery.fromCheckpoint(m.toCheckpoint()).toCheckpoint(),m.toCheckpoint());}
});
test('new and pinned legacy rounds preserve snapshots and reject reordered snapshots',()=>{
 for(const catalogVersion of ['kd01-v1',version])for(const language of ['en','tr'])for(let stage=1;stage<=5;stage++){
  let g=Words.create({...opts,catalogVersion,language,stage});const order=g.getState().targets.map(x=>x.word);for(let i=1;i<=50;i++){solve(g);if([3,25,49,50].includes(i)){const cp=g.toCheckpoint();g=Words.fromCheckpoint(cp);assert.deepEqual(g.toCheckpoint(),cp);assert.deepEqual(g.getState().targets.map(x=>x.word),order);const bad=cp.targetWords.slice();[bad[4],bad[5]]=[bad[5],bad[4]];assert.throws(()=>Words.fromCheckpoint({...cp,targetWords:bad}),/checkpoint/i);}}assert.equal(g.getState().status,'won');
 }
});
test('full expanded SRS backup round trip and locked-stage rejection',()=>{
 const m=Mastery.create();m.setEnabled(true);for(const language of ['en','tr'])for(const e of Words.CATALOG_PACKS[language].flat())assert.ok(m.study(language,e.word,1796198400000));
 const progress={version:1,language:'en',unlocked:{en:5,tr:5},sessions:{en:Words.create({...opts,language:'en',stage:5}).toCheckpoint(),tr:Words.create({...opts,language:'tr',stage:5}).toCheckpoint()}};
 const data={progress,mastery:m.toCheckpoint(),review:null};const raw=Backup.create(data);assert.deepEqual(Backup.parse(raw),data);assert.throws(()=>Backup.create({...data,progress:{...progress,unlocked:{en:4,tr:5},sessions:{en:null,tr:progress.sessions.tr}}}),/backup/i);
});
