const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js');
for(const lang of ['tr','en'])test(lang+' visual nature and mixed clues solve and restore',()=>{
 for(const category of ['nature','visual','mixed-v3']){
  const list=C.catalog(lang,category);assert.ok(list.length>=60);assert.equal(new Set(list.map(e=>e.answer)).size,list.length);
  if(category!=='mixed-v3')assert.ok(list.every(e=>e.sourceId.startsWith('cldr47:annotation:')&&e.clue.includes(' · ')));
  for(const difficulty of C.difficulties)for(let seed=0;seed<4;seed++){
   let p=C.create({lang,category,difficulty,seed});assert.equal(p.version,'clue-content-v3');assert.deepEqual(p,C.create({lang,category,difficulty,seed}));
   for(const s of p.slots)s.cells.forEach((c,i)=>{p=C.enter(p,c,s.word[i])});assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);
   assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v2'})));
  }
 }
});
test('legacy category pool counts and versions stay frozen',()=>{for(const lang of ['tr','en']){assert.equal(C.catalog(lang,'mixed-v2').length,lang==='tr'?739:921);for(const category of ['geo','science','mixed','languages','world','technology','mixed-v2']){const p=C.create({lang,category,seed:2});assert.deepEqual(C.restore(JSON.stringify(p)),p);}}});
