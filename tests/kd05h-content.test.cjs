const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
for(const lang of ['tr','en'])test(lang+' KD-05H history and lexical packs solve and restore',()=>{
 for(const category of ['general-history','object-definitions','mixed-v7']){
  const list=C.catalog(lang,category);assert.ok(list.length>=20);assert.equal(new Set(list.map(x=>x.answer)).size,list.length);
  for(const e of list){assert.ok(e.sourceId);if(category!=='mixed-v7')assert.ok(!e.clue.toLocaleUpperCase(lang).includes(e.answer));}
  for(const difficulty of C.difficulties)for(let seed=0;seed<8;seed++){
   let p=C.create({lang,category,difficulty,seed});assert.equal(p.version,'clue-content-v7');assert.equal(p.slots.length,[5,7,9,11][C.difficulties.indexOf(difficulty)]);
   for(const s of p.slots)s.cells.forEach((c,i)=>p=C.enter(p,c,s.word[i]));assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);
   assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v6'})));
  }
 }
});
test('KD-05H new lexical pool is versioned and excludes history proper names',()=>{for(const lang of ['tr','en']){assert.ok(F.kd05hPool(lang).length>F.kd05gPool(lang).length);assert.equal(F.kd05gPool(lang).length,lang==='tr'?707:714);for(let seed=0;seed<8;seed++){let p=F.create({lang,version:'cw-v6',difficulty:'expert',seed});for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);}}});
test('KD-05H old mixed and invalid cross-version saves',()=>{for(const lang of ['tr','en']){assert.equal(C.catalog(lang,'mixed-v6').length,lang==='tr'?1055:1265);assert.ok(C.catalog(lang,'mixed-v7').length>C.catalog(lang,'mixed-v6').length);assert.throws(()=>C.restore(JSON.stringify({...C.create({lang,category:'mixed-v6'}),version:'clue-content-v7'})));}});
test('KD-05H independently frozen old records remain byte identical',()=>{
 const crypto=require('node:crypto'),fixture=require('./kd05h-old-snapshots.json');assert.equal(fixture.caseCount,752);assert.equal(fixture.groups.length,47);
 const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');let total=0;
 for(const [type,lang,key,count,hash] of fixture.groups){const M=type==='clue'?C:F,hashes=[];for(const difficulty of fixture.difficulties)for(const seed of fixture.seeds){const opt={lang,difficulty,seed,[type==='clue'?'category':'version']:key};let p=M.create(opt);p=type==='clue'?M.hint(p,p.slots[0].cells[0]):M.place(p,p.slots[0].id,p.slots[0].word);p=M.restore(JSON.stringify(p));hashes.push(digest(p));}assert.equal(hashes.length,count);assert.equal(digest(hashes),hash,JSON.stringify([type,lang,key]));total+=count;}assert.equal(total,fixture.caseCount);
});
test('KD-05H source records are all eligible and lexical pool has no history-only additions',()=>{
 const H=require('../app/src/main/assets/js/clue-data-kd05h.js');assert.equal(H.history.length,32);assert.equal(H.definitions.length,67);
 for(const lang of ['tr','en']){const rows=H.definitions.filter(r=>r[0]===lang);assert.equal(C.catalog(lang,'general-history').length,32);assert.equal(C.catalog(lang,'object-definitions').length,rows.length);assert.deepEqual(F.kd05hPool(lang),[...new Set([...F.kd05gPool(lang),...rows.map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])]);assert.equal(new Set(rows.map(r=>r[1])).size,rows.length);for(const e of C.catalog(lang,'general-history'))assert.match(e.sourceId,/^history-kd05h:(os1-(3|4|6|10)|cfr|nasa|nara):h\d{2}$/);}
});
