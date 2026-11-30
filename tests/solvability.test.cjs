const test=require('node:test');
const assert=require('node:assert/strict');
const Engine=require('../app/src/main/assets/js/engine.js');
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
