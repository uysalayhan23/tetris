const test=require('node:test');const assert=require('node:assert/strict');
const W=require('../app/src/main/assets/js/word-search.js');
for(const lang of ['tr','en'])test(lang+' deterministic solvable boards in all categories and difficulties',()=>{
 const directions=new Set();
 for(const category of W.categories)for(const difficulty of W.difficulties)for(let seed=0;seed<12;seed++){
  const a=W.create({lang,category,difficulty,seed});assert.deepEqual(a,W.create({lang,category,difficulty,seed}));assert.equal(new Set(a.targets.map(x=>x.word)).size,a.targets.length);
  for(const t of a.targets){assert.equal(W.path(a,t.start,t.end).map(i=>a.grid[i]).join(''),t.word);directions.add(W.direction(a,t.start,t.end));}
  let b=a;for(const t of a.targets){b=W.select(b,t.end,t.start);assert.ok(b.found.includes(t.word));assert.deepEqual(W.restore(JSON.stringify(b)),b);}
  assert.equal(b.found.length,b.targets.length);
 }
 assert.equal(directions.size,8);
});
test('invalid path and duplicate selection cannot change progress',()=>{let p=W.create({lang:'tr',category:'all',difficulty:'easy',seed:12});const t=p.targets[0];assert.equal(W.select(p,-1,0),p);assert.equal(W.select(p,0,p.size+2),p);p=W.select(p,t.start,t.end);assert.equal(W.select(p,t.start,t.end),p);});
test('corrupt, unknown and duplicate saved data rejected',()=>{const p=W.create({lang:'en',category:'all',difficulty:'easy',seed:7});for(const bad of [{...p,version:'unknown'},{...p,grid:['X']},{...p,targets:p.targets.slice(1)},{...p,found:['NOPE']},{...p,found:[p.targets[0].word,p.targets[0].word]},{...p,seed:-1}])assert.throws(()=>W.restore(JSON.stringify(bad)));assert.throws(()=>W.restore('{'));});
test('source extension has unique real words, not old catalog duplicates',()=>{for(const lang of ['en','tr']){const pool=W.pool(lang,'all');assert.equal(new Set(pool).size,pool.length);assert.ok(pool.length>350);}});
