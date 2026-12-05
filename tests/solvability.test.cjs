const test=require('node:test');
const assert=require('node:assert/strict');
const Engine=require('../app/src/main/assets/js/engine.js');
const Controls=require('../app/src/main/assets/js/controls.js');
const {LEVELS,createLevelSetup}=require('../app/src/main/assets/js/progression.js');

// A deliberately simple, fully offline heuristic player: it only executes the
// public rotate / left / right / hard-drop controls on the real game engine.
// It is a reproducible balance signal, not a substitute for human playtesting.
function candidate(board,type,rotation,x,combo){
  const cells=Engine.cells(type,rotation);
  if(cells.some(([dx])=>x+dx<0||x+dx>=10))return null;
  const fits=y=>cells.every(([dx,dy])=>y+dy<20&&(y+dy<0||!board[y+dy][x+dx]));
  let y=-3;
  if(!fits(y))return null;
  while(fits(y+1))y++;
  if(cells.some(([,dy])=>y+dy<0))return null;
  const next=board.map(row=>row.slice());
  for(const [dx,dy] of cells)next[y+dy][x+dx]=type;
  const remaining=next.filter(row=>row.some(cell=>!cell));
  const cleared=20-remaining.length;
  while(remaining.length<20)remaining.unshift(Array(10).fill(null));
  const heights=[],holes=[];
  for(let col=0;col<10;col++){
    const first=remaining.findIndex(row=>row[col]);
    heights.push(first===-1?0:20-first);
    holes.push(first===-1?0:remaining.slice(first).filter(row=>!row[col]).length);
  }
  const aggregate=heights.reduce((a,b)=>a+b,0),gaps=holes.reduce((a,b)=>a+b,0);
  const roughness=heights.slice(1).reduce((sum,h,i)=>sum+Math.abs(h-heights[i]),0);
  return {rotation,x,quality:cleared*(9+(combo>=0?14+combo*4:0))-aggregate*.51-gaps*2.8-roughness*.19-Math.max(...heights)*.12};
}
function play(level,seed,maxPieces=100){
  const e=new Engine({seed,level:level.gravityLevel,...createLevelSetup(level)});e.start();
  while(e.status==='playing'&&e.piecesPlaced<maxPieces){
    const possibilities=[];
    for(let rotation=0;rotation<4;rotation++)for(let x=-2;x<10;x++){
      const result=candidate(e.board,e.active.type,rotation,x,e.combo);
      if(result)possibilities.push(result);
    }
    possibilities.sort((a,b)=>b.quality-a.quality);
    let played=false;
    for(const move of possibilities){
      // Unlike a board-only forecast, this dry-run respects SRS kicks and spawn collisions.
      const rehearsal=Engine.fromCheckpoint(e.exportCheckpoint());
      for(let i=0;i<move.rotation;i++)if(!rehearsal.rotate(1))break;
      while(rehearsal.active&&rehearsal.active.x!==move.x){
        if(!rehearsal.move(Math.sign(move.x-rehearsal.active.x)))break;
      }
      if(!rehearsal.active||rehearsal.active.rotation!==move.rotation||rehearsal.active.x!==move.x)continue;
      for(let i=0;i<move.rotation;i++)e.rotate(1);
      while(e.active.x!==move.x)if(!e.move(Math.sign(move.x-e.active.x)))break;
      e.hardDrop();played=true;break;
    }
    if(!played)break;
  }
  return {won:e.status==='won',pieces:e.piecesPlaced,lines:e.lines,score:e.score,combo:e.maxCombo};
}
// Second independent control policy: prefers reachable short movements, may HOLD
// a poor piece, and advances real gravity by 85 ms after each simulated tap.
function playTimed(level,seed,maxPieces=100){
  const e=new Engine({seed,level:level.gravityLevel,...createLevelSetup(level)});
  let elapsedMs=0,actionCount=0,holdCount=0,gravityMoves=0;
  const wait=ms=>{const prior=e.active?.y;e.tick(ms);if(e.active?.y>prior)gravityMoves++;elapsedMs+=ms;};
  const options=type=>{
    const choices=[];
    for(let r=0;r<4;r++)for(let x=-2;x<10;x++){
      const p=candidate(e.board,type,r,x,e.combo);
      if(!p)continue;
      const taps=Math.min(r,4-r)+Math.abs(x-3);
      choices.push({...p,quality:p.quality-taps*.25});
    }
    return choices.sort((a,b)=>b.quality-a.quality);
  };
  e.start();
  while(e.status==='playing'&&e.piecesPlaced<maxPieces){
    let selected=options(e.active.type);
    const held=e.held||e.queue[0];
    if(e.getState().canHold&&held){
      const alternate=options(held);
      if(alternate.length&&(selected.length===0||alternate[0].quality>selected[0].quality+12)){
        if(e.hold()){actionCount++;holdCount++;wait(85);selected=options(e.active.type);}
      }
    }
    if(!selected.length)break;
    const target=selected[0];
    const moves=target.rotation===3?[-1]:Array(target.rotation).fill(1);
    for(const dir of moves){if(e.status!=='playing'||!e.rotate(dir))break;actionCount++;wait(85);}
    while(e.status==='playing'&&e.active&&e.active.x!==target.x){
      if(!e.move(Math.sign(target.x-e.active.x)))break;
      actionCount++;wait(85);
    }
    if(e.status!=='playing')break;
    wait(140);
    e.hardDrop();actionCount++;
  }
  return {won:e.status==='won',pieces:e.piecesPlaced,score:e.score,lines:e.lines,
    elapsedMs,actionCount,holdCount,gravityMoves};
}
test('all 100 campaign stages have measured real-control baseline playability',()=>{
  const regular=LEVELS.filter(l=>['lines','score','combo'].includes(l.objective.type));
  const results=regular.map(l=>({id:l.id,type:l.objective.type,target:l.objective.target,...play(l,31*l.id+7)}));
  const failed=results.filter(r=>!r.won);
  assert.equal(failed.length,0,`unbeaten regular stages: ${JSON.stringify(failed.slice(0,15))}`);
});
test('regular campaign difficulty remains robust across twelve piece-bag seeds',()=>{
  const regular=LEVELS.filter(l=>['lines','score','combo'].includes(l.objective.type));
  const bagOffsets=[7,29,71,103,149,191,223,257,307,353,401,457];
  const outcomes=regular.map(l=>{
    const trials=bagOffsets.map(offset=>play(l,31*l.id+offset));
    const wins=trials.filter(t=>t.won).length;
    const starTotal=trials.reduce((sum,t)=>sum+(t.won?(t.score>=l.starScore[2]?3:t.score>=l.starScore[1]?2:1):0),0);
    return {id:l.id,region:l.chapter,type:l.objective.type,target:l.objective.target,wins,
      meanStars:+(starTotal/trials.length).toFixed(2),
      meanPieces:Math.round(trials.reduce((sum,t)=>sum+t.pieces,0)/trials.length)};
  });
  if(process.env.CRYSTAL_BALANCE_REPORT==='1'){
    const chapters=[1,2,3,4,5].map(region=>{
      const stages=outcomes.filter(o=>o.region===region);
      const wins=stages.reduce((sum,o)=>sum+o.wins,0),attempts=stages.length*bagOffsets.length;
      return {region,stages:stages.length,wins,attempts,winRate:+(100*wins/attempts).toFixed(1),
        meanPieces:Math.round(stages.reduce((sum,o)=>sum+o.meanPieces,0)/stages.length),
        meanStars:+(stages.reduce((sum,o)=>sum+o.meanStars,0)/stages.length).toFixed(2)};
    });
    console.log('BALANCE_REPORT '+JSON.stringify({bagSeeds:bagOffsets.length,chapters,lowest:outcomes.slice().sort((a,b)=>a.wins-b.wins).slice(0,10)}));
  }
  const fragile=outcomes.filter(item=>item.wins<9);
  assert.deepEqual(fragile,[],`fragile regular stages: ${JSON.stringify(fragile.slice(0,15))}`);
});
test('timed cautious player can use gravity, touch-sized steps and hold across the campaign',()=>{
  const regular=LEVELS.filter(l=>['lines','score','combo'].includes(l.objective.type));
  let totalWins=0,totalTrials=0,holdActions=0,gravitySteps=0,totalDuration=0;
  const results=regular.map(level=>{
    const trials=[17,43,97].map(offset=>playTimed(level,31*level.id+offset));
    assert.ok(trials.every(r=>r.elapsedMs>0&&r.actionCount>0));
    const wins=trials.filter(r=>r.won).length;
    totalWins+=wins;totalTrials+=trials.length;
    holdActions+=trials.reduce((s,r)=>s+r.holdCount,0);
    gravitySteps+=trials.reduce((s,r)=>s+r.gravityMoves,0);
    totalDuration+=trials.reduce((s,r)=>s+r.elapsedMs,0);
    return {id:level.id,goal:level.objective.type,wins};
  });
  assert.deepEqual(results.filter(r=>r.wins===0),[],`cautious policy unable to finish: ${JSON.stringify(results.filter(r=>r.wins===0))}`);
  assert.ok(holdActions>0&&gravitySteps>0,'HOLD and actual gravity must both be exercised');
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('TIMED_BOT_REPORT '+JSON.stringify({totalWins,totalTrials,
    winRate:+(100*totalWins/totalTrials).toFixed(1),holdActions,gravitySteps,
    meanElapsedMs:Math.round(totalDuration/totalTrials),lowest:results.slice().sort((a,b)=>a.wins-b.wins).slice(0,10)}));
});
// Independent special-stage policy: keep the two-wide central runway free until
// the correct O piece arrives. Unlike the legacy instant-drop proof, this uses
// tick() after individual taps and HOLD strategically for early O access.
function playTimedSpecial(level,seed,options={}){
  const e=new Engine({seed,level:level.gravityLevel,...createLevelSetup(level)});
  let elapsedMs=0,gravitySteps=0,holdActions=0,actions=0,mistakes=0;
  const stepDelay=options.delay||100;
  const wait=ms=>{const before=e.active?.y;e.tick(ms);elapsedMs+=ms;if(e.active?.y>before)gravitySteps++;};
  e.start();
  while(e.status==='playing'&&e.piecesPlaced<12){
    if(e.active.type!=='O'&&e.getState().canHold&&(e.held==='O'||!e.held)){
      if(e.hold()){holdActions++;actions++;wait(options.delay?stepDelay:90);}
    }
    const target=e.active.type==='O'?3:0;
    if(options.mistakes&&e.piecesPlaced%3===0&&e.status==='playing'&&e.move(1)){
      mistakes++;actions++;wait(stepDelay);
    }
    while(e.status==='playing'&&e.active.x!==target){
      if(!e.move(Math.sign(target-e.active.x)))break;
      actions++;wait(stepDelay);
    }
    if(e.status!=='playing')break;
    wait(options.delay?stepDelay+60:160);e.hardDrop();actions++;
  }
  return {won:e.status==='won',elapsedMs,gravitySteps,holdActions,actions,mistakes,pieces:e.piecesPlaced};
}
test('timed cautious special-puzzle player completes ice, locks, crystals and light-chain goals',()=>{
  const specials=LEVELS.filter(l=>['crystals','ice','locked','bloom'].includes(l.objective.type));
  const outcomes=specials.map(l=>({id:l.id,type:l.objective.type,trials:[17,43,97].map(offset=>playTimedSpecial(l,31*l.id+offset))}));
  const missing=outcomes.filter(o=>o.trials.every(r=>!r.won));
  assert.deepEqual(missing.map(o=>o.id),[],'no special level should be unreachable under timed control');
  const trials=outcomes.flatMap(o=>o.trials);
  assert.ok(trials.every(r=>r.elapsedMs>0&&r.actions>0));
  assert.ok(trials.some(r=>r.holdActions>0));
  // R5 slow campaign gravity can leave a fast special puzzle completed before the first tick.
  // Keep the original timed wins and prove real gravity independently with deliberate pauses.
  const gravityTrials=specials.map(l=>playTimedSpecial(l,31*l.id+17,{delay:320}));
  assert.ok(gravityTrials.some(r=>r.gravitySteps>0), "real gravity must be exercised under slower input");
  const totalWins=trials.filter(t=>t.won).length;
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('TIMED_SPECIAL_REPORT '+JSON.stringify({stages:specials.length,totalWins,trials:trials.length,
    winRate:+(100*totalWins/trials.length).toFixed(1),holdActions:trials.reduce((s,t)=>s+t.holdActions,0),
    gravitySteps:trials.reduce((s,t)=>s+t.gravitySteps,0),lowest:outcomes.slice().sort((a,b)=>a.trials.filter(t=>t.won).length-b.trials.filter(t=>t.won).length).slice(0,8).map(o=>({id:o.id,wins:o.trials.filter(t=>t.won).length}))}));
});
test('low-skill special-puzzle model includes hesitation, wrong-way taps and gravity pressure',()=>{
  const specials=LEVELS.filter(l=>['crystals','ice','locked','bloom'].includes(l.objective.type));
  const outcomes=specials.map(l=>({id:l.id,region:l.chapter,
    runs:[17,43,97].map(offset=>playTimedSpecial(l,31*l.id+offset,{delay:320,mistakes:true}))}));
  const all=outcomes.flatMap(r=>r.runs);
  assert.ok(all.some(r=>r.mistakes>0),'the model must execute real wrong-way control actions');
  assert.ok(all.some(r=>r.gravitySteps>0),'gravity needs to advance under hesitation');
  assert.ok(all.every(r=>r.elapsedMs>0&&r.actions>0));
  const byRegion=[1,2,3,4,5].map(region=>{
    const attempts=outcomes.filter(o=>o.region===region).flatMap(o=>o.runs);
    return {region,wins:attempts.filter(r=>r.won).length,attempts:attempts.length};
  });
  assert.ok(byRegion.every(r=>r.wins>0),`entire region blocked for a hesitant player: ${JSON.stringify(byRegion)}`);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('LOW_SKILL_SPECIAL_REPORT '+JSON.stringify({wins:all.filter(r=>r.won).length,trials:all.length,
    wrongWayTaps:all.reduce((n,r)=>n+r.mistakes,0),gravitySteps:all.reduce((n,r)=>n+r.gravitySteps,0),byRegion}));
});
// A deliberately imperfect, unaided player: two slow taps cost half a second,
// HOLD is forgotten, and an occasional wrong-way tap must be corrected.
// This is a stress signal, not a normative pass-rate requirement for humans.
function playNoviceRegular(level,seed,profile={}){
  const tapDelayMs=profile.tapDelayMs??260,releaseDelayMs=profile.releaseDelayMs??410,wrongEvery=profile.wrongEvery??5;
  if(![tapDelayMs,releaseDelayMs,wrongEvery].every(n=>Number.isInteger(n)&&n>0&&n<=1000))throw new RangeError('Invalid novice control timing');
  const swipeStepPx=profile.swipeStepPx;
  if(swipeStepPx!==undefined&&(!Number.isFinite(swipeStepPx)||swipeStepPx<18||swipeStepPx>42))throw new RangeError('Invalid swipe calibration');
  const e=new Engine({seed,level:level.gravityLevel,...createLevelSetup(level)});
  let elapsedMs=0,actions=0,wrongWayTaps=0,gravitySteps=0,peakStack=0,swipeGestures=0;
  const stackHeight=()=>{const first=e.board.findIndex(row=>row.some(cell=>cell!==null));return first<0?0:20-first;};
  const wait=ms=>{const before=e.active?.y;e.tick(ms);elapsedMs+=ms;if(e.active?.y>before)gravitySteps++;};
  e.start();
  while(e.status==='playing'&&e.piecesPlaced<95){
    const options=[];
    for(let rot=0;rot<4;rot++)for(let x=-2;x<10;x++){
      const choice=candidate(e.board,e.active.type,rot,x,e.combo);
      if(choice)options.push({...choice,quality:choice.quality-(Math.min(rot,4-rot)+Math.abs(x-3))*.42});
    }
    options.sort((a,b)=>b.quality-a.quality);
    if(!options.length)break;
    const desired=options[0];
    if(e.piecesPlaced%wrongEvery===0){
      const wrong=desired.x>=e.active.x?-1:1;
      if(e.move(wrong)){wrongWayTaps++;actions++;wait(tapDelayMs);}
    }
    const rotations=desired.rotation===3?[-1]:Array(desired.rotation).fill(1);
    for(const dir of rotations){
      if(e.status!=='playing'||!e.rotate(dir))break;
      actions++;wait(tapDelayMs);
    }
    let attempts=0;
    while(e.status==='playing'&&e.active.x!==desired.x&&attempts++<10){
      const direction=Math.sign(desired.x-e.active.x);
      if(swipeStepPx!==undefined){
        const cells=Math.min(4,Math.abs(desired.x-e.active.x));
        const gestures=Controls.gesture({x:110,y:100},{x:110+direction*cells*swipeStepPx,y:103},{stepPx:swipeStepPx});
        if(!gestures.length||gestures.some(g=>g!==(direction>0?'right':'left')))break;
        let moved=0;
        for(const g of gestures){if(!e.move(g==='right'?1:-1))break;moved++;}
        if(!moved)break;
        swipeGestures++;actions++;wait(tapDelayMs);
      }else{
        if(!e.move(direction))break;
        actions++;wait(tapDelayMs);
      }
    }
    if(e.status!=='playing')break;
    wait(releaseDelayMs);e.hardDrop();actions++;peakStack=Math.max(peakStack,stackHeight());
  }
  const observedGoal=level.objective.type==='combo'?e.maxCombo:level.objective.type==='lines'?e.lines:e.score;
  return {won:e.status==='won',status:e.status,pieces:e.piecesPlaced,actions,elapsedMs,wrongWayTaps,gravitySteps,
    tapDelayMs,releaseDelayMs,wrongEvery,observedGoal,goalDeficit:Math.max(0,level.objective.target-observedGoal),peakStack,
    inputMode:swipeStepPx===undefined?'tap':'swipe',swipeStepPx,swipeGestures};
}
test('hesitant regular-stage bot measures the five-region difficulty curve without rebalance shortcuts',()=>{
  const regular=LEVELS.filter(l=>['lines','score','combo'].includes(l.objective.type));
  const outcomes=regular.map(l=>({id:l.id,region:l.chapter,type:l.objective.type,
    trials:[11,79].map(offset=>playNoviceRegular(l,31*l.id+offset))}));
  const trials=outcomes.flatMap(o=>o.trials);
  assert.ok(trials.every(t=>t.elapsedMs>0&&t.actions>0));
  assert.ok(trials.some(t=>t.wrongWayTaps>0));
  assert.ok(trials.some(t=>t.gravitySteps>0));
  const byRegion=[1,2,3,4,5].map(region=>{
    const runs=outcomes.filter(o=>o.region===region).flatMap(o=>o.trials);
    return {region,wins:runs.filter(t=>t.won).length,attempts:runs.length};
  });
  assert.ok(byRegion.every(r=>r.wins>0),`novice unable to finish anything in a region: ${JSON.stringify(byRegion)}`);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('LOW_SKILL_REGULAR_REPORT '+JSON.stringify({wins:trials.filter(t=>t.won).length,trials:trials.length,
    wrongWayTaps:trials.reduce((n,t)=>n+t.wrongWayTaps,0),gravitySteps:trials.reduce((n,t)=>n+t.gravitySteps,0),byRegion,
    weakest:outcomes.map(o=>({id:o.id,wins:o.trials.filter(t=>t.won).length})).sort((a,b)=>a.wins-b.wins).slice(0,12)}));
});

test('five late-stage focus levels have distinct novice and heavy time-pressure traces',()=>{
  const ids=[44,58,79,86,91],offsets=[11,79,137,211,269,347];
  const stages=ids.map(id=>LEVELS[id-1]);
  const goals=stages.map(l=>JSON.stringify(l.objective));
  const profiles=[{name:'hesitant',tapDelayMs:260,releaseDelayMs:410,wrongEvery:5},
    {name:'heavy',tapDelayMs:380,releaseDelayMs:540,wrongEvery:3}];
  const outcomes=stages.flatMap(level=>profiles.map(profile=>{
    const results=offsets.map(offset=>playNoviceRegular(level,31*level.id+offset,profile));
    assert.ok(results.every(r=>r.tapDelayMs===profile.tapDelayMs&&r.releaseDelayMs===profile.releaseDelayMs),
      'the time-pressure profile must change actual tick inputs');
    assert.ok(results.some(r=>r.gravitySteps>0),'gravity must move in the stressed run');
    return {id:level.id,goal:level.objective.type,profile:profile.name,wins:results.filter(r=>r.won).length,
      attempts:results.length,wrongWayTaps:results.reduce((sum,r)=>sum+r.wrongWayTaps,0),
      gravitySteps:results.reduce((sum,r)=>sum+r.gravitySteps,0),
      meanPieces:Math.round(results.reduce((sum,r)=>sum+r.pieces,0)/results.length)};
  }));
  assert.deepEqual(stages.map(l=>JSON.stringify(l.objective)),goals,'stress testing must not rebalance targets');
  assert.equal(outcomes.length,10);
  assert.equal(outcomes.reduce((sum,r)=>sum+r.attempts,0),60);
  assert.ok(outcomes.some(r=>r.wrongWayTaps>0));
  assert.ok(outcomes.every(r=>r.wins>=1),`no focus stage should become completely unplayable: ${JSON.stringify(outcomes)}`);
  assert.ok(outcomes.filter(r=>r.profile==='hesitant').reduce((n,r)=>n+r.wins,0)>=7);
  assert.ok(outcomes.filter(r=>r.profile==='heavy').reduce((n,r)=>n+r.wins,0)>=6);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('FOCUS_PRESSURE_REPORT '+JSON.stringify(outcomes));
});

test('focus-bot failures report genuine remaining combo/line deficit and highest stack without changing stage goals',()=>{
  const ids=[44,58,79,86,91];
  const original=ids.map(id=>JSON.stringify(LEVELS[id-1].objective));
  const outcomes=ids.map(id=>{
    const level=LEVELS[id-1],seeds=[11,79,137,211,269,347];
    const runs=seeds.flatMap(offset=>[
      playNoviceRegular(level,31*id+offset,{tapDelayMs:260,releaseDelayMs:410,wrongEvery:5}),
      playNoviceRegular(level,31*id+offset,{tapDelayMs:380,releaseDelayMs:540,wrongEvery:3})]);
    for(const run of runs){
      assert.ok(Number.isInteger(run.goalDeficit)&&run.goalDeficit>=0);
      assert.ok(Number.isInteger(run.peakStack)&&run.peakStack>=0&&run.peakStack<=20);
      assert.ok(Number.isInteger(run.observedGoal)&&run.observedGoal>=0);
      if(run.won)assert.equal(run.goalDeficit,0,'won means the actual engine goal was met');
      if(!run.won)assert.ok(run.goalDeficit>0,'a failed bot must retain a real unmet target');
    }
    return {id,goal:level.objective.type,target:level.objective.target,wins:runs.filter(r=>r.won).length,
      meanDeficit:+(runs.reduce((n,r)=>n+r.goalDeficit,0)/runs.length).toFixed(2),
      meanPeakStack:+(runs.reduce((n,r)=>n+r.peakStack,0)/runs.length).toFixed(2)};
  });
  assert.deepEqual(ids.map(id=>JSON.stringify(LEVELS[id-1].objective)),original);
  assert.deepEqual(outcomes.slice(0,4).map(r=>r.goal),['combo','combo','combo','combo']);
  assert.equal(outcomes[4].goal,'lines');assert.equal(outcomes[4].target,12);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('FOCUS_FAILURE_REPORT '+JSON.stringify(outcomes));
});

test('new 320px thumb-swipe stress model uses actual gestures and compares without relaxing stage targets',()=>{
  const ids=[44,58,79,86,91],offsets=[11,79,137,211,269,347];
  const before=ids.map(id=>JSON.stringify(LEVELS[id-1].objective));
  const results=ids.map(id=>{
    const level=LEVELS[id-1];
    const runs=offsets.flatMap(offset=>[
      playNoviceRegular(level,31*id+offset,{tapDelayMs:260,releaseDelayMs:410,wrongEvery:5,swipeStepPx:20}),
      playNoviceRegular(level,31*id+offset,{tapDelayMs:380,releaseDelayMs:540,wrongEvery:3,swipeStepPx:20})]);
    assert.ok(runs.every(r=>r.inputMode==='swipe'&&r.swipeStepPx===20));
    assert.ok(runs.some(r=>r.swipeGestures>0),'public swipe controls must really be exercised');
    assert.ok(runs.some(r=>r.gravitySteps>0));
    return {id,goal:level.objective.type,target:level.objective.target,attempts:runs.length,wins:runs.filter(r=>r.won).length,
      swipeGestures:runs.reduce((n,r)=>n+r.swipeGestures,0),
      meanDeficit:+(runs.reduce((n,r)=>n+r.goalDeficit,0)/runs.length).toFixed(2)};
  });
  assert.deepEqual(ids.map(id=>JSON.stringify(LEVELS[id-1].objective)),before);
  assert.equal(results.reduce((n,r)=>n+r.attempts,0),60);
  assert.equal(results[4].goal,'lines');assert.equal(results[4].target,12);
  if(process.env.CRYSTAL_BALANCE_REPORT==='1')console.log('FOCUS_SWIPE_REPORT '+JSON.stringify(results));
});
