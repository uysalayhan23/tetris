const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
for(const lang of ['tr','en'])test(lang+' science and mixed catalogs, playable versioned rounds',()=>{
 const original=C.catalog(lang);const science=C.catalog(lang,'science'),mixed=C.catalog(lang,'mixed');
 assert.ok(science.length>=45);assert.ok(mixed.length>original.length);assert.equal(new Set(mixed.map(e=>e.answer)).size,mixed.length);
 for(const category of ['science','mixed'])for(const difficulty of C.difficulties)for(let seed=0;seed<8;seed++){
  let p=C.create({lang,category,difficulty,seed});assert.equal(p.category,category);assert.equal(p.version,'clue-content-v1');assert.deepEqual(p,C.create({lang,category,difficulty,seed}));
  const entries=C.catalog(lang,category);for(const s of p.slots){assert.ok(entries.some(e=>e.answer===s.word&&e.clue===s.clue&&e.sourceId===s.sourceId));s.cells.forEach((c,i)=>p=C.enter(p,c,s.word[i]));}assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);
  assert.throws(()=>C.restore(JSON.stringify({...p,category:category==='science'?'mixed':'science'})));assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-geo-v1'})));
 }
});
test('old geography byte shape and unsupported categories',()=>{for(const lang of ['tr','en']){const p=C.create({lang,seed:42});assert.equal(p.version,'clue-geo-v1');assert.equal(p.category,undefined);assert.deepEqual(C.restore(JSON.stringify(p)),p);}assert.throws(()=>C.create({category:'unknown'}));});
test('expanded fill-in pool preserves old catalog and checkpoint; new puzzles playable',()=>{for(const lang of ['tr','en']){assert.equal(F.pool(lang).length,450);assert.equal(F.expandedPool(lang).length,510);const old=F.create({lang,seed:9});assert.equal(old.version,'cw-v1');assert.deepEqual(F.restore(JSON.stringify(old)),old);for(let seed=0;seed<8;seed++){let p=F.create({lang,version:'cw-v2',difficulty:'expert',seed});assert.equal(p.version,'cw-v2');for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);}}assert.throws(()=>F.create({version:'unknown'}));});
