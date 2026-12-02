const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
for(const lang of ['tr','en'])test(lang+' new source catalogs are unique, large and playable',()=>{
 const legacy=C.catalog(lang,'mixed');const all=C.catalog(lang,'mixed-v2');assert.ok(all.length>=legacy.length+200);assert.equal(new Set(all.map(x=>x.answer)).size,all.length);
 for(const category of ['languages','world','technology','mixed-v2']){
  assert.ok(C.catalog(lang,category).length>=40);
  for(const difficulty of C.difficulties)for(let seed=0;seed<4;seed++){
   let p=C.create({lang,category,difficulty,seed});assert.equal(p.version,'clue-content-v2');assert.equal(p.category,category);assert.deepEqual(p,C.create({lang,category,difficulty,seed}));
   const list=C.catalog(lang,category);for(const s of p.slots){assert.ok(list.some(e=>e.answer===s.word&&e.clue===s.clue&&e.sourceId===s.sourceId));s.cells.forEach((c,i)=>{p=C.enter(p,c,s.word[i])});}assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v1'})));
  }
 }
});
test('new word pool is versioned and legacy crosswords remain loadable',()=>{for(const lang of ['tr','en']){assert.equal(F.expandedPool(lang).length,510);assert.ok(F.latestPool(lang).length>=560);for(const version of ['cw-v1','cw-v2','cw-v3'])for(let seed=0;seed<4;seed++){let p=F.create({lang,version,difficulty:'expert',seed});assert.equal(p.version,version);for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);}}});
test('old clue versions and unknown categories retain strict acceptance',()=>{for(const lang of ['tr','en'])for(const category of ['geo','science','mixed']){let p=C.create({lang,category,seed:42});assert.equal(p.version,category==='geo'?'clue-geo-v1':'clue-content-v1');assert.deepEqual(C.restore(JSON.stringify(p)),p);}assert.throws(()=>C.create({category:'unknown'}));});
