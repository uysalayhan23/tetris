const {test}=require('node:test');
const assert=require('node:assert/strict');
const Engine=require('../app/src/main/assets/js/engine.js');
const Trials=require('../app/src/main/assets/js/moon-trials.js');

test('eleven daily Moon Temple trials are deterministic, distinct and checkpoint-compatible',()=>{
  assert.deepEqual(Trials.IDS,['frost-gate','aurora-garden','prism-bloom','moon-bridge','lantern-turn','lantern-bloom','mirror-echo','moon-well','well-spring','twin-well','frost-relay']);
  const days=['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06','2026-12-07','2026-12-08','2026-12-09','2026-12-10'];
  assert.equal(new Set(days.map(day=>Trials.forDay(day).id)).size,11);
  assert.equal(Trials.forDay(days[0]).id,Trials.forDay(days[0]).id);
  assert.throws(()=>Trials.forDay('not-a-day'),/date/i);
  assert.throws(()=>Trials.make('unknown'),/trial/i);
  for(const id of Trials.IDS){
    const fixture=Trials.make(id);
    assert.equal(fixture.initialBoard.length,20);
    assert.ok(fixture.initialBoard.every(row=>row.length===10));
    assert.ok(fixture.initialBoard.slice(0,['twin-well','frost-relay'].includes(id)?13:id==='well-spring'?14:['lantern-bloom','mirror-echo'].includes(id)?15:id==='moon-well'?16:id==='lantern-turn'?17:18).every(row=>row.every(cell=>cell===null)));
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

test('Moon Mirror Echo redirects twice across the board and opens four independent seals',()=>{
  const fixture=Trials.make('mirror-echo');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetMirrors:2,targetBlooms:2,targetUnlocks:1});
  assert.equal(fixture.initialBoard[19][6].mirror,'slash');
  assert.equal(fixture.initialBoard[17][6].mirror,'slash');
  assert.equal(fixture.initialBoard[17][7].seed,true);
  assert.equal(fixture.initialBoard[17][8].seed,true);
  assert.equal(fixture.initialBoard[17][9].locked,true);
  const e=new Engine({seed:85,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.bloomsGrown,e.locksOpened],[1,0,0,0]);
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.bloomsGrown,e.locksOpened],[1,2,2,1]);
  assert.equal(e.board[17][9].locked,false);
  assert.equal(e.board[19][8].locked,true,'first slash mirror must not pass light straight east');
  assert.equal(e.status,'won');
  const segments=e.getLightSegments();
  assert.ok(segments.some(s=>s.toX===6&&s.toY===17));
  assert.ok(segments.some(s=>s.toX===9&&s.toY===17));
  assert.ok(!segments.some(s=>s.toX===8&&s.toY===19));
});

test('negative: mirror cannot split like lantern, reflect across air, or count twice',()=>{
  const fixture=Trials.make('mirror-echo');
  const blocked=new Engine({seed:86,...fixture});blocked.start();
  blocked._spawn('O');blocked.active.x=0;blocked.hardDrop();
  assert.equal(blocked.mirrorsLit,0,'unbridged gap prevents remote mirror charge');
  assert.equal(blocked.status,'playing');
  const e=new Engine({seed:87,...fixture});e.start();
  // Drive the chain without placing the last piece; both slash redirects are one-way.
  e.board[19][2].lit=true;e.prismsLit=1;
  e.board[19][4]='O';e.board[19][5]='O';
  const segments=e.getLightSegments((c)=>{});
  assert.ok(segments.some(s=>s.toX===9&&s.toY===17));
  assert.ok(!segments.some(s=>s.toX===8&&s.toY===19));
  assert.ok(!segments.some(s=>s.toX===5&&s.toY===17),'second mirror must not split west');
  e._unlockNearby([]);
  assert.equal(e.mirrorsLit,2);
  e._unlockNearby([]);
  assert.equal(e.mirrorsLit,2,'light should charge each mirror just once');
  const cp=e.exportCheckpoint();
  assert.equal(Engine.fromCheckpoint(cp).mirrorsLit,2);
  const legacy=structuredClone(cp);delete legacy.mirrorsLit;
  assert.equal(Engine.fromCheckpoint(legacy).mirrorsLit,0,'old version-one saves default the new counter to zero');
  for(const bad of [1.5,-1,NaN]){
    const invalid=structuredClone(cp);invalid.mirrorsLit=bad;
    assert.throws(()=>Engine.fromCheckpoint(invalid),/checkpoint/);
  }
  const invalid=structuredClone(cp);invalid.board[19][6].mirror='diagonal';
  assert.throws(()=>Engine.fromCheckpoint(invalid),/checkpoint/);
});

test('real novice time-pressure player can complete the two-mirror relay',()=>{
  const trials=[17,43,97,149,257].map(seed=>({seed,...noviceTrial('mirror-echo',seed,320)}));
  assert.ok(trials.filter(r=>r.won).length>=4,`mirror relay must be approachable: ${JSON.stringify(trials)}`);
  assert.ok(trials.some(r=>r.gravitySteps>0));
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('NOVICE_MIRROR_ECHO_REPORT '+JSON.stringify(trials));
});

test('backslash mirror turns eastbound moonlight south only; ice breaks the relay',()=>{
  const board=Array.from({length:20},()=>Array(10).fill(null));
  board[10][2]={type:'I',prism:true,lit:true};board[10][3]='O';
  board[10][4]={type:'T',mirror:'backslash'};
  board[11][4]={type:'T',locked:true};
  board[9][4]={type:'T',locked:true};board[10][5]={type:'T',locked:true};
  const e=new Engine({seed:61,initialBoard:board,objectives:{targetMirrors:1,targetUnlocks:1}});e.start();
  const rays=e.getLightSegments();
  assert.ok(rays.some(s=>s.toX===4&&s.toY===11));
  assert.ok(!rays.some(s=>s.toX===4&&s.toY===9));
  assert.ok(!rays.some(s=>s.toX===5&&s.toY===10));
  e._unlockNearby([]);
  assert.equal(e.mirrorsLit,1);
  assert.equal(e.board[11][4].locked,false);
  assert.equal(e.board[9][4].locked,true);
  assert.equal(e.board[10][5].locked,true);
  const frozen=structuredClone(board);frozen[10][3]={type:'O',ice:1};
  const blocked=new Engine({seed:61,initialBoard:frozen,objectives:{targetMirrors:1}});blocked.start();
  assert.ok(!blocked.getLightSegments().some(s=>s.toX===4&&s.toY===10));
  blocked._unlockNearby([]);
  assert.equal(blocked.mirrorsLit,0);
});

test('Moon Well fills only when horizontal and vertical rays meet, then opens four seals',()=>{
  const fixture=Trials.make('moon-well');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetMirrors:1,targetWells:1,targetUnlocks:1});
  assert.equal(fixture.initialBoard[17][6].well,true);
  assert.equal(fixture.initialBoard[17][9].lit,true,'right prism supplies the first, horizontal ray');
  assert.equal(fixture.initialBoard[19][6].mirror,'slash');
  assert.equal(fixture.initialBoard[16][6].locked,true);
  assert.equal(fixture.initialBoard[19][8].locked,true,'a decoy seal prevents premature bridge-row collapse');
  const e=new Engine({seed:121,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.wellsCharged,e.locksOpened],[1,0,0,0]);
  assert.equal(e.board[17][6].charged,undefined,'horizontal ray alone is not a filled well');
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.wellsCharged,e.locksOpened],[1,1,1,1]);
  assert.ok(e.board.some(row=>row.some(cell=>cell?.well&&cell.charged)),'well remains charged even if a row clear shifts it');
  assert.equal(e.status,'won');
  const checkpoint=e.exportCheckpoint();
  // A completed puzzle is not resumable; replay on a still-playing replica below.
  assert.equal(checkpoint.wellsCharged,1);
});

test('negative: one light axis or duplicate horizontal rays cannot fill Moon Well',()=>{
  const fixture=Trials.make('moon-well');
  fixture.initialBoard[17][9].lit=false; // no light from the far right
  const e=new Engine({seed:122,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.mirrorsLit,1,'vertical beam does reach the well');
  assert.equal(e.wellsCharged,0,'no horizontal source, no confluence');
  assert.equal(e.status,'playing','a single-axis ray must not award a win');
  const row=Array.from({length:20},()=>Array(10).fill(null));
  row[10][2]={type:'I',prism:true,lit:true};row[10][3]='O';row[10][4]='O';
  row[10][5]={type:'T',well:true};row[10][6]='O';row[10][7]='O';
  row[10][8]={type:'I',prism:true,lit:true};
  const parallel=new Engine({seed:124,initialBoard:row,objectives:{targetWells:1}});parallel.start();
  parallel._unlockNearby([]);
  assert.equal(parallel.wellsCharged,0,'two horizontal rays must not masquerade as two axes');
  const checkpoint=parallel.exportCheckpoint();
  assert.equal(Engine.fromCheckpoint(checkpoint).wellsCharged,0);
  const legacy=structuredClone(checkpoint);delete legacy.wellsCharged;
  assert.equal(Engine.fromCheckpoint(legacy).wellsCharged,0,'old v1 saves omit the new counter');
  for(const bad of [-1,NaN,1.5]){
    const invalid=structuredClone(checkpoint);invalid.wellsCharged=bad;
    assert.throws(()=>Engine.fromCheckpoint(invalid),/checkpoint/);
  }
  const forged=structuredClone(checkpoint);forged.board[10][5]={type:'T',charged:true};
  assert.throws(()=>Engine.fromCheckpoint(forged),/checkpoint/);
});

test('Moon Well optional puzzle remains reachable under five real novice timing seeds',()=>{
  const traces=[17,43,97,149,257].map(seed=>({seed,...noviceTrial('moon-well',seed,320)}));
  assert.equal(traces.filter(t=>t.won).length,5,`confluence puzzle must remain approachable even if the bridge is placed before the prism: ${JSON.stringify(traces)}`);
  assert.ok(traces.some(t=>t.gravitySteps>0));
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('NOVICE_MOON_WELL_REPORT '+JSON.stringify(traces));
});

test('negative: an uncharged Moon Well physically shutters a vertical beam before the locked seal',()=>{
  const board=Array.from({length:20},()=>Array(10).fill(null));
  board[19][6]={type:'I',prism:true,lit:true};
  board[18][6]='J';board[17][6]={type:'O',well:true};board[16][6]={type:'T',locked:true};
  const e=new Engine({seed:337,initialBoard:board,objectives:{targetWells:1,targetUnlocks:1}});e.start();
  assert.ok(e.getLightSegments().some(s=>s.toX===6&&s.toY===17));
  assert.ok(!e.getLightSegments().some(s=>s.toX===6&&s.toY===16),'no beam may escape above a dark well');
  e._unlockNearby([]);
  assert.equal(e.wellsCharged,0);
  assert.equal(e.board[16][6].locked,true,'a vertical ray alone must not unlock the well gate');
  assert.equal(e.status,'playing');
});

test('Moon Spring Chain waits for a two-axis well then releases light to two flowers and a lock',()=>{
  const fixture=Trials.make('well-spring');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetMirrors:1,targetWells:1,targetBlooms:2,targetUnlocks:1});
  assert.equal(fixture.initialBoard[17][6].well,true);
  assert.equal(fixture.initialBoard[16][6].seed,true);
  assert.equal(fixture.initialBoard[15][6].seed,true);
  assert.equal(fixture.initialBoard[14][6].locked,true);
  assert.equal(fixture.initialBoard[19][8].locked,true,'bridge must survive either placement order');
  const e=new Engine({seed:355,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.wellsCharged,e.bloomsGrown,e.locksOpened],[1,0,0,0,0]);
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.wellsCharged,e.bloomsGrown,e.locksOpened],[1,1,1,2,1]);
  assert.equal(e.board[19][8].locked,true,'redirected light cannot leak through the decoy');
  assert.equal(e.status,'won');
});

test('negative: Moon Spring cannot bloom or unlock without the crossing ray',()=>{
  const fixture=Trials.make('well-spring');fixture.initialBoard[17][9].lit=false;
  const e=new Engine({seed:351,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();
  e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.mirrorsLit,1);
  assert.equal(e.wellsCharged,0);
  assert.equal(e.bloomsGrown,0,'single vertical ray cannot leak through a dark well to the sprouts');
  assert.equal(e.locksOpened,0,'locked seal above a dark well must stay sealed');
  assert.equal(e.status,'playing');
});

test('Moon Spring five-seal puzzle remains feasible with novice gravity, HOLD and errors',()=>{
  const attempts=[17,43,97,149,257].map(seed=>({seed,...noviceTrial('well-spring',seed,320)}));
  assert.equal(attempts.filter(t=>t.won).length,5,`Moon Spring chain must be fair across all old seeds: ${JSON.stringify(attempts)}`);
  assert.ok(attempts.some(t=>t.gravitySteps>0)&&attempts.some(t=>t.holdCount>0));
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('NOVICE_MOON_SPRING_REPORT '+JSON.stringify(attempts));
});

test('legacy forty Moon Temple trials remain intact; Moon Spring pressure profiles never lower five goals',()=>{
  const seeds=[17,43,97,149,257];
  const legacy=Trials.IDS.slice(0,8).flatMap(id=>seeds.map(seed=>({id,seed,...noviceTrial(id,seed,320)})));
  assert.equal(legacy.length,40);
  assert.equal(legacy.filter(r=>r.won).length,40,'new optical gate must not break a single old novice trial');
  const before=JSON.stringify(Trials.make('well-spring').objectives);
  const stress=[{name:'hesitant',delay:360},{name:'heavy',delay:520}].map(profile=>{
    const runs=seeds.map(seed=>noviceTrial('well-spring',seed,profile.delay));
    assert.ok(runs.every(r=>r.elapsedMs>0&&r.pieces>0));
    assert.ok(runs.some(r=>r.gravitySteps>0&&r.holdCount>0),'pressure must use real tick and HOLD');
    return {...profile,wins:runs.filter(r=>r.won).length,attempts:runs.length,
      gravitySteps:runs.reduce((n,r)=>n+r.gravitySteps,0),mistakes:runs.reduce((n,r)=>n+r.mistakes,0)};
  });
  assert.equal(JSON.stringify(Trials.make('well-spring').objectives),before);
  assert.ok(stress.every(r=>r.wins>=1),'puzzle must remain reachable under both pressure profiles');
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('MOON_SPRING_PRESSURE_REPORT '+JSON.stringify({legacyWins:40,legacyAttempts:40,profiles:stress}));
});

test('Twin Moon Wells requires two sequential optical confluences before the final bloom and seal',()=>{
  const fixture=Trials.make('twin-well');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetMirrors:1,targetWells:2,targetBlooms:2,targetUnlocks:1});
  assert.equal(fixture.initialBoard[17][6].well,true,'lower shutter');
  assert.equal(fixture.initialBoard[16][6].seed,true,'first flower between gates');
  assert.equal(fixture.initialBoard[15][6].well,true,'upper shutter');
  assert.equal(fixture.initialBoard[15][9].lit,true,'separate horizontal upper ray');
  assert.equal(fixture.initialBoard[14][6].seed,true,'second flower behind both gates');
  assert.equal(fixture.initialBoard[13][6].locked,true,'final seal behind both gates');
  assert.equal(fixture.initialBoard[19][8].locked,true,'decoy preserves the bridge for reversed placements');
  const e=new Engine({seed:727,...fixture});e.start();
  assert.ok(e.getLightSegments().some(s=>s.toX===6&&s.toY===15),'upper horizontal ray reaches upper shutter');
  assert.ok(!e.getLightSegments().some(s=>s.toX===6&&s.toY===14),'closed upper shutter must stop the ray');
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.wellsCharged,e.bloomsGrown,e.locksOpened],[1,0,0,0,0]);
  const restored=Engine.fromCheckpoint(e.exportCheckpoint());
  restored._spawn('O');restored.active.x=3;restored.hardDrop();
  assert.deepEqual([restored.prismsLit,restored.mirrorsLit,restored.wellsCharged,restored.bloomsGrown,restored.locksOpened],[1,1,2,2,1]);
  assert.equal(restored.board[17][6].charged,true);
  assert.equal(restored.board[15][6].charged,true);
  assert.equal(restored.board[19][8].locked,true);
  assert.equal(restored.status,'won');
});

test('negative: a dark upper horizontal ray lets only the lower Moon Well charge and blossom',()=>{
  const fixture=Trials.make('twin-well');fixture.initialBoard[15][9].lit=false;
  const e=new Engine({seed:729,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.wellsCharged,1);
  assert.equal(e.board[17][6].charged,true);
  assert.notEqual(e.board[15][6].charged,true);
  assert.equal(e.bloomsGrown,1,'only the flower between the two wells can bloom');
  assert.equal(e.locksOpened,0,'upper shutter must prevent bypass of final seal');
  assert.equal(e.status,'playing');
});

test('negative: a dark lower horizontal ray prevents the entire double-well cascade',()=>{
  const fixture=Trials.make('twin-well');fixture.initialBoard[17][9].lit=false;
  const e=new Engine({seed:731,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.mirrorsLit,1,'the lower mirror still genuinely receives light');
  assert.equal(e.wellsCharged,0,'one vertical ray cannot charge the first gate');
  assert.equal(e.bloomsGrown,0);
  assert.equal(e.locksOpened,0);
  assert.equal(e.status,'playing');
});

test('ten Moon Temple puzzles keep the old forty victories; Twin Wells survives timed novice HOLD and errors',()=>{
  const seeds=[17,43,97,149,257],legacy=Trials.IDS.slice(0,8).flatMap(id=>seeds.map(seed=>noviceTrial(id,seed,320)));
  assert.equal(legacy.length,40);assert.equal(legacy.filter(run=>run.won).length,40);
  const oldSpring=seeds.map(seed=>noviceTrial('well-spring',seed,320));
  assert.equal(oldSpring.filter(run=>run.won).length,5);
  const objective=JSON.stringify(Trials.make('twin-well').objectives);
  const profiles=[{name:'normal',delay:320},{name:'hesitant',delay:360},{name:'heavy',delay:520}].map(profile=>{
    const trials=seeds.map(seed=>noviceTrial('twin-well',seed,profile.delay));
    assert.ok(trials.some(run=>run.gravitySteps>0&&run.holdCount>0));
    assert.ok(trials.some(run=>run.mistakes>0),'actual mistaken inputs must be measured');
    return {...profile,wins:trials.filter(run=>run.won).length,attempts:trials.length,
      gravitySteps:trials.reduce((sum,run)=>sum+run.gravitySteps,0)};
  });
  assert.equal(JSON.stringify(Trials.make('twin-well').objectives),objective);
  assert.ok(profiles.every(p=>p.wins>=1),`double-gate must be accessible under all real tick profiles: ${JSON.stringify(profiles)}`);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('TWIN_WELL_PRESSURE_REPORT '+JSON.stringify({oldWins:45,oldAttempts:45,profiles}));
});

test('Frost Lantern Relay sends the upper beam through a 90-degree lantern and then two wells',()=>{
  const fixture=Trials.make('frost-relay');
  assert.deepEqual(fixture.objectives,{targetPrisms:1,targetMirrors:1,targetLanterns:1,targetWells:2,targetBlooms:2,targetUnlocks:1});
  assert.equal(fixture.initialBoard[17][6].well,true);
  assert.equal(fixture.initialBoard[15][6].well,true);
  assert.equal(fixture.initialBoard[15][7].lantern,true);
  assert.equal(fixture.initialBoard[18][7].lit,true,'a second independent prism powers the upper lantern');
  assert.equal(fixture.initialBoard[15][8].ice,2,'the unused lantern branch meets real two-hit ice');
  assert.equal(fixture.initialBoard[19][6].mirror,'slash','the lower beam must still turn through a diagonal mirror');
  assert.equal(fixture.initialBoard[13][6].locked,true);
  const e=new Engine({seed:805,...fixture});e.start();
  assert.ok(e.getLightSegments().some(s=>s.toX===7&&s.toY===15),'upper lantern is reached from below');
  assert.ok(e.getLightSegments().some(s=>s.toX===6&&s.toY===15),'upper well receives one horizontal ray');
  assert.ok(!e.getLightSegments().some(s=>s.toX===8&&s.toY===15),'two-hit ice must physically stop the wrong lantern branch');
  e._spawn('O');e.active.x=0;e.hardDrop();
  assert.deepEqual([e.prismsLit,e.mirrorsLit,e.lanternsLit,e.wellsCharged,e.bloomsGrown,e.locksOpened],[1,0,1,0,0,0]);
  const restored=Engine.fromCheckpoint(e.exportCheckpoint());
  restored._spawn('O');restored.active.x=3;restored.hardDrop();
  assert.deepEqual([restored.prismsLit,restored.mirrorsLit,restored.lanternsLit,restored.wellsCharged,restored.bloomsGrown,restored.locksOpened],[1,1,1,2,2,1]);
  assert.equal(restored.board[15][8].ice,2,'optical light must not silently break an ice block');
  assert.equal(restored.board[19][8].locked,true,'decoy protects the bridge without counting as final seal');
  assert.equal(restored.status,'won');
});

test('negative: an unlit lantern source keeps only the lower optical well charged',()=>{
  const fixture=Trials.make('frost-relay');fixture.initialBoard[18][7].lit=false;
  const e=new Engine({seed:807,...fixture});e.start();
  e._spawn('O');e.active.x=0;e.hardDrop();e._spawn('O');e.active.x=3;e.hardDrop();
  assert.equal(e.lanternsLit,0);
  assert.equal(e.mirrorsLit,1);
  assert.equal(e.wellsCharged,1);
  assert.equal(e.bloomsGrown,1);
  assert.equal(e.locksOpened,0);
  assert.equal(e.status,'playing');
});

test('negative: frost on the lantern feeder blocks the upper well; thawing restores only the correct branch',()=>{
  const fixture=Trials.make('frost-relay');fixture.initialBoard[16][7]={type:'J',ice:2};
  const blocked=new Engine({seed:809,...fixture});blocked.start();
  blocked._spawn('O');blocked.active.x=0;blocked.hardDrop();blocked._spawn('O');blocked.active.x=3;blocked.hardDrop();
  assert.equal(blocked.lanternsLit,0);
  assert.equal(blocked.wellsCharged,1);
  assert.equal(blocked.bloomsGrown,1);
  assert.equal(blocked.status,'playing');
  const clear=Trials.make('frost-relay');clear.initialBoard[15][8]='J';
  const open=new Engine({seed:811,...clear});open.start();
  assert.ok(open.getLightSegments().some(s=>s.toX===8&&s.toY===15));
  assert.ok(open.getLightSegments().some(s=>s.toX===9&&s.toY===15),'without ice the stray branch extends, proving frost is a real optical barrier');
  assert.ok(!open.getLightSegments().some(s=>s.toX===6&&s.toY===14),'upper shutter still prevents the final beam before the lower confluence');
});

test('Frost Lantern Relay preserves older 50/50 Moon Temple novice seeds and survives actual pressure ticks',()=>{
  const seeds=[17,43,97,149,257],old=Trials.IDS.slice(0,10).flatMap(id=>seeds.map(seed=>noviceTrial(id,seed,320)));
  assert.equal(old.length,50);assert.equal(old.filter(run=>run.won).length,50);
  const original=JSON.stringify(Trials.make('frost-relay').objectives);
  const profiles=[{name:'normal',delay:320},{name:'hesitant',delay:360},{name:'heavy',delay:520}].map(profile=>{
    const attempts=seeds.map(seed=>noviceTrial('frost-relay',seed,profile.delay));
    assert.ok(attempts.some(r=>r.gravitySteps>0&&r.holdCount>0));
    assert.ok(attempts.some(r=>r.mistakes>0));
    return {...profile,wins:attempts.filter(r=>r.won).length,trials:attempts.length,
      gravitySteps:attempts.reduce((total,r)=>total+r.gravitySteps,0)};
  });
  assert.equal(JSON.stringify(Trials.make('frost-relay').objectives),original);
  assert.ok(profiles.every(p=>p.wins>=1),`players must have a route under each pressure profile: ${JSON.stringify(profiles)}`);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('FROST_RELAY_PRESSURE_REPORT '+JSON.stringify({oldWins:50,oldTrials:50,profiles}));
});
