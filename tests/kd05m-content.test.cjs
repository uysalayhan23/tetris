const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js'),F=require('../app/src/main/assets/js/crossword.js');
for(const lang of ['tr','en'])test(lang+' complete visual text coverage',()=>{
 const v=C.catalog(lang,'visual');assert.equal(v.length,lang==='tr'?189:195);assert.equal(v.filter(e=>C.textAlternative(lang,e)).length,v.length);
 for(const e of v){const a=C.textAlternative(lang,e);assert.ok(!a.toLocaleUpperCase(lang).includes(e.answer));assert.equal(C.textAlternative(lang,{...e,answer:'INVALID'}),null);}
});
for(const lang of ['tr','en'])test(lang+' knowledge and nature pack',()=>{
 const list=C.catalog(lang,'knowledge-nature-definitions');assert.ok(list.length>=(lang==='tr'?100:30));assert.equal(new Set(list.map(x=>x.answer)).size,list.length);
 for(const e of list){assert.match(e.sourceId,/^(kenet|oewn):/);assert.ok(!e.clue.toLocaleUpperCase(lang).includes(e.answer));}
 assert.ok(C.catalog(lang,'mixed-v12').length>C.catalog(lang,'mixed-v11').length);assert.ok(F.kd05mPool(lang).length>F.kd05lPool(lang).length);
 for(const difficulty of C.difficulties)for(let seed=0;seed<4;seed++){let p=C.create({lang,category:'knowledge-nature-definitions',difficulty,seed});assert.equal(p.version,'clue-content-v12');assert.equal(p.slots.length,[5,7,9,11][C.difficulties.indexOf(difficulty)]);for(const s of p.slots)s.cells.forEach((c,i)=>p=C.enter(p,c,s.word[i]));assert.ok(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);assert.throws(()=>C.restore(JSON.stringify({...p,version:'clue-content-v11'})));}
 for(let seed=0;seed<4;seed++){let p=F.create({lang,version:'cw-v11',difficulty:'expert',seed});for(const s of p.slots)p=F.place(p,s.id,s.word);assert.ok(F.complete(p));assert.deepEqual(F.restore(JSON.stringify(p)),p);}
});
test('KD-05M frozen pre-M snapshots',()=>{
 const crypto=require('node:crypto'),fixture=require('./kd05m-old-snapshots.json');
 const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');let total=0;
 for(const [type,lang,key,count,hash] of fixture.groups){const M=type==='clue'?C:F,hashes=[];for(const difficulty of fixture.difficulties)for(const seed of fixture.seeds){const opt={lang,difficulty,seed,[type==='clue'?'category':'version']:key};let p=M.create(opt);p=type==='clue'?M.hint(p,p.slots[0].cells[0]):M.place(p,p.slots[0].id,p.slots[0].word);p=M.restore(JSON.stringify(p));hashes.push(digest(p));}assert.equal(hashes.length,count);assert.equal(digest(hashes),hash);total+=count;}assert.equal(total,fixture.caseCount);assert.ok(total>1168);
});

for(const lang of ['tr','en'])test(lang+' mixed-v12 is append-only and unique',()=>{
 const old=C.catalog(lang,'mixed-v11'),next=C.catalog(lang,'mixed-v12'),key=x=>x.clue.normalize('NFC').toLocaleUpperCase(lang);
 assert.deepEqual(next.slice(0,old.length),old);assert.equal(new Set(next.map(e=>e.answer)).size,next.length);
 const oldClues=new Set(old.map(key));for(const e of next.slice(old.length))assert.ok(!oldClues.has(key(e)));
 const data=require('../app/src/main/assets/js/clue-data-kd05m.js');assert.ok(Object.isFrozen(data.definitions));assert.ok(data.definitions.every(Object.isFrozen));
 const pool=F.kd05mPool(lang),previous=F.kd05lPool(lang);assert.deepEqual(pool.slice(0,previous.length),previous);assert.equal(new Set(pool).size,pool.length);
});
