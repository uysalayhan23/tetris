const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js');
for(const lang of ['tr','en'])test(lang+' text clues and culture puzzles are versioned, solvable and restorable',()=>{
 for(const category of ['associations','culture-visual','science-history','mixed-v4']){
  const list=C.catalog(lang,category);assert.ok(list.length>=20);assert.equal(new Set(list.map(e=>e.answer)).size,list.length);
  if(category==='associations')assert.ok(list.every(e=>e.sourceId.startsWith('cldr47:keywords:')&&!e.clue.toLocaleUpperCase(lang).includes(e.answer)));
  for(const difficulty of C.difficulties)for(let seed=0;seed<3;seed++){
   let p=C.create({lang,category,difficulty,seed});assert.equal(p.version,'clue-content-v4');
   for(const s of p.slots)s.cells.forEach((c,i)=>{p=C.enter(p,c,s.word[i]);});assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);
   assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v3'})));
  }
 }
});
test('visual text alternative never contains the answer or changes the checkpoint',()=>{
 for(const lang of ['tr','en']){
  const entries=C.catalog(lang,'visual');const slot=entries.find(e=>e.answer===(lang==='tr'?'KAKTÜS':'CACTUS'));
  const before=JSON.stringify(slot);const alt=C.textAlternative(lang,slot);assert.ok(alt);assert.ok(!alt.toLocaleUpperCase(lang).includes(slot.answer));assert.equal(JSON.stringify(slot),before);
  assert.equal(C.textAlternative(lang,{sourceId:'not-visual'}),null);
  assert.equal(C.catalog(lang,'mixed-v3').length,lang==='tr'?928:1114);
 }
});
