const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
const D=require('../app/src/main/assets/js/clue-data-kd05r.js');
for(const lang of ['tr','en']){
 test(lang+' R append-only and frozen',()=>{
  const old=C.catalog(lang,'mixed-v16'),fresh=C.catalog(lang,'mixed-v17'),pack=C.catalog(lang,'knowledge-objects-definitions');
  assert.ok(pack.length>=25);assert.equal(fresh.length,old.length+pack.length);assert.deepEqual(fresh.slice(0,old.length),old);assert.equal(new Set(fresh.map(x=>x.answer)).size,fresh.length);assert.ok(Object.isFrozen(D.definitions));assert.ok(D.definitions.every(Object.isFrozen));
  const prev=F.kd05qPool(lang),next=F.kd05rPool(lang);assert.deepEqual(next.slice(0,prev.length),prev);assert.ok(next.length>prev.length);assert.equal(new Set(next).size,next.length);
 });
 test(lang+' R solvable and versioned',()=>{
  for(const difficulty of C.difficulties)for(let seed=0;seed<8;seed++)for(const category of ['knowledge-objects-definitions','mixed-v17']){
   let p=C.create({lang,difficulty,seed,category});assert.equal(p.version,'clue-content-v17');assert.equal(p.slots.length,[5,7,9,11][C.difficulties.indexOf(difficulty)]);for(const s of p.slots)s.cells.forEach((c,i)=>p=C.enter(p,c,s.word[i]));assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v16'})));
  }
  for(let seed=0;seed<8;seed++){let p=F.create({lang,version:'cw-v16',difficulty:'expert',seed});for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);assert.throws(()=>F.restore(JSON.stringify({...p,version:'bad'})));}
 });
 test(lang+' complete visual text coverage',()=>{const v=C.catalog(lang,'visual');assert.equal(v.length,lang==='tr'?189:195);assert.equal(v.filter(e=>C.textAlternative(lang,e)).length,v.length);});
}
test('KD-05R frozen pre-R snapshots',()=>{
 const crypto=require('node:crypto'),fixture=require('./kd05r-old-snapshots.json');const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');let total=0;
 for(const [type,lang,key,count,hash] of fixture.groups){const M=type==='clue'?C:F,hashes=[];for(const difficulty of fixture.difficulties)for(const seed of fixture.seeds){let p=M.create({lang,difficulty,seed,[type==='clue'?'category':'version']:key});p=type==='clue'?M.hint(p,p.slots[0].cells[0]):M.place(p,p.slots[0].id,p.slots[0].word);hashes.push(digest(M.restore(JSON.stringify(p))));}assert.equal(hashes.length,count);assert.equal(digest(hashes),hash);total+=count;}assert.equal(total,1744);assert.equal(total,fixture.caseCount);
});
