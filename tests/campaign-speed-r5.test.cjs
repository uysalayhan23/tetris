const test=require('node:test');
const assert=require('node:assert/strict');
const Engine=require('../app/src/main/assets/js/engine.js');
const {LEVELS,createLevelSetup}=require('../app/src/main/assets/js/progression.js');
const blank=()=>Array.from({length:20},()=>Array(10).fill(null));
const expected=id=>900-Math.round(250*(id-1)/99);
for(const l of LEVELS)test(`R5 stage ${l.id}: gentle real gravity threshold`,()=>{
  assert.equal(l.campaignDropMs,expected(l.id));
  if(l.id>1){const step=LEVELS[l.id-2].campaignDropMs-l.campaignDropMs;assert.ok(step>=2&&step<=3);}
  const e=new Engine({seed:7,level:l.gravityLevel,...createLevelSetup(l)});e.start();e.board=blank();
  const y=e.active.y;e.tick(expected(l.id)-1);assert.equal(e.active.y,y);e.tick(1);assert.equal(e.active.y,y+1);
  e.lines=20;e.level=l.gravityLevel+2;e._spawn('O');const z=e.active.y;e.tick(expected(l.id)-1);assert.equal(e.active.y,z);e.tick(1);assert.equal(e.active.y,z+1);
});
test('legacy checkpoint restores stage speed without changing version, score or checkpoint format',()=>{
  const l=LEVELS[79],e=new Engine({seed:7,level:l.gravityLevel,objectives:createLevelSetup(l).objectives});e.start();e.tick(100);
  const cp=e.exportCheckpoint();const r=Engine.fromCheckpoint(cp,{campaignDropMs:l.campaignDropMs});assert.deepEqual(r.exportCheckpoint(),cp);const y=r.active.y;r.tick(expected(l.id)-101);assert.equal(r.active.y,y);r.tick(1);assert.equal(r.active.y,y+1);
});
test('non-campaign gravity unchanged and malformed overrides rejected',()=>{
  const e=new Engine({seed:7,level:3});e.start();const y=e.active.y;const ms=900*.81**2;e.tick(ms-.1);assert.equal(e.active.y,y);e.tick(.2);assert.equal(e.active.y,y+1);
  for(const bad of [0,649,901,NaN,Infinity,'650',650.5])assert.throws(()=>new Engine({campaignDropMs:bad}),RangeError);
});
