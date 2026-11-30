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
function seeded(seed){let n=(Number(seed)>>>0)||0x9e3779b9;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296;};}
function cloneCell(c){return c&&typeof c==='object'?{...c}:c;}
function material(c){return typeof c==='string'?c:(c&&c.type);}
class TetrisEngine{
  constructor(options={}){this.seed=options.seed===undefined?Date.now():options.seed;this.startLevel=Math.max(1,Math.floor(Number(options.level)||1));this.objectives={...(options.objectives||{})};this.initialBoard=options.initialBoard||null;this.crystalPositions=options.crystals||null;this.random=seeded(this.seed);this.reset();}
  reset(){this.board=Array.from({length:HEIGHT},()=>Array(WIDTH).fill(null));if(this.initialBoard!==null){if(!Array.isArray(this.initialBoard)||this.initialBoard.length!==HEIGHT||this.initialBoard.some(row=>!Array.isArray(row)||row.length!==WIDTH||row.some(c=>c!==null&&typeof c!=='string'&&(typeof c!=='object'||!c||!TYPES.includes(c.type)))))throw new RangeError('initialBoard must be a valid 20x10 array');this.board=this.initialBoard.map(row=>row.map(cloneCell));}if(this.crystalPositions!==null){if(!Array.isArray(this.crystalPositions))throw new TypeError('crystals must be coordinates');for(const pos of this.crystalPositions){const x=Array.isArray(pos)?pos[0]:pos.x,y=Array.isArray(pos)?pos[1]:pos.y;if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=WIDTH||y<0||y>=HEIGHT)throw new RangeError('Crystal coordinate outside board');const existing=this.board[y][x];this.board[y][x]={...(typeof existing==='object'&&existing||{}),type:material(existing)||'I',crystal:true};}}this.bag=[];this.queue=[];this.active=null;this.held=null;this.holdUsed=false;this.score=0;this.lines=0;this.level=this.startLevel;this.combo=-1;this.maxCombo=0;this.backToBack=false;this.piecesPlaced=0;this.crystals=0;this.iceCleared=0;this.locksOpened=0;this.lastClear=0;this.lastAward=0;this.status='ready';this.gravityElapsed=0;this.groundElapsed=0;this.lockResets=0;this.lastRotation=false;this._fillQueue();return this.getState();}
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
  _unlockNearby(placed){const placedSet=new Set(placed.map(([x,y])=>`${x},${y}`));for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){const cell=this.board[y][x];if(!cell||typeof cell!=='object'||!cell.locked)continue;const adjacent=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]];if(adjacent.some(([a,b])=>placedSet.has(`${a},${b}`))){cell.locked=false;this.locksOpened++;}}}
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
    this._unlockNearby(placed);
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
    this.score+=award;this.lastAward=award;if(count)this.backToBack=difficult;
    this.active=null;
    if(above)this.status='lost';
    else if(this.objectiveCompleted())this.status='won';
    else{this.holdUsed=false;this._next();}
  }
  objectiveCompleted(){const values={targetLines:this.lines,targetScore:this.score,targetPieces:this.piecesPlaced,targetCombo:this.maxCombo,targetCrystals:this.crystals,targetIce:this.iceCleared,targetLocked:this.locksOpened,targetUnlocks:this.locksOpened};const keys=Object.keys(values).filter(key=>Number(this.objectives[key])>0);return keys.length>0&&keys.every(key=>values[key]>=Number(this.objectives[key]));}
  tick(ms=16){if(this.status!=='playing'||!this.active)return;const delta=Math.max(0,Math.min(1000,Number(ms)||0)),interval=Math.max(55,900*Math.pow(.81,this.level-1));this.gravityElapsed+=delta;while(this.gravityElapsed>=interval&&this.active){this.gravityElapsed-=interval;if(!this._dropOne())break;}if(this._grounded()){this.groundElapsed+=delta;if(this.groundElapsed>=500)this._lock();}else this.groundElapsed=0;}
  ghostY(){if(!this.active)return null;const p={...this.active};while(this._fits({...p,y:p.y+1}))p.y++;return p.y;}
  getState(){return{width:WIDTH,height:HEIGHT,board:this.board.map(row=>row.map(cloneCell)),active:this.active?{...this.active}:null,activeCells:this.active?cells(this.active.type,this.active.rotation).map(([x,y])=>[x+this.active.x,y+this.active.y]):[],ghostY:this.ghostY(),hold:this.held,held:this.held,next:this.queue.slice(0,5),canHold:this.status==='playing'&&!this.holdUsed,score:this.score,lines:this.lines,level:this.level,combo:this.combo,maxCombo:this.maxCombo,backToBack:this.backToBack,crystals:this.crystals,crystalsCollected:this.crystals,iceCleared:this.iceCleared,iceBroken:this.iceCleared,locksOpened:this.locksOpened,piecesPlaced:this.piecesPlaced,lastClear:this.lastClear,lastAward:this.lastAward,status:this.status,objectives:{...this.objectives}};}
  static cells(type,rotation=0){return cells(type,rotation);}
}
return TetrisEngine;
});
