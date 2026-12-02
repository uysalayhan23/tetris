const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/clue-crossword.js');
for(const lang of ['tr','en'])test(lang+' source-linked unique clues and deterministic connected puzzles',()=>{
 const pool=C.catalog(lang);assert.ok(pool.length>=60);assert.equal(new Set(pool.map(e=>e.answer)).size,pool.length);assert.ok(pool.every(e=>e.sourceId&&e.clue&&!e.clue.toLocaleUpperCase(lang).includes(e.answer)));
 for(const difficulty of C.difficulties)for(let seed=0;seed<8;seed++){
  let p=C.create({lang,difficulty,seed});assert.deepEqual(p,C.create({lang,difficulty,seed}));assert.equal(C.complete(p),false);
  const seen=new Set([0]);for(let k=0;k<p.slots.length;k++)for(const i of [...seen])p.slots.forEach((s,j)=>{if(s.cells.some(c=>p.slots[i].cells.includes(c)))seen.add(j)});assert.equal(seen.size,p.slots.length);
  for(const s of p.slots){assert.ok(pool.some(e=>e.answer===s.word&&e.clue===s.clue&&e.sourceId===s.sourceId));s.cells.forEach((c,i)=>{p=C.enter(p,c,s.word[i]);});assert.deepEqual(C.restore(JSON.stringify(p)),p);}
  assert.equal(C.complete(p),true);assert.equal(C.progress(p),p.slots.length);
 }
});
test('wrong letters never complete, shared cell edits propagate, hints are immutable and counted',()=>{
 let p=C.create({lang:'tr',seed:4});const a=p.slots[0],b=p.slots.find(s=>s.id!==a.id&&s.cells.some(c=>a.cells.includes(c))),cell=b.cells.find(c=>a.cells.includes(c));
 const right=a.word[a.cells.indexOf(cell)],wrong=right==='A'?'B':'A';p=C.enter(p,cell,wrong);assert.equal(C.complete(p),false);assert.equal(p.entries[cell],wrong);p=C.hint(p,cell);assert.equal(p.entries[cell],right);assert.equal(p.hints.length,1);assert.equal(C.hint(p,cell),p);assert.equal(C.enter(p,cell,wrong),p);assert.equal(C.enter(p,cell,''),p);assert.deepEqual(C.restore(JSON.stringify(p)),p);
 const empty=p.slots.flatMap(s=>s.cells).find(c=>c!==cell);assert.equal(C.enter(p,empty,'i').entries[empty],'İ');assert.equal(C.enter(p,empty,'ß'),p);assert.equal(C.enter(p,-1,'A'),p);
});
test('corrupt or forged saves fail closed; old fill-in puzzle is not a clue save',()=>{
 let p=C.create({lang:'en',seed:1});const c=p.slots[0].cells[0];p=C.hint(p,c);
 for(const bad of [{...p,version:'bad'},{...p,slots:[]},{...p,entries:{...p.entries,9999:'A'}},{...p,entries:{...p.entries,[c]:p.entries[c]==='A'?'B':'A'}},{...p,hints:[c,c]},{...p,hints:[''+c]},{...p,entries:[]}])assert.throws(()=>C.restore(JSON.stringify(bad)));
 assert.throws(()=>C.restore(JSON.stringify(require('../app/src/main/assets/js/crossword.js').create())));
});
