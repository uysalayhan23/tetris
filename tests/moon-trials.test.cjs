const {test}=require('node:test');
const assert=require('node:assert/strict');
const Engine=require('../app/src/main/assets/js/engine.js');
const Trials=require('../app/src/main/assets/js/moon-trials.js');

test('six daily Moon Temple trials are deterministic, distinct and checkpoint-compatible',()=>{
  assert.deepEqual(Trials.IDS,['frost-gate','aurora-garden','prism-bloom','moon-bridge','lantern-turn','lantern-bloom']);
  const days=['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05'];
  assert.equal(new Set(days.map(day=>Trials.forDay(day).id)).size,6);
  assert.equal(Trials.forDay(days[0]).id,Trials.forDay(days[0]).id);
  assert.throws(()=>Trials.forDay('not-a-day'),/date/i);
  assert.throws(()=>Trials.make('unknown'),/trial/i);
  for(const id of Trials.IDS){
    const fixture=Trials.make(id);
    assert.equal(fixture.initialBoard.length,20);
    assert.ok(fixture.initialBoard.every(row=>row.length===10));
    assert.ok(fixture.initialBoard.slice(0,id==='lantern-bloom'?15:id==='lantern-turn'?17:18).every(row=>row.every(cell=>cell===null)));
    assert.ok(Object.keys(fixture.objectives).length>=2,'each trial combines independent goals');
    const second=Trials.make(id);
    fixture.initialBoard[19][0]=null;
    assert.ok(second.initialBoard[19][0],'trial fixtures must never share mutable boards');
    const e=new Engine({seed:42,...second});e.start();
    assert.deepEqual(Object.keys(Engine.fromCheckpoint(e.exportCheckpoint()).objectives),Object.keys(second.objectives));
  }
});

function noviceTrial(id,seed,hesitation=270){
  const fixture=Trials.make(id),e=new Engine({seed,level:3,...fixture});
  e.start();let elapsedMs=0,gravitySteps=0,holdCount=0,mistakes=0;
  const pause=ms=>{const y=e.active?.y;e.tick(ms);elapsedMs+=ms;if(e.active?.y>y)gravitySteps++;};
  let turn=0;
  while(e.status==='playing'&&e.piecesPlaced<20){
    turn++;
    if(e.active.type!=='O'&&e.getState().canHold&&(e.held==='O'||!e.held)){
      if(e.hold()){holdCount++;pause(hesitation);}
    }
    const destination=e.active.type==='O'?3:0;
    if(turn%4===0){ // Novice's wrong-way tap, corrected if there is room.
      if(e.move(1)){mistakes++;pause(hesitation);}
    }
    let taps=0;
    while(e.status==='playing'&&e.active.x!==destination&&taps++<8){
      if(!e.move(Math.sign(destination-e.active.x)))break;
      pause(hesitation);
    }
    if(e.status!=='playing')break;
    pause(hesitation+100);e.hardDrop();
  }
  return {won:e.status==='won',status:e.status,elapsedMs,gravitySteps,holdCount,mistakes,pieces:e.piecesPlaced};
}

test('low-skill timed player finishes all four original puzzles including the safer moon bridge',()=>{
  const prior=Trials.IDS.slice(0,4);
  const trials=prior.flatMap(id=>[17,43,97,149,257].map(seed=>({id,seed,...noviceTrial(id,seed)})));
  const byId=prior.map(id=>({id,wins:trials.filter(t=>t.id===id&&t.won).length}));
  assert.deepEqual(byId.filter(o=>o.wins===0),[],`unreachable novice trials: ${JSON.stringify(byId)}`);
  assert.equal(trials.filter(t=>t.won).length,20,`novice should finish all four original trials: ${JSON.stringify(trials.filter(t=>!t.won))}`);
  assert.ok(trials.some(t=>t.gravitySteps>0),'gravity must actually advance');
  assert.ok(trials.some(t=>t.holdCount>0),'HOLD must be exercised');
  assert.ok(trials.some(t=>t.mistakes>0),'wrong-way taps must be exercised');
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('NOVICE_MOON_REPORT '+JSON.stringify({totalWins:trials.filter(t=>t.won).length,trials:trials.length,byId,
    holdActions:trials.reduce((n,t)=>n+t.holdCount,0),mistakes:trials.reduce((n,t)=>n+t.mistakes,0),gravitySteps:trials.reduce((n,t)=>n+t.gravitySteps,0)}));
});

test('negative: distant placements cannot auto-complete combined Moon Temple goals',()=>{
  for(const id of Trials.IDS){
    const e=new Engine({seed:23,level:3,...Trials.make(id)});e.start();
    // Clear the leftmost runway only; both independent goals must remain incomplete.
    for(let i=0;i<3&&e.status==='playing';i++){
      while(e.move(-1)){}
      e.tick(340);
      e.hardDrop();
    }
    assert.equal(e.status,'playing',`${id} must not award completion for off-target pieces`);
    assert.equal(e.objectiveCompleted(),false);
  }
});
test('moon-bridge trial requires two seals and a visible two-wide light bridge',()=>{
  const fixture=Trials.make('moon-bridge');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetUnlocks:1});
  assert.equal(fixture.initialBoard[19][2].prism,true,'the approach-side prism remains distinct from the bridge');
  assert.equal(fixture.initialBoard[19][8].locked,true);
  assert.equal(fixture.initialBoard[19][4],null);
  assert.equal(fixture.initialBoard[19][5],null);
  const e=new Engine({seed:45,...fixture});e.start();
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.status,'playing','bridge alone cannot light the prism');
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.equal(e.status,'won','second placement lights an uninterrupted ray');
});

test('lantern-turn bends moonlight around a corner without granting a direct shortcut',()=>{
  const fixture=Trials.make('lantern-turn');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetLanterns:1,targetUnlocks:1});
  assert.equal(fixture.initialBoard[19][2].prism,true);
  assert.equal(fixture.initialBoard[19][6].lantern,true);
  assert.equal(fixture.initialBoard[17][6].locked,true);
  const e=new Engine({seed:55,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.equal(e.prismsLit,1);
  assert.equal(e.lanternsLit,0,'empty span prevents a premature turn');
  assert.equal(e.locksOpened,0);
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.lanternsLit,1);
  assert.equal(e.board[17][6].locked,false,'ray should turn north from the lantern');
  assert.equal(e.board[19][8].locked,true,'lantern must not leak a straight eastward ray');
  assert.equal(e.status,'won');
});

test('new Moon Lantern junction withstands real novice hesitation and wrong-way taps',()=>{
  const trials=[17,43,97,149,257].map(seed=>({seed,...noviceTrial('lantern-turn',seed)}));
  const wins=trials.filter(v=>v.won).length;
  assert.ok(wins>=4,`a fair optional puzzle must survive at least four seeds: ${JSON.stringify(trials)}`);
  assert.ok(trials.some(v=>v.gravitySteps>0));
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('NOVICE_LANTERN_REPORT '+JSON.stringify({wins,attempts:trials.length,details:trials}));
});

test('Moon Lantern Garden completes four independent prism, lantern, bloom and lock seals',()=>{
  const fixture=Trials.make('lantern-bloom');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetLanterns:1,targetBlooms:2,targetUnlocks:1});
  assert.equal(fixture.initialBoard[17][6].seed,true);
  assert.equal(fixture.initialBoard[16][6].seed,true);
  assert.equal(fixture.initialBoard[15][6].locked,true);
  const e=new Engine({seed:185,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.lanternsLit,e.bloomsGrown,e.locksOpened],[1,0,0,0]);
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.lanternsLit,e.bloomsGrown,e.locksOpened],[1,1,2,1]);
  assert.equal(e.board[19][8].locked,true,'turning beam cannot pass the decoy lock');
  assert.equal(e.status,'won');
});

test('Moon Lantern Garden survives novice time pressure without campaign reward shortcuts',()=>{
  const trials=[17,43,97,149,257].map(seed=>({seed,...noviceTrial('lantern-bloom',seed,320)}));
  assert.ok(trials.filter(r=>r.won).length>=4,`new four-seal trial should be approachable: ${JSON.stringify(trials)}`);
  assert.ok(trials.some(r=>r.gravitySteps>0));
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('NOVICE_LANTERN_GARDEN_REPORT '+JSON.stringify(trials));
});
