/* Crystal Kingdom offline deterministic block-puzzle logic. */
(function(root,factory){const result=factory();if(typeof module==='object'&&module.exports)module.exports=result;root.TetrisEngine=result;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const WIDTH=10, HEIGHT=20, TYPES=['I','J','L','O','S','T','Z'];
const SHAPES={I:[[0,1],[1,1],[2,1],[3,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]],O:[[1,0],[2,0],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],T:[[1,0],[0,1],[1,1],[2,1]],Z:[[0,0],[1,0],[1,1],[2,1]]};
const KICKS={
'0>1':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'1>0':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],
'1>2':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'2>1':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
'2>3':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'3>2':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
'3>0':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'0>3':[[0,0],[1,0],[1,-1],[0,2],[1,2]]};
const IKICKS={
'0>1':[[0,0],[-2,0],[1,0],[-2,1],[1,-2]],'1>0':[[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
'1>2':[[0,0],[-1,0],[2,0],[-1,-2],[2,1]],'2>1':[[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
'2>3':[[0,0],[2,0],[-1,0],[2,-1],[-1,2]],'3>2':[[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
'3>0':[[0,0],[1,0],[-2,0],[1,2],[-2,-1]],'0>3':[[0,0],[-1,0],[2,0],[-1,-2],[2,1]]};
function cells(type,rotation=0){
  if(!TYPES.includes(type))throw new RangeError('Unknown tetromino '+type);
  let p=SHAPES[type].map(a=>a.slice());if(type==='O')return p;
  for(let i=0;i<((rotation%4)+4)%4;i++)p=p.map(([x,y])=>type==='I'?[3-y,x]:[2-y,x]);
  return p;
}
function seeded(seed){let n=(Number(seed)>>>0)||0x9e3779b9;const next=()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296;};next.getState=()=>n>>>0;next.setState=value=>{n=value>>>0;};return next;}
function cloneCell(c){return c&&typeof c==='object'?{...c}:c;}
function material(c){return typeof c==='string'?c:(c&&c.type);}
function validInt(value,min,max){return Number.isSafeInteger(value)&&value>=min&&value<=max;}
function validCell(c){return c===null||(typeof c==='string'&&TYPES.includes(c))||(c&&typeof c==='object'&&!Array.isArray(c)&&TYPES.includes(c.type)&&(!('ice'in c)||[1,2].includes(c.ice))&&(!('locked'in c)||typeof c.locked==='boolean')&&(!('crystal'in c)||typeof c.crystal==='boolean')&&(!('seed'in c)||typeof c.seed==='boolean')&&(!('bloom'in c)||typeof c.bloom==='boolean')&&(!('prism'in c)||typeof c.prism==='boolean')&&(!('lit'in c)||(c.prism===true&&typeof c.lit==='boolean'))&&(!('lantern'in c)||typeof c.lantern==='boolean')&&(!('glowing'in c)||(c.lantern===true&&typeof c.glowing==='boolean'))&&(!('mirror'in c)||['slash','backslash'].includes(c.mirror))&&(!('reflected'in c)||(!!c.mirror&&typeof c.reflected==='boolean'))&&(!('well'in c)||typeof c.well==='boolean')&&(!('charged'in c)||(c.well===true&&typeof c.charged==='boolean'))&&Object.keys(c).every(k=>['type','ice','locked','crystal','seed','bloom','prism','lit','lantern','glowing','mirror','reflected','well','charged'].includes(k)));}
class TetrisEngine{
  constructor(options={}){this.seed=options.seed===undefined?Date.now():options.seed;this.startLevel=Math.max(1,Math.floor(Number(options.level)||1));this.campaignDropMs=options.campaignDropMs??null;if(this.campaignDropMs!==null&&!validInt(this.campaignDropMs,650,900))throw new RangeError('Invalid campaign gravity interval');this.objectives={...(options.objectives||{})};this.initialBoard=options.initialBoard||null;this.crystalPositions=options.crystals||null;this.random=seeded(this.seed);this.reset();}
  reset(){this.board=Array.from({length:HEIGHT},()=>Array(WIDTH).fill(null));if(this.initialBoard!==null){if(!Array.isArray(this.initialBoard)||this.initialBoard.length!==HEIGHT||this.initialBoard.some(row=>!Array.isArray(row)||row.length!==WIDTH||row.some(c=>!validCell(c))))throw new RangeError('initialBoard must be a valid 20x10 array');this.board=this.initialBoard.map(row=>row.map(cloneCell));}if(this.crystalPositions!==null){if(!Array.isArray(this.crystalPositions))throw new TypeError('crystals must be coordinates');for(const pos of this.crystalPositions){const x=Array.isArray(pos)?pos[0]:pos.x,y=Array.isArray(pos)?pos[1]:pos.y;if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=WIDTH||y<0||y>=HEIGHT)throw new RangeError('Crystal coordinate outside board');const existing=this.board[y][x];this.board[y][x]={...(typeof existing==='object'&&existing||{}),type:material(existing)||'I',crystal:true};}}this.bag=[];this.queue=[];this.active=null;this.held=null;this.holdUsed=false;this.score=0;this.lines=0;this.level=this.startLevel;this.combo=-1;this.maxCombo=0;this.backToBack=false;this.piecesPlaced=0;this.crystals=0;this.iceCleared=0;this.locksOpened=0;this.bloomsGrown=0;this.prismsLit=0;this.lanternsLit=0;this.mirrorsLit=0;this.wellsCharged=0;this.lastClear=0;this.lastAward=0;this.status='ready';this.gravityElapsed=0;this.groundElapsed=0;this.lockResets=0;this.lastRotation=false;this._fillQueue();return this.getState();}
  _fillQueue(){while(this.queue.length<7){if(!this.bag.length){this.bag=TYPES.slice();for(let i=6;i>0;i--){const j=Math.floor(this.random()*(i+1));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}this.queue.push(this.bag.shift());}}
  _spawn(type){this.active={type,x:3,y:-1,rotation:0};this.gravityElapsed=0;this.groundElapsed=0;this.lockResets=0;this.lastRotation=false;if(!this._fits(this.active)){this.active=null;this.status='lost';return false;}return true;}
  _next(){this._fillQueue();const type=this.queue.shift();this._fillQueue();return this._spawn(type);}
  start(){if(this.status==='ready'){this.status='playing';this._next();}else if(this.status==='paused')this.status='playing';return this.getState();}
  pause(){if(this.status==='playing')this.status='paused';return this.getState();}
  _fits(piece){return cells(piece.type,piece.rotation).every(([dx,dy])=>{const x=piece.x+dx,y=piece.y+dy;return x>=0&&x<WIDTH&&y<HEIGHT&&(y<0||!this.board[y][x]);});}
  _grounded(){return !!this.active&&!this._fits({...this.active,y:this.active.y+1});}
  _resetLock(){if(this._grounded()&&this.lockResets<15){this.groundElapsed=0;this.lockResets++;}}
  move(dx){if(this.status!=='playing'||!this.active||![-1,1].includes(dx))return false;const next={...this.active,x:this.active.x+dx};if(!this._fits(next))return false;this.active=next;this.lastRotation=false;this._resetLock();return true;}
  rotate(dir=1){if(this.status!=='playing'||!this.active||![-1,1].includes(dir))return false;const from=this.active.rotation,to=(from+dir+4)%4;const kicks=this.active.type==='O'?[[0,0]]:(this.active.type==='I'?IKICKS:KICKS)[`${from}>${to}`];for(const [dx,dy] of kicks){const candidate={...this.active,rotation:to,x:this.active.x+dx,y:this.active.y+dy};if(this._fits(candidate)){this.active=candidate;this.lastRotation=true;this._resetLock();return true;}}return false;}
  _dropOne(){if(!this.active)return false;const next={...this.active,y:this.active.y+1};if(!this._fits(next))return false;this.active=next;this.groundElapsed=0;return true;}
  softDrop(){if(this.status!=='playing'||!this._dropOne())return false;this.score++;this.lastRotation=false;return true;}
  hardDrop(){if(this.status!=='playing'||!this.active)return 0;let distance=0;while(this._dropOne())distance++;this.score+=distance*2;this._lock();return distance;}
  hold(){if(this.status!=='playing'||!this.active||this.holdUsed)return false;const previous=this.active.type;if(this.held){const type=this.held;this.held=previous;this._spawn(type);}else{this.held=previous;this._next();}this.holdUsed=true;return true;}
  _tSpin(){if(!this.active||this.active.type!=='T'||!this.lastRotation)return false;const cx=this.active.x+1,cy=this.active.y+1;let occupied=0;for(const dx of [-1,1])for(const dy of [-1,1]){const x=cx+dx,y=cy+dy;if(x<0||x>=WIDTH||y>=HEIGHT||(y>=0&&this.board[y][x]))occupied++;}return occupied>=3;}
  // Lantern splits into two perpendicular beams; Moon Mirror redirects precisely
  // one way according to its diagonal. Share the exact paths with Canvas.
  getLightSegments(onReach){
    const segments=[],visited=new Set();
    const cast=(startX,startY,dx,dy)=>{
      let x=startX,y=startY;
      while(x>=0&&x<WIDTH&&y>=0&&y<HEIGHT){
        const cell=this.board[y][x],key=`${x},${y},${dx},${dy}`;
        if(!cell||(typeof cell==='object'&&cell.ice)||visited.has(key))return;
        visited.add(key);
        segments.push({fromX:x-dx,fromY:y-dy,toX:x,toY:y});
        if(onReach)onReach(cell,x,y,dx,dy);
        // A dark Moon Well is a shutter, not a transparent wire. Only a
        // horizontal/vertical confluence can charge it and open the passage.
        if(typeof cell==='object'&&cell.well&&!cell.charged)return;
        if(typeof cell==='object'&&cell.lantern){
          cast(x+dy,y-dx,dy,-dx);cast(x-dy,y+dx,-dy,dx);
          return;
        }
        if(typeof cell==='object'&&cell.mirror){
          const nx=cell.mirror==='slash'?-dy:dy,ny=cell.mirror==='slash'?-dx:dx;
          cast(x+nx,y+ny,nx,ny);
          return;
        }
        x+=dx;y+=dy;
      }
    };
    for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
      const cell=this.board[y][x];
      if(!cell||typeof cell!=='object'||!cell.prism||!cell.lit)continue;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])cast(x+dx,y+dy,dx,dy);
    }
    return segments;
  }
  _unlockNearby(placed){
    const placedSet=new Set(placed.map(([x,y])=>`${x},${y}`)),bloomQueue=[];
    let echoes=0;
    const nearby=(x,y)=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]];
    const bloom=(cell,x,y)=>{if(!cell.seed)return;cell.seed=false;cell.bloom=true;this.bloomsGrown++;bloomQueue.push([x,y]);};
    for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
      const cell=this.board[y][x];
      if(!cell||typeof cell!=='object'||(!cell.locked&&!cell.seed&&!cell.prism))continue;
      if(!nearby(x,y).some(([a,b])=>placedSet.has(`${a},${b}`)))continue;
      if(cell.locked){cell.locked=false;this.locksOpened++;}
      if(cell.seed)bloom(cell,x,y);
      if(cell.prism&&!cell.lit){cell.lit=true;this.prismsLit++;}
    }
    // Trace again only when a new well opens. This allows a light chain to
    // bloom behind a freshly charged shutter in the *same* piece placement.
    // Each pass permanently charges at least one well, so this is bounded.
    for(let pass=0;pass<WIDTH*HEIGHT;pass++){
      const wellAxes=new Map();
      this.getLightSegments((cell,x,y,dx)=>{
        if(typeof cell!=='object')return;
        if(cell.locked){cell.locked=false;this.locksOpened++;}
        if(cell.seed)bloom(cell,x,y);
        if(cell.lantern&&!cell.glowing){cell.glowing=true;this.lanternsLit++;}
        if(cell.mirror&&!cell.reflected){cell.reflected=true;this.mirrorsLit++;}
        if(cell.well){const key=`${x},${y}`;if(!wellAxes.has(key))wellAxes.set(key,new Set());wellAxes.get(key).add(dx?'horizontal':'vertical');}
      });
      let opened=0;
      // Multiple horizontal hits, ice-blocked beams, or touching do not count.
      for(const [key,axes] of wellAxes){
        if(axes.size!==2)continue;
        const [x,y]=key.split(',').map(Number),well=this.board[y][x];
        if(!well.charged){well.charged=true;this.wellsCharged++;opened++;}
      }
      if(!opened)break;
    }
    // Light flows through orthogonally touching dormant seeds only; never diagonally.
    for(let i=0;i<bloomQueue.length;i++){
      for(const [x,y] of nearby(...bloomQueue[i])){
        const cell=this.board[y]?.[x];
        if(cell&&typeof cell==='object'&&cell.seed){bloom(cell,x,y);echoes++;}
      }
    }
    return echoes;
  }
  _processRows(){
    let cleared=0,collected=0;const next=[];
    for(const row of this.board){
      if(row.some(c=>!c)){next.push(row);continue;}
      // Ice is a real two-hit obstacle: the entire filled row remains after a first hit.
      // A later piece lock may hit the same complete row again.
      const ice=row.filter(c=>c&&typeof c==='object'&&Number(c.ice)>0);
      if(ice.some(c=>c.ice>1)){
        for(const c of ice)c.ice--;
        next.push(row);
        continue;
      }
      // Locked cells cannot be removed before being unlocked by adjacent placement.
      if(row.some(c=>c&&typeof c==='object'&&c.locked)){next.push(row);continue;}
      collected+=row.filter(c=>c&&typeof c==='object'&&c.crystal).length;
      this.iceCleared+=row.filter(c=>c&&typeof c==='object'&&Number(c.ice)>0).length;
      cleared++;
    }
    while(next.length<HEIGHT)next.unshift(Array(WIDTH).fill(null));
    this.board=next;this.crystals+=collected;return cleared;
  }
  _lock(){
    if(!this.active)return;
    const tspin=this._tSpin(), placed=[];let above=false;
    for(const [dx,dy] of cells(this.active.type,this.active.rotation)){
      const x=this.active.x+dx,y=this.active.y+dy;
      if(y<0)above=true;else{this.board[y][x]=this.active.type;placed.push([x,y]);}
    }
    const echoBonus=this._unlockNearby(placed)*75;
    this.score+=echoBonus;
    this.piecesPlaced++;
    const count=this._processRows();this.lastClear=count;this.lines+=count;
    this.level=this.startLevel+Math.floor(this.lines/10);
    if(count)this.combo++;else this.combo=-1;
    this.maxCombo=Math.max(this.maxCombo,this.combo);
    const awards=tspin?[400,800,1200,1600]:[0,100,300,500,800];
    const difficult=(tspin&&count>0)||count===4;
    let award=(awards[count]||0)*this.level;
    if(difficult&&this.backToBack)award=Math.floor(award*1.5);
    if(count&&this.combo>0)award+=50*this.combo*this.level;
    this.score+=award;this.lastAward=award+echoBonus;if(count)this.backToBack=difficult;
    this.active=null;
    if(above)this.status='lost';
    else if(this.objectiveCompleted())this.status='won';
    else{this.holdUsed=false;this._next();}
  }
  objectiveCompleted(){const values={targetLines:this.lines,targetScore:this.score,targetPieces:this.piecesPlaced,targetCombo:this.maxCombo,targetCrystals:this.crystals,targetIce:this.iceCleared,targetLocked:this.locksOpened,targetUnlocks:this.locksOpened,targetBlooms:this.bloomsGrown,targetPrisms:this.prismsLit,targetLanterns:this.lanternsLit,targetMirrors:this.mirrorsLit,targetWells:this.wellsCharged};const keys=Object.keys(values).filter(key=>Number(this.objectives[key])>0);return keys.length>0&&keys.every(key=>values[key]>=Number(this.objectives[key]));}
  tick(ms=16){if(this.status!=='playing'||!this.active)return;const delta=Math.max(0,Math.min(1000,Number(ms)||0)),interval=this.campaignDropMs??Math.max(55,900*Math.pow(.81,this.level-1));this.gravityElapsed+=delta;while(this.gravityElapsed>=interval&&this.active){this.gravityElapsed-=interval;if(!this._dropOne())break;}if(this._grounded()){this.groundElapsed+=delta;if(this.groundElapsed>=500)this._lock();}else this.groundElapsed=0;}
  ghostY(){if(!this.active)return null;const p={...this.active};while(this._fits({...p,y:p.y+1}))p.y++;return p.y;}
  exportCheckpoint(){
    return {version:1,seed:this.seed,startLevel:this.startLevel,objectives:{...this.objectives},
      randomState:this.random.getState(),board:this.board.map(row=>row.map(cloneCell)),
      active:this.active?{...this.active}:null,bag:this.bag.slice(),queue:this.queue.slice(),
      held:this.held,holdUsed:this.holdUsed,score:this.score,lines:this.lines,level:this.level,
      combo:this.combo,maxCombo:this.maxCombo,backToBack:this.backToBack,
      piecesPlaced:this.piecesPlaced,crystals:this.crystals,iceCleared:this.iceCleared,locksOpened:this.locksOpened,bloomsGrown:this.bloomsGrown,prismsLit:this.prismsLit,lanternsLit:this.lanternsLit,mirrorsLit:this.mirrorsLit,wellsCharged:this.wellsCharged,
      lastClear:this.lastClear,lastAward:this.lastAward,status:this.status,
      gravityElapsed:this.gravityElapsed,groundElapsed:this.groundElapsed,lockResets:this.lockResets,lastRotation:this.lastRotation};
  }
  restoreCheckpoint(cp,{allowWon=false,campaignDropMs=null}={}){
    const fail=()=>{throw new Error('Invalid game checkpoint');};
    const obj=cp&&typeof cp==='object'&&!Array.isArray(cp);
    if(!obj||cp.version!==1||!validInt(cp.seed,0,Number.MAX_SAFE_INTEGER)||!validInt(cp.startLevel,1,30)||!validInt(cp.randomState,1,0xffffffff))fail();
    if(!cp.objectives||typeof cp.objectives!=='object'||Array.isArray(cp.objectives)||Object.entries(cp.objectives).some(([k,v])=>!['targetLines','targetScore','targetPieces','targetCombo','targetCrystals','targetIce','targetLocked','targetUnlocks','targetBlooms','targetPrisms','targetLanterns','targetMirrors','targetWells'].includes(k)||!validInt(v,1,10000000)))fail();
    if(!Array.isArray(cp.board)||cp.board.length!==HEIGHT||cp.board.some(row=>!Array.isArray(row)||row.length!==WIDTH||row.some(c=>!validCell(c))))fail();
    if(!Array.isArray(cp.bag)||cp.bag.length>7||cp.bag.some(t=>!TYPES.includes(t))||new Set(cp.bag).size!==cp.bag.length||!Array.isArray(cp.queue)||cp.queue.length!==7||cp.queue.some(t=>!TYPES.includes(t)))fail();
    const terminal=allowWon&&cp.status==='won';
    if(terminal?cp.active!==null:(!cp.active||!TYPES.includes(cp.active.type)||!validInt(cp.active.rotation,0,3)||!validInt(cp.active.x,-3,9)||!validInt(cp.active.y,-4,19)||!['playing','paused'].includes(cp.status)))fail();
    if(cp.held!==null&&!TYPES.includes(cp.held))fail();
    if(['holdUsed','backToBack','lastRotation'].some(k=>typeof cp[k]!=='boolean'))fail();
    if(['score','lines','level','maxCombo','piecesPlaced','crystals','iceCleared','locksOpened','lastClear','lastAward','lockResets'].some(k=>!validInt(cp[k],0,100000000))||!validInt(cp.bloomsGrown??0,0,100000000)||!validInt(cp.prismsLit??0,0,100000000)||!validInt(cp.lanternsLit??0,0,100000000)||!validInt(cp.mirrorsLit??0,0,100000000)||!validInt(cp.wellsCharged??0,0,100000000)||!validInt(cp.combo,-1,10000000)||cp.lockResets>15)fail();
    if(['gravityElapsed','groundElapsed'].some(k=>typeof cp[k]!=='number'||!Number.isFinite(cp[k])||cp[k]<0||cp[k]>1000))fail();
    const candidate=new TetrisEngine({seed:cp.seed,level:cp.startLevel,objectives:cp.objectives,campaignDropMs});
    candidate.board=cp.board.map(row=>row.map(cloneCell));candidate.active=terminal?null:{...cp.active};
    if(!terminal&&!candidate._fits(candidate.active))fail();
    candidate.bag=cp.bag.slice();candidate.queue=cp.queue.slice();candidate.random.setState(cp.randomState);
    for(const k of ['held','holdUsed','score','lines','level','combo','maxCombo','backToBack','piecesPlaced','crystals','iceCleared','locksOpened','lastClear','lastAward','status','gravityElapsed','groundElapsed','lockResets','lastRotation'])candidate[k]=cp[k];
    candidate.bloomsGrown=cp.bloomsGrown??0;candidate.prismsLit=cp.prismsLit??0;candidate.lanternsLit=cp.lanternsLit??0;candidate.mirrorsLit=cp.mirrorsLit??0;candidate.wellsCharged=cp.wellsCharged??0;
    if(terminal&&!candidate.objectiveCompleted())fail();
    Object.assign(this,candidate);
    return this.getState();
  }
  static fromCheckpoint(cp,options){const engine=new TetrisEngine();engine.restoreCheckpoint(cp,options);return engine;}
  getState(){return{width:WIDTH,height:HEIGHT,board:this.board.map(row=>row.map(cloneCell)),active:this.active?{...this.active}:null,activeCells:this.active?cells(this.active.type,this.active.rotation).map(([x,y])=>[x+this.active.x,y+this.active.y]):[],ghostY:this.ghostY(),hold:this.held,held:this.held,next:this.queue.slice(0,5),canHold:this.status==='playing'&&!this.holdUsed,score:this.score,lines:this.lines,level:this.level,combo:this.combo,maxCombo:this.maxCombo,backToBack:this.backToBack,crystals:this.crystals,crystalsCollected:this.crystals,iceCleared:this.iceCleared,iceBroken:this.iceCleared,locksOpened:this.locksOpened,bloomsGrown:this.bloomsGrown,prismsLit:this.prismsLit,lanternsLit:this.lanternsLit,mirrorsLit:this.mirrorsLit,wellsCharged:this.wellsCharged,piecesPlaced:this.piecesPlaced,lastClear:this.lastClear,lastAward:this.lastAward,status:this.status,objectives:{...this.objectives}};}
  static cells(type,rotation=0){return cells(type,rotation);}
}
return TetrisEngine;
});
