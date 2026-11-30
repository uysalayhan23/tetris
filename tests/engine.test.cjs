const test = require('node:test');
const assert = require('node:assert/strict');
const Engine = require('../app/src/main/assets/js/engine.js');

const blank = () => Array.from({length:20}, () => Array(10).fill(null));
const prepareClear = (engine, special = null) => {
  engine.board = blank();
  for(let x=0;x<10;x++) if(x !== 4 && x !== 5) engine.board[19][x] = 'J';
  if (special) engine.board[19][0] = special;
  engine._spawn('O'); engine.active.x = 3;
};

test('deterministic independent seven-piece bags', () => {
  const sequences = [11,11].map(seed => {
    const e = new Engine({seed}); e.start(); const values=[];
    for(let i=0;i<14;i++) { values.push(e.active.type); e._next(); }
    return values;
  });
  assert.deepEqual(sequences[0],sequences[1]);
  assert.equal(new Set(sequences[0].slice(0,7)).size,7);
  assert.equal(new Set(sequences[0].slice(7,14)).size,7);
});

test('rotation has four unique cells and valid wall kicks', () => {
  const e = new Engine({seed:2}); e.start(); e._spawn('T');
  for(let i=0;i<20;i++) e.move(-1);
  assert.equal(e.rotate(1),true);
  assert.equal(e._fits(e.active),true);
  for(const type of ['I','J','L','O','S','T','Z']) for(let r=0;r<4;r++)
    assert.equal(new Set(Engine.cells(type,r).map(v=>v.join(','))).size,4);
});

test('hold once per locked piece; hard drop and ghost projection', () => {
  const e = new Engine({seed:3}); e.start(); const initial=e.active.type;
  assert.equal(e.ghostY()>=e.active.y,true);
  assert.equal(e.hold(),true); assert.equal(e.held,initial);
  assert.equal(e.hold(),false);
  const dropped=e.hardDrop(); assert.ok(dropped>0);
  assert.equal(e.piecesPlaced,1); assert.equal(e.hold(),true);
});

test('line clear completes objective and maintains score', () => {
  const e = new Engine({seed:4,objectives:{targetLines:1}}); e.start();
  prepareClear(e); e.hardDrop();
  assert.equal(e.lines,1); assert.equal(e.status,'won'); assert.ok(e.score>=100);
});

test('consecutive clears yield targetCombo, nonclears break current chain', () => {
  const e = new Engine({seed:5,objectives:{targetCombo:1}}); e.start();
  prepareClear(e); e.hardDrop(); assert.equal(e.combo,0); assert.equal(e.status,'playing');
  prepareClear(e); e.hardDrop(); assert.equal(e.maxCombo,1); assert.equal(e.status,'won');
});

test('ice with durability two survives first row hit and disappears on second hit', () => {
  const e = new Engine({seed:6,objectives:{targetLines:1}}); e.start();
  prepareClear(e,{type:'I',ice:2}); e.hardDrop();
  assert.equal(e.lines,0,'ice must prevent first clear');
  assert.equal(e.board[19][0].ice,1);
  assert.equal(e.status,'playing');
  // Force a second placement/line hit without relying on gravity randomness.
  e.board[18] = Array(10).fill(null);
  e._spawn('O'); e.active.x=3; e.hardDrop();
  assert.equal(e.lines,1);
  assert.equal(e.status,'won');
});

test('non-full row never chips ice, and invalid durability is not ignored', () => {
  const e = new Engine({seed:7}); e.start();
  e.board[19][0] = {type:'Z',ice:2};
  e._spawn('O'); e.active.x=3; e.hardDrop();
  assert.equal(e.board[19][0].ice,2);
});

test('locked cell unlocks only when a new placed block touches cardinally adjacent', () => {
  const e = new Engine({seed:8}); e.start();
  e.board = blank(); e.board[19][3]={type:'J',locked:true};
  e._spawn('O'); e.active.x=3; e.hardDrop();
  assert.equal(e.board[19][3].locked,false);
  assert.equal(e.board[19][3].type,'J');
});

test('distant placed blocks cannot unlock a locked cell', () => {
  const e = new Engine({seed:9}); e.start();
  e.board = blank(); e.board[19][0]={type:'J',locked:true};
  e._spawn('O'); e.active.x=5; e.hardDrop();
  assert.equal(e.board[19][0].locked,true);
});

test('crystals are counted only when containing row actually clears', () => {
  const e = new Engine({seed:10,objectives:{targetCrystals:1}}); e.start();
  prepareClear(e,{type:'I',crystal:true}); e.hardDrop();
  assert.equal(e.crystals,1); assert.equal(e.status,'won');
  const other=new Engine({seed:11}); other.start();
  other.board[19][0]={type:'I',crystal:true};
  other._spawn('O'); other.active.x=3; other.hardDrop();
  assert.equal(other.crystals,0);
});

test('pause blocks time updates and state snapshots cannot mutate board', () => {
  const e = new Engine({seed:12}); e.start(); const y=e.active.y;
  e.pause(); e.tick(1000); assert.equal(e.active.y,y);
  e.start();e.tick(1000);assert.ok(e.active.y>y);
  const state=e.getState();state.board[0][0]='Z';
  assert.equal(e.board[0][0],null);
});

test('initial board is cloned, size-validated, and stage markers are represented', () => {
  const board=blank();board[19][0]={type:'I',ice:2,crystal:true};
  board[18][1]={type:'T',locked:true};
  const e=new Engine({seed:13,initialBoard:board,crystals:[{x:4,y:17}]});
  assert.equal(e.board[19][0].ice,2);
  assert.equal(e.board[17][4].crystal,true);
  board[19][0].ice=0;
  assert.equal(e.board[19][0].ice,2);
  assert.throws(()=>new Engine({initialBoard:[[]]}),/20x10/);
});

test('checkpoint restores exact in-progress board, hold, queue and future RNG', () => {
  const original = new Engine({seed: 3981, level: 4, objectives: {targetLines: 16}});
  original.start(); original.hold(); original.hardDrop(); original.move(-1); original.rotate(1); original.tick(320);
  const checkpoint = original.exportCheckpoint();
  const restored = Engine.fromCheckpoint(JSON.parse(JSON.stringify(checkpoint)));
  assert.deepEqual(restored.getState(), original.getState());
  for(let i=0; i<8 && original.status==='playing' && restored.status==='playing'; i++) {
    original.hardDrop(); restored.hardDrop();
    assert.deepEqual(restored.getState(), original.getState());
  }
});

test('corrupt checkpoint is rejected without mutating a running game', () => {
  const e = new Engine({seed: 44}); e.start(); e.hardDrop();
  const before = e.getState();
  const corrupt = e.exportCheckpoint();
  corrupt.board[19][3] = {type:'Q', ice:-100};
  assert.throws(() => e.restoreCheckpoint(corrupt), /checkpoint/i);
  assert.deepEqual(e.getState(), before);
  assert.throws(() => Engine.fromCheckpoint({...e.exportCheckpoint(), version: 999}), /checkpoint/i);
});

test('paused checkpoint stays paused until explicitly resumed', () => {
  const e = new Engine({seed: 49}); e.start(); e.pause();
  const copy = Engine.fromCheckpoint(e.exportCheckpoint());
  const y = copy.active.y; copy.tick(999);
  assert.equal(copy.active.y, y);
  copy.start();copy.tick(999);
  assert.ok(copy.active.y > y);
});

test('ice and locked objectives are based on actual cleared ice and unlocked locks', () => {
  const ice=new Engine({seed:14,objectives:{targetIce:1}});ice.start();
  prepareClear(ice,{type:'I',ice:2});ice.hardDrop();
  assert.equal(ice.iceCleared,0);assert.equal(ice.status,'playing');
  ice._spawn('O');ice.active.x=3;ice.hardDrop();
  assert.equal(ice.iceCleared,1);assert.equal(ice.getState().iceBroken,1);
  assert.equal(ice.status,'won');
  const locks=new Engine({seed:15,objectives:{targetUnlocks:1}});locks.start();
  locks.board[19][3]={type:'J',locked:true};locks._spawn('O');locks.active.x=3;locks.hardDrop();
  assert.equal(locks.locksOpened,1);assert.equal(locks.status,'won');
});
test('light sprouts bloom only when a newly placed block touches a dormant seed',()=>{
  const e=new Engine({seed:37,objectives:{targetBlooms:1}});e.start();
  e.board=blank();e.board[19][3]={type:'S',seed:true};
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.bloomsGrown,1);assert.equal(e.board[19][3].seed,false);
  assert.equal(e.board[19][3].bloom,true);assert.equal(e.status,'won');
});
test('distant seeds cannot bloom and restored checkpoints retain sprout progress',()=>{
  const e=new Engine({seed:38,objectives:{targetBlooms:2}});e.start();
  e.board=blank();e.board[19][0]={type:'S',seed:true};e.board[19][3]={type:'S',seed:true};
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.bloomsGrown,1);assert.equal(e.board[19][0].seed,true);
  const restored=Engine.fromCheckpoint(e.exportCheckpoint());
  assert.equal(restored.bloomsGrown,1);assert.equal(restored.objectiveCompleted(),false);
  const legacy=e.exportCheckpoint();delete legacy.bloomsGrown;
  assert.equal(Engine.fromCheckpoint(legacy).bloomsGrown,0);
});
test('luminous seed chains propagate only through cardinally connected dormant seeds',()=>{
  const e=new Engine({seed:71,objectives:{targetBlooms:4}});e.start();
  e.board=blank();
  for(const x of [2,3,6,7])e.board[19][x]={type:'S',seed:true};
  e.board[18][2]={type:'S',seed:true}; // Diagonal to [19,3], but cardinal to [19,2].
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.bloomsGrown,5);
  assert.equal(e.board[18][2].bloom,true);
  assert.equal(e.status,'won');
  const other=new Engine({seed:73,objectives:{targetBlooms:3}});other.start();
  other.board=blank();
  other.board[19][3]={type:'S',seed:true};other.board[18][2]={type:'S',seed:true};
  other.board[19][0]={type:'S',seed:true};
  other._spawn('O');other.active.x=3;other.hardDrop();
  assert.equal(other.bloomsGrown,1,'diagonals and disconnected sprouts must not chain');
  assert.equal(other.board[18][2].seed,true);
  assert.equal(other.board[19][0].seed,true);
});
test('light echo grants 75 bonus points per propagated sprout, not for direct awakening',()=>{
  const chain=new Engine({seed:91,objectives:{targetBlooms:6}});chain.start();
  chain.board=blank();
  for(const x of [2,3,6,7])chain.board[19][x]={type:'S',seed:true};
  chain.board[18][2]={type:'S',seed:true};
  chain._spawn('O');chain.active.x=3;
  const distance=chain.hardDrop();
  assert.equal(chain.bloomsGrown,5);
  assert.equal(chain.score,distance*2+3*75,'only the three propagated sprouts earn an echo bonus');
  assert.equal(Engine.fromCheckpoint(chain.exportCheckpoint()).score,chain.score,'bonus score survives resume');
  const single=new Engine({seed:92,objectives:{targetBlooms:3}});single.start();
  single.board=blank();single.board[19][3]={type:'S',seed:true};
  single._spawn('O');single.active.x=3;
  const singleDistance=single.hardDrop();
  assert.equal(single.score,singleDistance*2,'single directly awakened seed earns no echo bonus');
});
test('Moon Prism beams require a continuous bridge and keep shining after early activation',()=>{
  const board=blank();
  for(const x of [0,1,2,3,6,7,8,9])board[19][x]={type:x<4?'J':'L'};
  board[19][0]={type:'I',prism:true};board[19][8]={type:'T',locked:true};
  const e=new Engine({seed:151,initialBoard:board,objectives:{targetPrisms:1,targetUnlocks:1}});e.start();
  e._spawn('O');e.active.x=-1;e.hardDrop();
  assert.equal(e.prismsLit,1,'prism must awaken from an adjacent placement');
  assert.equal(e.locksOpened,0,'empty column gap must block the beam');
  assert.equal(e.board[19][8].locked,true);
  assert.equal(e.status,'playing');
  const restored=Engine.fromCheckpoint(e.exportCheckpoint());
  assert.equal(restored.prismsLit,1);
  assert.equal(restored.board[19][0].lit,true);
  restored._spawn('O');restored.active.x=3;restored.hardDrop();
  assert.equal(restored.locksOpened,1,'bridge completion reroutes light from a pre-lit prism');
  assert.equal(restored.status,'won','two independent seals must both open');
});
test('Moon Prism never bridges air, ice or diagonal space; malformed markers cannot load',()=>{
  const e=new Engine({seed:152,objectives:{targetPrisms:1,targetUnlocks:1}});e.start();
  e.board=blank();e.board[19][0]={type:'I',prism:true};e.board[19][1]={type:'I',ice:2};e.board[19][2]={type:'T',locked:true};
  e._spawn('O');e.active.x=-1;e.hardDrop();
  assert.equal(e.prismsLit,1);assert.equal(e.locksOpened,0,'ice blocks the ray');
  const diagonal=new Engine({seed:153,objectives:{targetPrisms:1}});diagonal.start();
  diagonal.board=blank();diagonal.board[19][0]={type:'I',prism:true};
  diagonal._spawn('O');diagonal.active.x=1;diagonal.hardDrop();
  assert.equal(diagonal.prismsLit,0,'a distant placement cannot activate a prism');
  const bad=e.exportCheckpoint();bad.board[19][0]={type:'I',lit:true};
  assert.throws(()=>Engine.fromCheckpoint(bad),/checkpoint/i);
  const legacy=diagonal.exportCheckpoint();delete legacy.prismsLit;
  assert.equal(Engine.fromCheckpoint(legacy).prismsLit,0,'old v1 checkpoint remains readable');
});
test('Moon Prism beam awakens reachable sprouts but never jumps an empty tile',()=>{
  const e=new Engine({seed:154,objectives:{targetPrisms:1,targetBlooms:2}});e.start();
  e.board=blank();e.board[19][0]={type:'I',prism:true};e.board[19][1]={type:'J'};
  e.board[19][2]={type:'S',seed:true};e.board[19][3]={type:'S',seed:true};
  e.board[19][5]={type:'S',seed:true};
  e._spawn('O');e.active.x=-1;e.hardDrop();
  assert.equal(e.prismsLit,1);assert.equal(e.bloomsGrown,2);
  assert.equal(e.board[19][5].seed,true,'air gap at x4 blocks propagation');
  assert.equal(e.status,'won');
  e.reset();assert.equal(e.prismsLit,0,'restarts clear the new counter');
});

test('Moon Lantern lights only from a live beam, turns it by 90 degrees and resumes faithfully',()=>{
  const board=blank();
  board[19][0]={type:'I',prism:true};
  for(const x of [1,2,3])board[19][x]={type:'J'};
  board[19][4]={type:'T',lantern:true};
  board[18][4]={type:'J'};board[17][4]={type:'T',locked:true};
  board[19][5]={type:'T',locked:true};
  const e=new Engine({seed:179,initialBoard:board,objectives:{targetPrisms:1,targetLanterns:1,targetUnlocks:1,targetPieces:3}});e.start();
  assert.equal(e.getLightSegments().length,0,'unlit prism cannot produce rays');
  e._spawn('O');e.active.x=-1;e.hardDrop();
  assert.equal(e.prismsLit,1);assert.equal(e.lanternsLit,1);
  assert.equal(e.board[19][4].glowing,true);
  assert.equal(e.board[17][4].locked,false,'ray must turn north');
  assert.equal(e.board[19][5].locked,true,'ray must not continue east past the lantern');
  assert.equal(e.status,'playing','checkpoint probe keeps the puzzle in progress');
  assert.deepEqual(e.getLightSegments().some(s=>s.fromX===4&&s.fromY===18&&s.toX===4&&s.toY===17),true);
  const restored=Engine.fromCheckpoint(e.exportCheckpoint());
  assert.equal(restored.lanternsLit,1);
  assert.equal(restored.board[19][4].glowing,true);
  assert.equal(restored.getLightSegments().length,e.getLightSegments().length);
});

test('Moon Lantern rejects air, ice, diagonal illumination and corrupt or forged checkpoint markers',()=>{
  const board=blank();board[19][0]={type:'I',prism:true};board[19][2]={type:'T',lantern:true};
  board[18][2]={type:'J'};board[17][2]={type:'T',locked:true};
  const e=new Engine({seed:180,initialBoard:board,objectives:{targetLanterns:1}});e.start();
  e._spawn('O');e.active.x=-1;e.hardDrop();
  assert.equal(e.prismsLit,1);assert.equal(e.lanternsLit,0,'air gap must block illumination');
  assert.equal(e.board[19][2].glowing,undefined);
  assert.equal(e.status,'playing');
  e.board[19][1]={type:'J',ice:2};e._spawn('O');e.active.x=-1;e.hardDrop();
  assert.equal(e.lanternsLit,0,'ice must still interrupt the beam');
  const checkpoint=e.exportCheckpoint();
  const invalid=structuredClone(checkpoint);invalid.board[19][2]={type:'T',glowing:true};
  assert.throws(()=>Engine.fromCheckpoint(invalid),/checkpoint/i);
  const badCount=structuredClone(checkpoint);badCount.lanternsLit=-1;
  assert.throws(()=>Engine.fromCheckpoint(badCount),/checkpoint/i);
  const legacy=structuredClone(checkpoint);delete legacy.lanternsLit;
  assert.equal(Engine.fromCheckpoint(legacy).lanternsLit,0,'older version-one saves stay compatible');
  const touched=new Engine({seed:181,objectives:{targetLanterns:1}});touched.start();
  touched.board=blank();touched.board[19][5]={type:'T',lantern:true};
  touched._spawn('O');touched.active.x=3;touched.hardDrop();
  assert.equal(touched.lanternsLit,0,'placing a piece next to a lantern cannot charge it without moonlight');
  assert.equal(touched.status,'playing');
});
