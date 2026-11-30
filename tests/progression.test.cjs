const {test}=require('node:test');
const assert=require('node:assert/strict');
const {ProgressionStore,LEVELS,REGIONS,createLevelSetup}=require('../app/src/main/assets/js/progression.js');
const Engine=require('../app/src/main/assets/js/engine.js');
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const make=(s=storage())=>new ProgressionStore({storage:s,now:()=>new Date('2026-11-30T12:00:00Z')});
const win=l=>({score:100000,lines:40,combo:20,maxCombo:20,crystals:20,ice:20,locked:20,blooms:20});

test('100 levels in five regions with varied escalating objectives',()=>{
  assert.equal(LEVELS.length,100); assert.equal(REGIONS.length,5);
  assert.deepEqual(LEVELS.map(l=>l.id),Array.from({length:100},(_,i)=>i+1));
  for(const r of REGIONS)assert.equal(LEVELS.filter(l=>l.regionId===r.id).length,20);
  for(const type of ['lines','score','combo','crystals','ice','locked','bloom'])assert.ok(LEVELS.some(l=>l.objective.type===type),type);
});
test('new mechanics arrive in teachable chapters, not during first tutorial',()=>{
  const first=type=>LEVELS.find(l=>l.objective.type===type)?.id;
  assert.ok(LEVELS.slice(0,8).every(l=>['lines','score'].includes(l.objective.type)));
  assert.equal(first('combo'),9);
  assert.equal(first('crystals'),15);
  assert.equal(first('locked'),25);
  assert.equal(first('ice'),35);
  assert.equal(first('bloom'),55);
  for(const type of ['combo','crystals','locked','ice','bloom'])assert.match(LEVELS[first(type)-1].tutorial||'',/./);
});
test('late combo difficulty stays fair and the 100th level has a clearable finale',()=>{
  assert.ok(LEVELS.filter(l=>l.objective.type==='combo').every(l=>l.objective.target<=2));
  assert.equal(LEVELS[99].objective.type,'lines');
  assert.equal(LEVELS[71].objective.target,1,'region-four midpoint needs a breather');
  assert.equal(LEVELS[92].objective.target,1,'region-five midpoint needs a breather');
});
test('light-chain puzzle opens in the fourth region with a genuine four-seed objective',()=>{
  const level=LEVELS[75],setup=createLevelSetup(level);
  assert.equal(level.objective.type,'bloom');
  assert.equal(level.objective.target,4);
  assert.equal(setup.initialBoard.flat().filter(cell=>cell?.seed).length,4);
  assert.match(level.tutorial,/zincir/i);
});
test('all 100 goals are tied to actual bounded game fixtures',()=>{
  for(const level of LEVELS){
    const setup=createLevelSetup(level),o=level.objective;
    assert.equal(setup.initialBoard.length,20);
    assert.ok(setup.initialBoard.every(row=>row.length===10));
    assert.ok(setup.initialBoard.slice(0,17).every(row=>row.every(x=>!x)),'spawn must remain clear');
    const key={lines:'targetLines',score:'targetScore',combo:'targetCombo',crystals:'targetCrystals',ice:'targetIce',locked:'targetUnlocks',bloom:'targetBlooms'}[o.type];
    assert.equal(setup.objectives[key],o.target);
    const cells=setup.initialBoard.flat();
    const available={crystals:setup.crystals.length,ice:cells.filter(c=>c?.ice).length,locked:cells.filter(c=>c?.locked).length,bloom:cells.filter(c=>c?.seed).length}[o.type];
    if(available!==undefined)assert.ok(o.target<=available,`level ${level.id} missing ${o.type} targets`);
    assert.ok(level.gravityLevel<=10,`level ${level.id} too fast for relaxed mobile gameplay`);
  }
});
test('every crystal, ice, lock and sprout stage is beatable through real engine placements',()=>{
  for(const l of LEVELS.filter(l=>['crystals','ice','locked','bloom'].includes(l.objective.type))){
    const e=new Engine({seed:17,level:l.gravityLevel,...createLevelSetup(l)});
    e.start();e._spawn('O');e.active.x=3;e.hardDrop();
    if(l.objective.type==='ice'){
      assert.equal(e.status,'playing',`ice ${l.id} should need a second impact`);
      e._spawn('O');e.active.x=3;e.hardDrop();
    }
    assert.equal(e.status,'won',`${l.objective.type} level ${l.id} must have a real completion path`);
  }
});
test('untouched special cells never award goal progress',()=>{
  for(const l of LEVELS.filter(l=>['crystals','ice','locked','bloom'].includes(l.objective.type))){
    const e=new Engine({seed:19,...createLevelSetup(l)});e.start();e._spawn('O');e.active.x=0;e.hardDrop();
    assert.equal(e.status,'playing',`special level ${l.id} must not auto-complete`);
  }
});
test('special stages can be won using public controls with twelve real seven-bag seeds',()=>{
  for(const l of LEVELS.filter(l=>['crystals','ice','locked','bloom'].includes(l.objective.type))){
    for(const seed of [1,19,59,101,149,191,223,257,307,353,401,2026]){
      const e=new Engine({seed,level:l.gravityLevel,...createLevelSetup(l)});
      e.start();
      for(let step=0;step<9&&e.status==='playing';step++){
        if(e.active.type!=='O')while(e.move(-1)){}
        e.hardDrop();
      }
      assert.equal(e.status,'won',`level ${l.id}, seed ${seed} must be solvable with normal controls`);
    }
  }
});
test('five named finales have distinct regional identities',()=>{
  assert.deepEqual(LEVELS.filter(l=>l.id%20===0).map(l=>l.name),
    ['Çiçeklerin Yemini','Köklerdeki Kristal','Bulut Tahtı','Yıldızların Rotası','Ayışığı Tacı']);
});
test('locked and unfinished levels never award currency',()=>{
  const p=make();assert.equal(p.completeLevel(2,win(LEVELS[1])).reason,'locked');
  assert.equal(p.completeLevel(1,{}).reason,'goal');assert.equal(p.state.coins,0);
});
test('first clear rewards once, replays can improve stars',()=>{
  const p=make(),l=LEVELS[0];
  assert.equal(p.completeLevel(1,win(l)).ok,true);assert.equal(p.getUnlockedLevel(),2);
  const balance=p.state.coins;assert.equal(p.completeLevel(1,win(l)).firstClear,false);
  assert.equal(p.state.coins,balance);
});
test('100 levels can be cleared sequentially to unlock all regions',()=>{
  const p=make(); for(const l of LEVELS)assert.equal(p.completeLevel(l.id,win(l)).ok,true,`level ${l.id}`);
  assert.equal(p.getRegionInfo().every(r=>r.unlocked),true);
  assert.equal(p.state.completed[100].stars,3);
});
test('region upgrades require unlock and coins, charge only once',()=>{
  const p=make();assert.equal(p.build('crystal-forest').reason,'locked');
  assert.equal(p.build('royal-garden').reason,'coins');
  p.state.coins=250;assert.equal(p.build('royal-garden',2).reason,'order');
  assert.equal(p.build('royal-garden',1).ok,true);
  assert.equal(p.state.coins,200);assert.equal(p.build('royal-garden',1).reason,'order');
});
test('daily quest claim once and restart persistence',()=>{
  const s=storage(),p=make(s);p.completeLevel(1,win(LEVELS[0]));p.completeLevel(1,win(LEVELS[0]));
  assert.equal(p.claimDailyQuest('play'),true);assert.equal(p.claimDailyQuest('play'),false);
  assert.equal(make(s).getDailyQuests().find(q=>q.id==='play').claimed,true);
});
test('export and import round-trip, corrupt input cannot replace valid save',()=>{
  const p=make();p.completeLevel(1,win(LEVELS[0]));const q=make();q.importSave(p.exportSave());
  assert.equal(q.state.completed[1].stars,3);const before=JSON.stringify(q.state);
  assert.throws(()=>q.importSave('{"format":"crystal-kingdom","state":{"version":999}}'));
  assert.equal(JSON.stringify(q.state),before);
});
test('invalid persisted records cannot corrupt safe defaults',()=>{
  const s=storage();s.setItem('crystal-kingdom-save-v1','{"version":1,"completed":{"-4":{"stars":3}}}');
  const p=make(s);assert.ok(p.loadError);assert.equal(p.getUnlockedLevel(),1);
});
