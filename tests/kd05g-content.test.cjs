const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
for(const lang of ['tr','en'])test(lang+' real definition categories solve and restore',()=>{
 for(const category of ['sport-definitions','art-definitions','mixed-v6']){
  const list=C.catalog(lang,category);assert.ok(list.length>=11);assert.equal(new Set(list.map(x=>x.answer)).size,list.length);
  for(const difficulty of C.difficulties)for(let seed=0;seed<4;seed++){
   let p=C.create({lang,category,difficulty,seed});assert.equal(p.version,'clue-content-v6');
   for(const s of p.slots)s.cells.forEach((c,i)=>p=C.enter(p,c,s.word[i]));assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v5'})));
  }
 }
});
test('new independent monolingual word pools preserve old ones',()=>{for(const lang of ['tr','en']){assert.equal(F.kd05fPool(lang).length,644);assert.ok(F.kd05gPool(lang).length>644);for(let seed=0;seed<4;seed++){let p=F.create({lang,version:'cw-v5',difficulty:'expert',seed});for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);}}});
test('more old visual alternatives, old mixed catalog frozen',()=>{for(const lang of ['tr','en']){assert.equal(C.catalog(lang,'mixed-v5').length,lang==='tr'?981:1201);assert.ok(C.catalog(lang,'visual').filter(x=>C.textAlternative(lang,x)).length>(lang==='tr'?74:92));}});
