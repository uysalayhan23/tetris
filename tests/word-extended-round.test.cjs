const test=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');
const Mastery=require('../app/src/main/assets/js/word-mastery.js');
const Backup=require('../app/src/main/assets/js/word-learning-backup.js');
function solve(g){
 const target=g.getState().target.word,used=new Set();
 for(const letter of target){
   const active=g.getState().active;
   const lane=[...target].findIndex((c,i)=>c===active.value&&!used.has(i));
   assert.ok(lane>=0,`${target}: unexpected ${active.value}`);used.add(lane);
   while(g.getState().active.x!==lane)assert.ok(g.move(Math.sign(lane-g.getState().active.x)));
   g.hardDrop();
 }
}
for(const language of ['tr','en'])test(`${language}: five 50-word rounds actually playable and resume at 3, 25 and 49`,()=>{
 const all=new Set();
 for(let stage=1;stage<=5;stage++){
  let g=Words.create({language,stage,roundSize:50,seed:17});
  const targets=g.getState().targets;
  assert.equal(targets.length,50);
  assert.equal(new Set(targets.map(x=>x.word)).size,50);
  for(const x of targets){assert.ok([...x.word].length>=3&&[...x.word].length<=8&&x.translation);assert.ok(!all.has(x.word));all.add(x.word);}
  for(let n=1;n<=50;n++){
   solve(g);assert.equal(g.getState().wordsSolved,n);assert.equal(g.getState().status,n===50?'won':'playing');
   if([3,25,49,50].includes(n)){const cp=JSON.parse(JSON.stringify(g.toCheckpoint()));g=Words.fromCheckpoint(cp);assert.deepEqual(g.toCheckpoint(),cp);assert.deepEqual(g.getState().targets,targets);}
  }
 }
 assert.equal(all.size,250);
});
test('legacy v1 is byte-compatible; an expanded round cannot be marked won at three words',()=>{
 const legacy=Words.create({language:'tr',stage:1});solve(legacy);const old=legacy.toCheckpoint();assert.equal(old.roundSize,undefined);assert.deepEqual(Words.fromCheckpoint(old).toCheckpoint(),old);
 const g=Words.create({language:'tr',stage:1,roundSize:50});for(let i=0;i<3;i++)solve(g);
 const cp=g.toCheckpoint();assert.equal(cp.roundSize,50);assert.throws(()=>Words.fromCheckpoint({...cp,status:'won',active:null}),/checkpoint/i);
 assert.throws(()=>Words.fromCheckpoint({...cp,roundSize:49}),/checkpoint/i);
});
test('new target SRS and backup round-trip, including a due one-word review',()=>{
 const g=Words.create({language:'en',stage:1,roundSize:50});for(let i=0;i<4;i++)solve(g);
 const word=g.getState().targets[3].word;const m=Mastery.create();m.setEnabled(true);assert.ok(m.study('en',word,0));assert.equal(m.getDue('en',Mastery.DAY)[0].word,word);
 const review=Words.create({language:'en',stage:1,practiceWord:word});assert.equal(review.getState().targets.length,1);
 const raw=Backup.create({progress:{version:1,language:'en',unlocked:{en:1,tr:1},sessions:{en:g.toCheckpoint(),tr:null}},mastery:m.toCheckpoint(),review:{version:1,language:'en',word,stage:1,checkpoint:review.toCheckpoint()}});
 assert.equal(Backup.parse(raw).progress.sessions.en.roundSize,50);assert.equal(Backup.parse(raw).review.word,word);
 solve(review);assert.equal(review.getState().status,'won');assert.ok(m.review('en',word,Mastery.DAY));
});
