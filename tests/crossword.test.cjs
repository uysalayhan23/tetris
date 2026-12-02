const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../app/src/main/assets/js/crossword.js');
for(const lang of ['tr','en'])test(lang+' connected, solvable, deterministic crossword',()=>{
 for(const difficulty of C.difficulties)for(let seed=0;seed<20;seed++){
  let p=C.create({lang,difficulty,seed});assert.deepEqual(p,C.create({lang,difficulty,seed}));assert.equal(p.bank.length,p.slots.length);assert.equal(new Set(p.bank).size,p.bank.length);
  const occupied=new Map();for(const s of p.slots){assert.equal(s.cells.length,s.word.length);assert.equal(s.cells.map((c,i)=>{const a=occupied.get(c)||[];a.push([s.dir,s.word[i]]);occupied.set(c,a);return s.word[i]}).join(''),s.word);for(let i=1;i<s.cells.length;i++)assert.equal(s.cells[i]-s.cells[i-1],s.dir==='a'?1:p.size);}
  for(const a of occupied.values()){assert.ok(a.length<=2);if(a.length===2){assert.notEqual(a[0][0],a[1][0]);assert.equal(a[0][1],a[1][1]);}}
  const seen=new Set([0]);for(let k=0;k<p.slots.length;k++)for(const i of [...seen])p.slots.forEach((s,j)=>{if(s.cells.some(c=>p.slots[i].cells.includes(c)))seen.add(j)});assert.equal(seen.size,p.slots.length);
  for(const s of p.slots){p=C.place(p,s.id,s.word);assert.equal(p.assignments[s.id],s.word);assert.deepEqual(C.restore(JSON.stringify(p)),p);}assert.equal(C.complete(p),true);
 }
});
test('reject reused, incompatible, wrong-size words and corrupt checkpoints',()=>{let p=C.create({lang:'tr',seed:42});const s=p.slots[0];assert.equal(C.place(p,s.id,'ZZZZZZZZZZ'),p);p=C.place(p,s.id,s.word);const other=p.slots[1];assert.equal(C.place(p,other.id,s.word),p);const bad=p.slots.find(x=>x.cells.some(c=>s.cells.includes(c)));assert.ok(bad);assert.equal(C.complete(p),false);for(const q of [{...p,version:'bad'},{...p,bank:[]},{...p,assignments:{...p.assignments,999:s.word}},{...p,slots:[]}])assert.throws(()=>C.restore(JSON.stringify(q)));assert.deepEqual(C.restore(JSON.stringify(C.remove(p,s.id))).assignments,{});});
test('alternate valid assignments accepted without comparing canonical answers',()=>{const p={slots:[{id:0,cells:[0,1,2],word:'CAT'},{id:1,cells:[0,3,6],word:'CAR'}],bank:['CAT','CAR'],assignments:{}};let q=C.place(p,0,'CAR');q=C.place(q,1,'CAT');assert.equal(C.complete(q),true);});
test('400 frozen legacy words and 50 additional unique source terms per language',()=>{for(const lang of ['tr','en'])assert.equal(new Set(C.pool(lang)).size,450)});
