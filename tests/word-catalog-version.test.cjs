const test=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');
const Mastery=require('../app/src/main/assets/js/word-mastery.js');
const Backup=require('../app/src/main/assets/js/word-learning-backup.js');
const version='kd01-v1';
const options={language:'tr',stage:1,roundSize:50,catalogVersion:version,orderSeed:42};
const words=g=>g.getState().targets.map(e=>e.word);
function solve(g){const letters=[...g.getState().target.word],used=new Set();for(const _ of letters){const a=g.getState().active;const lane=letters.findIndex((c,i)=>c===a.value&&!used.has(i));assert.ok(lane>=0);used.add(lane);while(g.getState().active.x!==lane)assert.ok(g.move(Math.sign(lane-g.getState().active.x)));g.hardDrop();}}
test('versioned rounds choose a stable seed-dependent permutation without changing the introductory targets',()=>{
 for(const language of ['en','tr'])for(let stage=1;stage<=5;stage++){
  const a=Words.create({...options,language,stage}),b=Words.create({...options,language,stage}),c=Words.create({...options,language,stage,orderSeed:43});
  assert.deepEqual(words(a),words(b));assert.notDeepEqual(words(a),words(c));assert.equal(new Set(words(a)).size,50);
  const original=Words.EXTENDED_PACKS[language][stage-1].map(e=>e.word);assert.deepEqual(words(a).slice(0,3),original.slice(0,3));assert.deepEqual(words(a).sort(),original.sort());
  assert.equal(a.toCheckpoint().catalogVersion,version);assert.equal(a.toCheckpoint().orderSeed,42);assert.deepEqual(a.toCheckpoint().targetWords,words(a));
 }
});
test('versioned target order survives real drops, checkpoint restore and learning backup',()=>{
 let game=Words.create(options);const order=words(game);for(let i=1;i<=50;i++){solve(game);if([3,25,49,50].includes(i)){
  const cp=JSON.parse(JSON.stringify(game.toCheckpoint()));game=Words.fromCheckpoint(cp);assert.deepEqual(game.toCheckpoint(),cp);assert.deepEqual(words(game),order);
  const raw=Backup.create({progress:{version:1,language:'tr',unlocked:{en:1,tr:1},sessions:{en:null,tr:cp}},mastery:Mastery.create().toCheckpoint(),review:null});assert.deepEqual(Backup.parse(raw).progress.sessions.tr,cp);
 }}assert.equal(game.getState().status,'won');
});
test('unknown catalog and modified, missing or duplicate snapshots fail closed',()=>{
 const cp=Words.create(options).toCheckpoint();assert.ok(Array.isArray(cp.targetWords));
 const changed=cp.targetWords.slice();[changed[4],changed[5]]=[changed[5],changed[4]];
 for(const bad of [{...cp,catalogVersion:'unknown'},{...cp,targetWords:changed},{...cp,targetWords:[...cp.targetWords.slice(0,49),cp.targetWords[0]]},{...cp,targetWords:undefined},{...cp,orderSeed:-1},{...cp,catalogVersion:undefined}])assert.throws(()=>Words.fromCheckpoint(bad),/checkpoint/i);
 assert.throws(()=>Words.create({...options,catalogVersion:'unknown'}),/catalog/i);assert.throws(()=>Words.create({...options,roundSize:3}),/catalog/i);
});
test('legacy checkpoint bytes and unversioned 50-word order are unchanged',()=>{
 for(const roundSize of [3,50]){const g=Words.create({language:'en',roundSize});const cp=g.toCheckpoint();assert.equal(cp.catalogVersion,undefined);assert.equal(cp.targetWords,undefined);assert.deepEqual(Words.fromCheckpoint(cp).toCheckpoint(),cp);}
});
