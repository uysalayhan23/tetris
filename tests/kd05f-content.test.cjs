const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
test('source definition catalog and new general pool',()=>{
 const defs=C.catalog('en','animal-definitions');assert.ok(defs.length>=40);assert.equal(new Set(defs.map(e=>e.answer)).size,defs.length);assert.ok(defs.every(e=>e.sourceId.startsWith('oewn:')&&!e.clue.toUpperCase().includes(e.answer)));
 assert.ok(!C.availableCategories('tr').includes('animal-definitions'));assert.ok(C.availableCategories('en').includes('animal-definitions'));assert.throws(()=>C.create({lang:'tr',category:'animal-definitions'}));
 for(const lang of ['en','tr']){assert.equal(F.latestPool(lang).length,604);assert.equal(F.kd05fPool(lang).length,644);}
});
test('new definitions and words actually solve and restore, legacy counts remain pinned',()=>{
 for(const difficulty of C.difficulties)for(let seed=0;seed<4;seed++){let p=C.create({lang:'en',category:'animal-definitions',difficulty,seed});assert.equal(p.version,'clue-content-v5');for(const s of p.slots)s.cells.forEach((c,i)=>p=C.enter(p,c,s.word[i]));assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v4'})));}
 for(const lang of ['en','tr']){assert.equal(C.catalog(lang,'mixed-v4').length,lang==='en'?1166:981);for(let seed=0;seed<4;seed++){let p=F.create({lang,version:'cw-v4',difficulty:'expert',seed});for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);}}
});
test('more visual alternatives without changing old clue records',()=>{
 for(const lang of ['en','tr']){const old=C.catalog(lang,'visual');const available=old.filter(e=>C.textAlternative(lang,e));assert.ok(available.length>(lang==='en'?33:27));assert.ok(available.every(e=>!C.textAlternative(lang,e).toLocaleUpperCase(lang).includes(e.answer)));}
});
