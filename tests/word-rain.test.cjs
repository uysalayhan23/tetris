const test=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');

function place(game,column){
  let active=game.getState().active;
  while(active.x!==column){
    assert.equal(game.move(Math.sign(column-active.x)),true,'the letter should be horizontally steerable');
    active=game.getState().active;
  }
  return game.hardDrop();
}

test('Moon Lantern teaches with three graduated Unicode-safe hints, never touching a game checkpoint',()=>{
  for(const [word,first,ends] of [
    ['CAT','C ▢ ▢','C ▢ T'],
    ['GÜL','G ▢ ▢','G ▢ L'],
    ['KELEBEK','K ▢ ▢ ▢ ▢ ▢ ▢','K ▢ ▢ ▢ ▢ ▢ K'],
    ['İĞNE','İ ▢ ▢ ▢','İ ▢ ▢ E']
  ]){
    assert.equal(Words.hintPattern(word,0),[...word].map(()=>'▢').join(' '));
    assert.equal(Words.hintPattern(word,1),first);
    assert.equal(Words.hintPattern(word,2),ends);
    assert.equal(Words.hintPattern(word,3),word);
  }
  for(const invalid of [-1,4,NaN,1.1])assert.throws(()=>Words.hintPattern('CAT',invalid),/hint/i);
  assert.throws(()=>Words.hintPattern('',2),/hint/i);
  const game=Words.create({language:'tr',stage:1}),before=JSON.stringify(game.toCheckpoint());
  Words.hintPattern(game.getState().target.word,3);
  assert.equal(JSON.stringify(game.toCheckpoint()),before,'hint UI must not persist any learning or answer field');
});

test('Moon Word Bridge reveals only a real unfinished CAT prefix and yields to a full Moon Bloom',()=>{
  const g=Words.create({language:'en',stage:1,queue:['C','A','T']});
  place(g,0);
  assert.equal(g.getState().bridgePreview,null,'one letter is not a meaningful scaffold');
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  const checkpoint=JSON.stringify(g.toCheckpoint());
  assert.deepEqual(g.getState().bridgePreview,{row:11,column:1,orientation:'horizontal',part:'prefix',filled:2,total:3,cells:[[0,11],[1,11]]});
  assert.equal(JSON.stringify(g.toCheckpoint()),checkpoint,'the bridge must be a read-only, unsaved optical forecast');
  assert.equal(Object.hasOwn(g.toCheckpoint(),'bridgePreview'),false);
  g.hardDrop();
  assert.equal(g.getState().wordsSolved,0,'a partial scaffold cannot grant a word or score');
  while(g.getState().active.x>2)assert.equal(g.move(-1),true);
  assert.equal(g.getState().bridgePreview,null,'a complete word must use the honest Moon Bloom instead');
  assert.equal(g.getState().wordPreview.orientation,'horizontal');
  assert.equal(g.hardDrop().word,'CAT');
});

test('Moon Word Bridge teaches actual Turkish bottom-up suffixes and longer English prefixes',()=>{
  const tr=Words.create({language:'tr',stage:1,queue:['L','A','B']});
  place(tr,2);
  assert.equal(tr.move(-1),true);
  assert.deepEqual(tr.getState().bridgePreview,{row:10,column:2,orientation:'vertical',part:'suffix',filled:2,total:3,cells:[[2,10],[2,11]]},'AL must be recognized as the bottom-up suffix of BAL');
  assert.equal(tr.getState().wordsSolved,0);
  tr.hardDrop();
  assert.equal(tr.move(-1),true);
  assert.equal(tr.getState().bridgePreview,null,'a valid vertical BAL should be the full bloom');
  assert.equal(tr.getState().wordPreview.orientation,'vertical');
  const en=Words.create({language:'en',stage:3,queue:['A','P','P']});
  place(en,0);place(en,1);assert.equal(en.move(-1),true);
  assert.deepEqual(en.getState().bridgePreview,{row:11,column:2,orientation:'horizontal',part:'prefix',filled:3,total:5,cells:[[0,11],[1,11],[2,11]]},'a longer word must show honest three-of-five progress');
});

test('Twin Moon Bridge reveals two real unfinished CAT paths sharing one falling A',()=>{
  const g=Words.create({language:'en',stage:1,queue:['T','T','C','A']});
  place(g,1);place(g,0);place(g,0);
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  const checkpoint=JSON.stringify(g.toCheckpoint()),before=g.getState();
  assert.equal(before.wordPreview,null,'two genuine partial paths are not a full word');
  assert.deepEqual(before.bridgePreview,{
    row:10,column:1,orientation:'cross',part:'cross',filled:2,total:3,
    cells:[[0,10],[1,10],[1,11]],
    paths:{horizontal:[[0,10],[1,10]],vertical:[[1,10],[1,11]]},
    parts:{horizontal:'prefix',vertical:'suffix'}
  });
  assert.equal(JSON.stringify(g.toCheckpoint()),checkpoint,'the second optical path cannot alter a save');
  assert.equal(Object.hasOwn(g.toCheckpoint(),'bridgePreview'),false);
  assert.equal(g.hardDrop().type,'placed','a dual scaffold must not falsely clear the target');
  assert.equal(g.getState().wordsSolved,0);
  assert.equal(g.getState().score,0,'partial crossing grants no score or learning shortcut');
});

test('Twin Moon Bridge accepts real Turkish BAL crossroads while rejecting a false perpendicular axis',()=>{
  const tr=Words.create({language:'tr',stage:1,queue:['L','L','B','A']});
  place(tr,1);place(tr,0);place(tr,0);while(tr.getState().active.x>1)assert.equal(tr.move(-1),true);
  const result=tr.getState().bridgePreview;
  assert.equal(result.orientation,'cross');
  assert.deepEqual(result.parts,{horizontal:'prefix',vertical:'suffix'});
  assert.deepEqual(result.cells,[[0,10],[1,10],[1,11]],'BA and AL intersect only at the real landing A');
  assert.equal(tr.getState().target.word,'BAL');
  const wrong=Words.create({language:'en',stage:1,queue:['C','T','C','A']});
  place(wrong,1);place(wrong,0);place(wrong,0);while(wrong.getState().active.x>1)assert.equal(wrong.move(-1),true);
  assert.deepEqual(wrong.getState().bridgePreview,{
    row:10,column:1,orientation:'horizontal',part:'prefix',filled:2,total:3,cells:[[0,10],[1,10]]
  },'a valid horizontal CA plus a wrong vertical AC must never fake a twin path');
  const forged={...wrong.toCheckpoint(),bridgePreview:result};
  assert.notEqual(Words.fromCheckpoint(forged).getState().bridgePreview?.orientation,'cross');
});

test('Moon Prism Loom previews unequal-length APPLE cross beams only at the real falling-letter join',()=>{
  const g=Words.create({language:'en',stage:3,queue:['P','P','P','P','P','A']});
  place(g,0);place(g,0);place(g,1);place(g,1);place(g,1);
  while(g.getState().active.x>0)assert.equal(g.move(-1),true);
  const checkpoint=JSON.stringify(g.toCheckpoint()),before=g.getState();
  assert.equal(before.wordPreview,null,'a 3+2 optical loom is not a finished 5-letter word');
  assert.deepEqual(before.bridgePreview,{
    row:9,column:0,orientation:'cross',part:'cross',filled:3,total:5,
    cells:[[0,9],[1,9],[0,10],[0,11]],
    paths:{horizontal:[[0,9],[1,9]],vertical:[[0,9],[0,10],[0,11]]},
    parts:{horizontal:'prefix',vertical:'prefix'},axisFilled:{horizontal:2,vertical:3}
  });
  assert.equal(JSON.stringify(g.toCheckpoint()),checkpoint,'unsaved educational overlays cannot mutate SRS');
  assert.equal(g.getState().score,0);
  assert.equal(g.hardDrop().type,'placed');
  assert.equal(g.getState().wordsSolved,0,'a partial loom cannot clear, grant coins or invent mastery');
});

test('negative: Moon Prism Loom shows one truthful axis when an APPLE perpendicular bridge is incomplete',()=>{
  const g=Words.create({language:'en',stage:3,queue:['P','P','P','P','A']});
  place(g,0);place(g,0);place(g,1);place(g,1);
  while(g.getState().active.x>0)assert.equal(g.move(-1),true);
  assert.deepEqual(g.getState().bridgePreview,{
    row:9,column:0,orientation:'vertical',part:'prefix',filled:3,total:5,
    cells:[[0,9],[0,10],[0,11]]
  },'a landing without the horizontal P at row 9 must not fake a cross');
  const saved=g.toCheckpoint();
  assert.equal(Words.fromCheckpoint({...saved,bridgePreview:{orientation:'cross',axisFilled:{horizontal:5,vertical:5}}}).getState().bridgePreview?.orientation,'vertical');
});

test('Moon Prism Loom respects Turkish dotted İ in two different genuine KİTAP beams',()=>{
  const g=Words.create({language:'tr',stage:3,practiceWord:'KİTAP',queue:['T','İ','İ','İ','İ','K']});
  place(g,0);place(g,0);place(g,1);place(g,1);place(g,1);
  while(g.getState().active.x>0)assert.equal(g.move(-1),true);
  const preview=g.getState().bridgePreview;
  assert.equal(preview.orientation,'cross');
  assert.deepEqual(preview.axisFilled,{horizontal:2,vertical:3});
  assert.deepEqual(preview.paths.horizontal,[[0,9],[1,9]]);
  assert.deepEqual(preview.paths.vertical,[[0,9],[0,10],[0,11]]);
  assert.equal(g.getState().target.word,'KİTAP');
  assert.equal(g.getState().wordsSolved,0);
});

test('Moon Sequence projects two real ordered CAT drops and a reachable second-column bloom without awarding progress',()=>{
  const g=Words.create({language:'en',stage:1,queue:['C','A','T']});
  place(g,0);
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  const before=JSON.stringify(g.toCheckpoint()),s=g.getState();
  assert.deepEqual(s.sequencePreview,{row:11,column:1,nextRow:11,nextColumn:2,filled:3,total:3,orientation:'horizontal',complete:true});
  assert.equal(JSON.stringify(g.toCheckpoint()),before,'two-step forecast must not touch saved moves, score or SRS');
  assert.equal(g.getState().score,0);
  assert.equal(g.hardDrop().type,'placed');
  while(g.getState().active.x>2)assert.equal(g.move(-1),true);
  assert.equal(g.getState().wordPreview.orientation,'horizontal','the predicted second move must be playable with real controls');
  assert.equal(g.hardDrop().word,'CAT');
});

test('Moon Sequence extends genuine English and accented Turkish long-word paths one move at a time',()=>{
  const en=Words.create({language:'en',stage:3,queue:['A','P','P','L','E']});
  place(en,0);place(en,1);
  while(en.getState().active.x>2)assert.equal(en.move(-1),true);
  assert.deepEqual(en.getState().sequencePreview,{row:11,column:2,nextRow:11,nextColumn:3,filled:4,total:5,orientation:'horizontal',complete:false});
  en.hardDrop();while(en.getState().active.x>3)assert.equal(en.move(-1),true);
  assert.equal(en.getState().bridgePreview.filled,4);
  const tr=Words.create({language:'tr',stage:3,practiceWord:'KİTAP',queue:['K','İ','T','A','P']});
  place(tr,0);
  while(tr.getState().active.x>1)assert.equal(tr.move(-1),true);
  assert.deepEqual(tr.getState().sequencePreview,{row:11,column:1,nextRow:11,nextColumn:2,filled:3,total:5,orientation:'horizontal',complete:false});
  assert.equal(tr.getState().target.word,'KİTAP');
});

test('Twin Moon Route offers two honest CAT completion lanes and both resolve with real controls',()=>{
  const g=Words.create({language:'en',stage:1,queue:['T','T','T','T','A','C']});
  place(g,2);place(g,2);place(g,1);place(g,0);
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  const before=JSON.stringify(g.toCheckpoint()),state=g.getState();
  assert.equal(state.bridgePreview.orientation,'cross');
  assert.equal(state.sequencePreview?.complete,true);
  assert.deepEqual(state.sequencePreview?.choices,[
    {column:1,row:9,orientation:'vertical',filled:3,complete:true},
    {column:0,row:10,orientation:'horizontal',filled:3,complete:true}
  ],'two separate reachable lanes must each finish the same word');
  assert.equal(JSON.stringify(g.toCheckpoint()),before,'branching advice is purely read-only');
  g.hardDrop();const afterFirst=g.toCheckpoint();
  for(const choice of state.sequencePreview.choices){
    const fork=Words.fromCheckpoint(afterFirst);
    place(fork,choice.column);
    assert.equal(fork.getState().wordsSolved,1,'either branch must truly solve CAT');
    assert.equal(fork.getState().score>0,true);
  }
  assert.equal(Object.hasOwn(afterFirst,'sequencePreview'),false,'branch hints cannot enter v1/v2 records');
});

test('Twin Moon Route works for genuine Turkish BAL crossword without revealing the answer',()=>{
  const g=Words.create({language:'tr',stage:1,queue:['L','L','L','L','A','B']});
  place(g,2);place(g,2);place(g,1);place(g,0);
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  const routes=g.getState().sequencePreview?.choices;
  assert.deepEqual(routes?.map(choice=>[choice.column,choice.orientation]),[[1,'vertical'],[0,'horizontal']]);
  assert.equal(g.getState().target.word,'BAL');
  g.hardDrop();
  const safe=g.toCheckpoint();
  for(const route of routes){
    const fork=Words.fromCheckpoint(safe);
    place(fork,route.column);
    assert.equal(fork.getState().wordsSolved,1,'both Turkish lanes must clear BAL');
  }
});

test('negative: Twin Moon Route never invents two routes from the wrong next letter or forged save fields',()=>{
  const g=Words.create({language:'en',stage:1,queue:['T','T','T','T','A','T']});
  place(g,2);place(g,2);place(g,1);place(g,0);
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  assert.equal(g.getState().bridgePreview?.orientation,'cross');
  assert.equal(g.getState().sequencePreview?.choices,undefined,'T must not fake the next C');
  const forged={...g.toCheckpoint(),sequencePreview:{complete:true,choices:[{column:0,row:10,complete:true}]}};
  assert.equal(Words.fromCheckpoint(forged).getState().sequencePreview?.choices,undefined,'imports must recompute all optical branches');
});

test('Moon Constellation projects three truly playable APPLE drops without giving early rewards',()=>{
  const g=Words.create({language:'en',stage:3,queue:['A','P','P','L','E']});
  place(g,0);place(g,1);
  while(g.getState().active.x>2)assert.equal(g.move(-1),true);
  const prior=JSON.stringify(g.toCheckpoint()),s=g.getState();
  assert.deepEqual(s.chainPreview,{
    row:11,column:2,nextRow:11,nextColumn:3,lastRow:11,lastColumn:4,
    filled:5,total:5,orientation:'horizontal',complete:true
  });
  assert.equal(JSON.stringify(g.toCheckpoint()),prior,'third-drop calculation cannot change the save');
  assert.equal(g.getState().score,0);
  assert.equal(g.hardDrop().type,'placed');
  place(g,3);
  assert.equal(g.getState().wordsSolved,0);
  assert.equal(place(g,4).word,'APPLE','the whole three-drop path must solve using actual controls');
});

test('Moon Constellation respects dotted Turkish İ and real third-letter order in KİTAP',()=>{
  const tr=Words.create({language:'tr',stage:3,practiceWord:'KİTAP',queue:['K','İ','T','A','P']});
  place(tr,0);place(tr,1);
  while(tr.getState().active.x>2)assert.equal(tr.move(-1),true);
  const hint=tr.getState().chainPreview;
  assert.equal(hint?.nextColumn,3);
  assert.equal(hint?.lastColumn,4);
  assert.equal(hint?.filled,5);
  assert.equal(hint?.complete,true);
  const saved=tr.toCheckpoint();
  tr.hardDrop();place(tr,3);
  assert.equal(place(tr,4).word,'KİTAP');
  assert.equal(Object.hasOwn(saved,'chainPreview'),false,'v1/v2 checkpoint shapes stay unchanged');
});

test('Moon Constellation extends a six-letter GARDEN without claiming an early complete word',()=>{
  const g=Words.create({language:'en',stage:5,queue:['G','A','R','D','E','N']});
  place(g,0);place(g,1);while(g.getState().active.x>2)g.move(-1);
  const predicted=g.getState().chainPreview;
  assert.equal(predicted?.filled,5);
  assert.equal(predicted?.total,6);
  assert.equal(predicted?.complete,false);
  g.hardDrop();place(g,3);place(g,4);
  assert.equal(g.getState().wordsSolved,0,'the sixth letter N is still required');
  assert.equal(place(g,5).word,'GARDEN');
});

test('Moon Constellation preserves Turkish Ğ through a six-letter YAĞMUR chain',()=>{
  const g=Words.create({language:'tr',stage:5,practiceWord:'YAĞMUR',queue:['Y','A','Ğ','M','U','R']});
  place(g,0);place(g,1);while(g.getState().active.x>2)g.move(-1);
  const predicted=g.getState().chainPreview;
  assert.equal(predicted?.filled,5);
  assert.equal(predicted?.complete,false);
  g.hardDrop();place(g,3);place(g,4);
  assert.equal(place(g,5).word,'YAĞMUR');
});

test('Moon Constellation Fork verifies two distinct real BOOK paths across three ordered drops',()=>{
  const g=Words.create({language:'en',stage:2,queue:['K','K','K','K','K','K','K','O','O','B']});
  place(g,3);place(g,3);place(g,2);place(g,1);place(g,0);place(g,7);place(g,7);
  assert.equal(g.getState().active.kind,'bomb','a real seven-miss rescue prevents an invented third letter');
  assert.equal(g.switchBomb(),true);place(g,7);
  assert.equal(g.getState().missStreak,0,'rescue must reset the real timer before the triple forecast');
  while(g.getState().active.x>2)assert.equal(g.move(-1),true);
  const saved=JSON.stringify(g.toCheckpoint()),s=g.getState();
  assert.equal(s.bridgePreview?.orientation,'cross');
  assert.equal(s.sequencePreview?.choices?.length,2);
  assert.deepEqual(s.chainPreview?.branches,[
    {nextColumn:2,nextRow:9,lastColumn:2,lastRow:8,orientation:'vertical',filled:4,complete:true},
    {nextColumn:1,nextRow:10,lastColumn:0,lastRow:10,orientation:'horizontal',filled:4,complete:true}
  ],'each triple route must land in different physical cells and finish BOOK');
  assert.equal(JSON.stringify(g.toCheckpoint()),saved,'fork advice must be read-only');
  g.hardDrop();const afterFirst=g.toCheckpoint();
  for(const route of s.chainPreview.branches){
    const fork=Words.fromCheckpoint(afterFirst);
    place(fork,route.nextColumn);
    assert.equal(fork.getState().wordsSolved,0,'an unfinished branch cannot award a word');
    assert.equal(place(fork,route.lastColumn).word,'BOOK','both advertised branches must be playable');
  }
  assert.equal(Object.hasOwn(afterFirst,'chainPreview'),false,'no forecast in legacy checkpoint');
});

test('Moon Constellation Fork preserves Turkish ELMA and both authentic vertical/horizontal wins',()=>{
  const g=Words.create({language:'tr',stage:2,queue:['A','A','A','A','A','A','A','M','L','E']});
  place(g,3);place(g,3);place(g,2);place(g,1);place(g,0);place(g,7);place(g,7);
  assert.equal(g.switchBomb(),true);place(g,7);
  while(g.getState().active.x>2)g.move(-1);
  const forked=g.getState().chainPreview?.branches;
  assert.deepEqual(forked?.map(r=>[r.nextColumn,r.lastColumn,r.orientation]),[[2,2,'vertical'],[1,0,'horizontal']]);
  g.hardDrop();const saved=g.toCheckpoint();
  for(const route of forked){
    const fork=Words.fromCheckpoint(saved);
    place(fork,route.nextColumn);
    assert.equal(place(fork,route.lastColumn).word,'ELMA');
  }
});

test('negative: three-drop fork cannot invent a second win when one branch loses gravity support',()=>{
  const g=Words.create({language:'en',stage:2,queue:['K','K','K','K','O','O','B']});
  place(g,3);place(g,3);place(g,2);place(g,1);
  while(g.getState().active.x>2)g.move(-1);
  assert.equal(g.getState().chainPreview?.complete,true,'the vertical route stays real');
  assert.equal(g.getState().chainPreview?.branches,undefined,'without support in column 0 horizontal B cannot complete BOOK');
  const forged={...g.toCheckpoint(),chainPreview:{branches:[{nextColumn:1,lastColumn:0,complete:true}]}};
  assert.equal(Words.fromCheckpoint(forged).getState().chainPreview?.branches,undefined,'untrusted saved route hints are ignored');
});

test('synthetic slow-thumb and time-pressure profiles can follow either honest BOOK fork with real gravity',()=>{
  const base=Words.create({language:'en',stage:2,queue:['K','K','K','K','K','K','K','O','O','B']});
  place(base,3);place(base,3);place(base,2);place(base,1);place(base,0);place(base,7);place(base,7);
  base.switchBomb();place(base,7);
  const initial=base.toCheckpoint();
  const paths=[{middle:2,last:2},{middle:1,last:0}];
  for(const delay of [350,700])for(const path of paths){
    const game=Words.fromCheckpoint(initial);
    const slowDrop=column=>{
      while(game.getState().active.x!==column){
        assert.equal(game.tick(delay),true);
        assert.equal(game.move(Math.sign(column-game.getState().active.x)),true);
      }
      game.tick(delay);
      return game.hardDrop();
    };
    slowDrop(2);slowDrop(path.middle);
    assert.equal(game.getState().wordsSolved,0,'time pressure is not a word shortcut');
    assert.equal(slowDrop(path.last).word,'BOOK',`delay ${delay} must permit this actual path`);
  }
});

test('long APPLE earns two genuine five-letter Moon Constellation routes after two actual rescue cycles',()=>{
  const g=Words.create({language:'en',stage:3,queue:[
    'P','P','L','P','P','E','E', 'L','P','P','P','P','P','P', 'P','P','A'
  ]});
  for(const x of [3,3,3,4,4,4,2])place(g,x);
  assert.equal(g.getState().active.kind,'bomb');
  assert.equal(g.switchBomb(),true);place(g,7);
  for(const x of [2,1,1,0,0,7,7])place(g,x);
  assert.equal(g.getState().active.kind,'bomb');
  assert.equal(g.getState().active.axis,'column');place(g,7);
  assert.equal(g.getState().missStreak,0);
  while(g.getState().active.x>2)g.move(-1);
  const checkpoint=JSON.stringify(g.toCheckpoint()),state=g.getState();
  assert.deepEqual(state.chainPreview?.branches?.map(path=>[path.nextColumn,path.lastColumn,path.orientation,path.filled]),[
    [2,2,'vertical',5],[1,0,'horizontal',5]
  ]);
  assert.equal(JSON.stringify(g.toCheckpoint()),checkpoint,'long-word optics cannot change the rescue/save state');
  g.hardDrop();const afterFirst=g.toCheckpoint();
  for(const route of state.chainPreview.branches){
    const fork=Words.fromCheckpoint(afterFirst);
    place(fork,route.nextColumn);
    assert.equal(fork.getState().wordsSolved,0);
    assert.equal(place(fork,route.lastColumn).word,'APPLE');
  }
});

test('accent-safe KİTAP builds two real five-letter constellation forks without altering old checkpoint format',()=>{
  const g=Words.create({language:'tr',stage:3,practiceWord:'KİTAP',queue:[
    'T','T','A','T','T','P','P', 'A','T','T','T','T','T','T', 'T','İ','K'
  ]});
  for(const x of [3,3,3,4,4,4,2])place(g,x);
  assert.equal(g.switchBomb(),true);place(g,7);
  for(const x of [2,1,1,0,0,7,7])place(g,x);
  place(g,7);
  while(g.getState().active.x>2)g.move(-1);
  const state=g.getState(),branches=state.chainPreview?.branches;
  assert.deepEqual(branches?.map(path=>[path.nextColumn,path.lastColumn,path.orientation,path.filled]),[
    [2,2,'vertical',5],[1,0,'horizontal',5]
  ]);
  assert.equal(Object.hasOwn(g.toCheckpoint(),'chainPreview'),false);
  g.hardDrop();const saved=g.toCheckpoint();
  for(const route of branches){
    const fork=Words.fromCheckpoint(saved);
    place(fork,route.nextColumn);
    assert.equal(place(fork,route.lastColumn).word,'KİTAP');
  }
});

test('six-letter GARDEN splits into two truthful 5/6 triple chains, then each needs its own final G drop',()=>{
  const g=Words.create({language:'en',stage:5,queue:[
    'D','D','E','D','D','N','N', 'E','D','D','D','D','D','D', 'D','R','A','G'
  ]});
  for(const x of [4,4,4,5,5,5,3])place(g,x);
  assert.equal(g.switchBomb(),true);place(g,7);
  for(const x of [3,2,2,1,1,0,0])place(g,x);
  place(g,7);
  while(g.getState().active.x>3)g.move(-1);
  const savedBefore=JSON.stringify(g.toCheckpoint()),s=g.getState();
  assert.deepEqual(s.chainPreview?.branches?.map(path=>[path.nextColumn,path.lastColumn,path.orientation,path.filled,path.complete]),[
    [3,3,'vertical',5,false],[2,1,'horizontal',5,false]
  ]);
  assert.equal(JSON.stringify(g.toCheckpoint()),savedBefore);
  g.hardDrop();const saved=g.toCheckpoint();
  for(const route of s.chainPreview.branches){
    const fork=Words.fromCheckpoint(saved);
    place(fork,route.nextColumn);place(fork,route.lastColumn);
    assert.equal(fork.getState().wordsSolved,0,'a 5/6 path may not be reported as a word');
    const last=route.orientation==='vertical'?3:0;
    assert.equal(place(fork,last).word,'GARDEN');
  }
});

test('six-letter Turkish YAĞMUR keeps Ğ distinct and both 5/6 optical forks require final Y',()=>{
  const tr=Words.create({language:'tr',stage:5,practiceWord:'YAĞMUR',queue:[
    'M','M','U','M','M','R','R', 'U','M','M','M','M','M','M', 'M','Ğ','A','Y'
  ]});
  for(const x of [4,4,4,5,5,5,3])place(tr,x);
  assert.equal(tr.switchBomb(),true);place(tr,7);
  for(const x of [3,2,2,1,1,0,0])place(tr,x);
  place(tr,7);while(tr.getState().active.x>3)tr.move(-1);
  const routes=tr.getState().chainPreview?.branches;
  assert.deepEqual(routes?.map(path=>[path.nextColumn,path.lastColumn,path.filled,path.complete]),[
    [3,3,5,false],[2,1,5,false]
  ]);
  tr.hardDrop();const after=tr.toCheckpoint();
  for(const route of routes){
    const fork=Words.fromCheckpoint(after);
    place(fork,route.nextColumn);place(fork,route.lastColumn);
    assert.equal(fork.getState().wordsSolved,0);
    assert.equal(place(fork,route.orientation==='vertical'?3:0).word,'YAĞMUR');
  }
});

test('synthetic novice and 950ms pressure inputs resolve both long Turkish and English fork paths without premature awards',()=>{
  for(const [language,word,queue] of [
    ['en','GARDEN',['D','D','E','D','D','N','N','E','D','D','D','D','D','D','D','R','A','G']],
    ['tr','YAĞMUR',['M','M','U','M','M','R','R','U','M','M','M','M','M','M','M','Ğ','A','Y']]
  ]){
    const base=Words.create({language,stage:5,...(language==='tr'?{practiceWord:word}:{}),queue});
    for(const x of [4,4,4,5,5,5,3])place(base,x);
    base.switchBomb();place(base,7);
    for(const x of [3,2,2,1,1,0,0])place(base,x);
    place(base,7);
    const saved=base.toCheckpoint();
    for(const delay of [350,950])for(const path of [{second:3,third:3,last:3},{second:2,third:1,last:0}]){
      const game=Words.fromCheckpoint(saved);
      const slowDrop=column=>{
        while(game.getState().active.x!==column){
          assert.equal(game.tick(delay),true);
          assert.equal(game.move(Math.sign(column-game.getState().active.x)),true);
        }
        game.tick(delay);
        return game.hardDrop();
      };
      slowDrop(3);slowDrop(path.second);slowDrop(path.third);
      assert.equal(game.getState().wordsSolved,0,'even the pressured 5/6 path is incomplete');
      assert.equal(slowDrop(path.last).word,word,'the final real drop must be required');
    }
  }
});

test('negative: Moon Constellation refuses wrong third letters, blocked landings and forged route checkpoints',()=>{
  const wrong=Words.create({language:'en',stage:3,queue:['A','P','P','L','P']});
  place(wrong,0);place(wrong,1);while(wrong.getState().active.x>2)wrong.move(-1);
  assert.equal(wrong.getState().sequencePreview?.filled,4,'the first two steps remain real even with the wrong third');
  assert.equal(wrong.getState().chainPreview,null);
  const blocked=Words.create({language:'en',stage:3,queue:['P','A','P','P','L','E']});
  place(blocked,4);place(blocked,0);place(blocked,1);
  while(blocked.getState().active.x>2)blocked.move(-1);
  assert.equal(blocked.getState().sequencePreview?.filled,4);
  assert.equal(blocked.getState().chainPreview,null,'E cannot land through a prior blocker at the target row');
  const forged={...wrong.toCheckpoint(),chainPreview:{complete:true,lastColumn:4,filled:5}};
  assert.equal(Words.fromCheckpoint(forged).getState().chainPreview,null,'imported display advice has no authority');
});

test('negative: Moon Constellation stops before the real third-drop rescue bomb',()=>{
  const g=Words.create({language:'en',stage:3,queue:['P','P','P','A','P','P','L','E']});
  place(g,7);place(g,7);place(g,6);place(g,0);place(g,1);
  while(g.getState().active.x>2)g.move(-1);
  assert.equal(g.getState().missStreak,5);
  assert.equal(g.getState().sequencePreview?.filled,4,'the immediate next L is still a valid letter');
  assert.equal(g.getState().chainPreview,null,'the third future piece is a rescue bomb, not E');
});

test('negative: Moon Sequence rejects wrong next letters, blocked lanes, rescue bombs and forged forecasts',()=>{
  const wrong=Words.create({language:'en',queue:['C','A','C','T']});
  place(wrong,0);while(wrong.getState().active.x>1)assert.equal(wrong.move(-1),true);
  assert.equal(wrong.getState().bridgePreview.filled,2);
  assert.equal(wrong.getState().sequencePreview,null,'a queued C cannot pretend to be the next T');
  const blocked=Words.create({language:'en',queue:['C','C','A','T']});
  place(blocked,2);place(blocked,0);
  while(blocked.getState().active.x>1)assert.equal(blocked.move(-1),true);
  assert.equal(blocked.getState().sequencePreview,null,'T would land above the existing block, not in the row shown');
  const bomb=Words.create({language:'en',queue:['C','C','C','C','C','C','A','T']});
  for(let i=0;i<5;i++)place(bomb,7);
  place(bomb,0);
  while(bomb.getState().active.x>1)assert.equal(bomb.move(-1),true);
  assert.equal(bomb.getState().bridgePreview.filled,2);
  assert.equal(bomb.getState().sequencePreview,null,'the next genuine piece is a bomb, not queued T');
  const forged={...wrong.toCheckpoint(),sequencePreview:{complete:true,nextColumn:2}};
  assert.equal(Words.fromCheckpoint(forged).getState().sequencePreview,null,'display-only advice is never trusted from an import');
});

test('negative: Moon Word Bridge never projects a wrong, diagonal, forged or bomb letter',()=>{
  const g=Words.create({language:'en',queue:['C','T','A']});
  place(g,0);
  while(g.getState().active.x>1)assert.equal(g.move(-1),true);
  assert.equal(g.getState().bridgePreview,null,'CT is not a CAT prefix or suffix');
  const forged={...g.toCheckpoint(),bridgePreview:{filled:3,total:3,cells:[[0,0]]}};
  assert.equal(Words.fromCheckpoint(forged).getState().bridgePreview,null,'saved display-only fields never create progress');
  const misses=Words.create({language:'en',queue:Array(7).fill('C')});
  for(const lane of [0,0,1,2,3,4,5])place(misses,lane);
  assert.equal(misses.getState().active.kind,'bomb');
  assert.equal(misses.getState().bridgePreview,null,'a recovery bomb cannot masquerade as a letter bridge');
});

test('Moon Bloom forecasts an honest horizontal word pop without moving a single saved letter',()=>{
  const g=Words.create({language:'en',stage:1,queue:['C','A','T']});
  assert.equal(g.getState().wordPreview,null,'an isolated falling letter must not announce a bloom');
  place(g,0);place(g,1);
  assert.equal(g.getState().wordPreview,null,'the incorrect landing lane must not claim success');
  assert.equal(g.move(-1),true);
  const checkpoint=JSON.stringify(g.toCheckpoint());
  const projected=g.getState().wordPreview;
  assert.deepEqual(projected,{row:11,column:2,orientation:'horizontal',cells:[[0,11],[1,11],[2,11]]});
  assert.equal(JSON.stringify(g.toCheckpoint()),checkpoint,'viewing a potential completion must be strictly read-only');
  assert.equal(Object.hasOwn(g.toCheckpoint(),'wordPreview'),false,'legacy v1/v2 saves contain no display projection');
  const event=g.hardDrop();
  assert.equal(event.word,'CAT');assert.equal(event.orientation,projected.orientation);
  assert.equal(g.getState().wordPreview,null,'the new SUN target cannot inherit a CAT forecast');
});

test('Moon Bloom respects native Turkish letters, actual gravity, and rejects a diagonal false positive',()=>{
  const g=Words.create({language:'tr',stage:1,queue:['L','A','B']});
  place(g,2);place(g,2);
  const before=JSON.stringify(g.getState().board);
  assert.equal(g.move(-1),true);
  assert.deepEqual(g.getState().wordPreview,{row:9,column:2,orientation:'vertical',cells:[[2,9],[2,10],[2,11]]});
  assert.equal(JSON.stringify(g.getState().board),before,'a preview cannot physically place the pending letter');
  assert.equal(g.hardDrop().word,'BAL');
  const cp=Words.create({language:'en',queue:['C','A','T']}).toCheckpoint();
  cp.wordPreview={row:0,column:0,orientation:'horizontal',cells:[[0,0],[1,0],[2,0]]};
  assert.equal(Words.fromCheckpoint(cp).getState().wordPreview,null,'a forged save field cannot create a bloom');
  const diagonal=Words.create({language:'en',queue:['C','C','A','C','C','T']});
  for(const lane of [0,1,1,2,2,2])place(diagonal,lane);
  assert.equal(diagonal.getState().wordsSolved,0);
  assert.equal(diagonal.getState().wordPreview,null,'diagonal CAT shapes cannot light up an actual word');
});

test('Twin Moon Bloom is a real nine-letter cross puzzle with one shared letter and one earned reward',()=>{
  const g=Words.create({language:'en',stage:1,queue:['T','A','C','C','A','C','C','T','C']});
  for(const lane of [0,0,1,1,1,2,2])place(g,lane);
  assert.equal(g.getState().active.kind,'bomb','seven honest non-matches earn exactly one recovery bomb');
  assert.deepEqual(g.getState().board.slice(9).map(row=>row.slice(0,3)),
    [[null,'A',null],['A','C','C'],['T','C','C']]);
  const rescue=place(g,1);
  assert.equal(rescue.type,'bomb');assert.equal(rescue.row,8,'a legitimate row-8 rescue must preserve the puzzle foundation');
  place(g,2);
  assert.equal(g.getState().active.value,'C');
  while(g.getState().active.x>0)assert.equal(g.move(-1),true);
  const projected=g.getState().wordPreview;
  assert.deepEqual(projected,{row:9,column:0,orientation:'cross',cells:[[0,9],[1,9],[2,9],[0,10],[0,11]]},
    'one falling C simultaneously completes CAT on row 9 and down column 0');
  const pending=JSON.stringify(g.toCheckpoint());
  assert.deepEqual(Words.fromCheckpoint(g.toCheckpoint()).getState().wordPreview,projected,'a genuine paused puzzle restores with its read-only cross hint');
  assert.equal(JSON.stringify(g.toCheckpoint()),pending,'preview never changes old v1 checkpoints');
  const event=g.hardDrop(),state=g.getState();
  assert.equal(event.type,'word');assert.equal(event.word,'CAT');assert.equal(event.orientation,'cross');
  assert.equal(event.forkBonus,75);assert.equal(event.points,375);
  assert.equal(state.wordsSolved,1,'the common center earns only one lesson completion');
  assert.equal(state.score,375,'five unique cells are cleared, but only three word letters plus the fork bonus are scored');
  assert.ok(state.board.every(row=>row[0]===null),'both vertical and horizontal rays must clear the shared column');
  assert.equal(state.board[11][1],'C');assert.equal(state.board[11][2],'C','non-target support letters are never vaporized');
  assert.equal(state.reviewDue.length,1,'the earlier rescue still creates a genuine later recall obligation');
  const save=g.toCheckpoint();
  assert.equal(Object.hasOwn(save.lastEvent,'forkBonus'),false,'ephemeral optics cannot add another v1/v2 checkpoint field');
  assert.equal(Words.fromCheckpoint(save).getState().score,375,'resume retains the honest score');
});

test('negative: ordinary word completion never mints a Twin Bloom reward, and forged save bonuses are rejected',()=>{
  const g=Words.create({language:'en',queue:['C','A','T']});
  place(g,0);place(g,1);
  assert.equal(place(g,2).points,300);
  assert.equal(g.getState().lastEvent.forkBonus,undefined,'ordinary horizontal play never earns the rare cross bonus');
  const cp=Words.create({language:'en'}).toCheckpoint();
  cp.lastEvent={type:'word',word:'CAT',target:true,orientation:'cross',forkBonus:75};
  assert.throws(()=>Words.fromCheckpoint(cp),/checkpoint/i,'a claimed cross in an ordinary saved lesson must be rejected');
});

test('Twin Moon Bloom works with native Turkish Ü in a real one-word recall puzzle',()=>{
  const g=Words.create({language:'tr',stage:1,practiceWord:'GÜL',queue:['L','Ü','G','G','Ü','G','G','L','G']});
  for(const lane of [0,0,1,1,1,2,2])place(g,lane);
  assert.equal(g.getState().active.kind,'bomb');
  assert.equal(place(g,1).row,8);
  place(g,2);
  while(g.getState().active.x>0)assert.equal(g.move(-1),true);
  assert.equal(g.getState().wordPreview.orientation,'cross');
  const event=g.hardDrop();
  assert.equal(event.word,'GÜL');assert.equal(event.orientation,'cross');assert.equal(event.forkBonus,75);
  assert.equal(g.getState().wordsSolved,1);
  assert.equal(g.getState().score,375);
  assert.equal(g.getState().reviewDue.length,1,'a rescue does not bypass the scheduled practice repeat');
});

test('English and Turkish have three offline learning stages with exact native-character clues',()=>{
  for(const language of ['en','tr']){
    for(const stage of [1,2,3]){
      const g=Words.create({language,stage,seed:41});
      const s=g.getState();
      assert.equal(s.language,language);assert.equal(s.stage,stage);
      assert.equal(s.board.length,12);assert.ok(s.board.every(row=>row.length===8));
      assert.equal(s.targets.length,3);assert.ok(s.targets.every(w=>[...w.word].length>=3&&w.translation));
      assert.equal(s.target.word,s.targets[0].word);
      assert.equal(s.status,'playing');
    }
  }
  assert.equal(Words.create({language:'tr',stage:1}).getState().targets[2].word,'GÜL');
  assert.equal(Words.create({language:'en',stage:1}).getState().target.translation,'KEDİ');
  assert.throws(()=>Words.create({language:'de'}),/language/i);
  assert.throws(()=>Words.create({stage:6}),/stage/i);
});

test('one descending letter per piece spells CAT horizontally and clears only its three cells',()=>{
  const g=Words.create({language:'en',stage:1,seed:9,queue:['C','A','T']});
  assert.deepEqual([g.getState().active.value,g.getState().next],['C','A']);
  place(g,0);place(g,1);
  assert.equal(g.getState().wordsSolved,0);
  const event=place(g,2),s=g.getState();
  assert.equal(event.type,'word');assert.equal(event.word,'CAT');assert.equal(event.translation,'KEDİ');
  assert.equal(s.wordsSolved,1);assert.equal(s.score,300);assert.equal(s.target.word,'SUN');
  assert.ok(s.board.every(row=>row.every(cell=>cell===null)),'word must pop like a Tetris line, leaving no residue');
  assert.equal(s.missStreak,0);
});

test('vertical Turkish words use real Unicode letters and only consecutive top-to-bottom matches',()=>{
  const g=Words.create({language:'tr',stage:1,seed:8,queue:['L','A','B']});
  place(g,2);place(g,2);const event=place(g,2);
  assert.equal(event.type,'word');assert.equal(event.word,'BAL');
  assert.equal(g.getState().target.translation,'SNOW','the next lesson must expose its English clue');
  assert.ok(g.getState().board.every(row=>row.every(cell=>cell===null)));
  const letters=Words.create({language:'tr',stage:1}).getState().targets[2].word;
  assert.equal([...letters].join(''),'GÜL','native accents must never be removed to fit Tetris cells');
});

test('negative: diagonal, backwards, separated and invalid strings never fake a dictionary word',()=>{
  const reverse=Words.create({language:'en',stage:1,queue:['T','A','C']});
  place(reverse,0);place(reverse,1);const event=place(reverse,2);
  assert.equal(event.type,'placed');assert.equal(reverse.getState().wordsSolved,0);
  assert.equal(reverse.getState().missStreak,3);
  const gap=Words.create({language:'en',stage:1,queue:['C','A','T']});
  place(gap,0);place(gap,2);place(gap,4);
  assert.equal(gap.getState().wordsSolved,0);
  assert.equal(gap.getState().board[11][0],'C');assert.equal(gap.getState().board[11][4],'T');
  const diagonal=Words.create({language:'en',stage:1,queue:['C','C','A','C','C','T']});
  for(const col of [0,1,1,2,2,2])place(diagonal,col);
  assert.equal(diagonal.getState().board[11][0],'C');
  assert.equal(diagonal.getState().board[10][1],'A');
  assert.equal(diagonal.getState().board[9][2],'T');
  assert.equal(diagonal.getState().wordsSolved,0,'diagonal CAT must not pop as a valid vertical or horizontal word');
  assert.throws(()=>Words.create({language:'en',queue:['!', 'CAT']}),/queue/i);
});

test('seven unsuccessful letters earn exactly one descending bomb; it clears its landing row only',()=>{
  const g=Words.create({language:'en',stage:1,queue:Array(7).fill('C')});
  for(const x of [0,0,1,2,3,4,5])place(g,x);
  let s=g.getState();
  assert.equal(s.missStreak,7);assert.equal(s.active.kind,'bomb');assert.equal(s.bombsEarned,1);
  assert.notEqual(s.next,'💣','one surprise bomb is queued, not an infinite second bomb');
  assert.equal(s.bombsUsed,0);
  const result=place(g,7);s=g.getState();
  assert.equal(result.type,'bomb');assert.equal(result.row,11);
  assert.equal(s.bombsUsed,1);assert.equal(s.bombsEarned,1);assert.equal(s.missStreak,0);
  assert.equal(s.board[11][0],'C','the remaining letter above the cleared row must settle via gravity');
  assert.ok(s.board.slice(0,11).every(row=>row.every(cell=>cell===null)));
  assert.equal(s.wordsSolved,0,'bomb is recovery, not a fake word completion');
  assert.equal(s.active.kind,'letter','no repeated free bombs after one blast');
});

test('valid word chains advance three targets and finish a stage without campaign rewards',()=>{
  const g=Words.create({language:'en',stage:1,seed:12});
  for(const target of ['CAT','SUN','DOG']){
    let attempts=0;
    while(g.getState().target?.word===target&&attempts++<40){
      const s=g.getState();
      if(s.active.kind==='bomb'){place(g,7);continue;}
      const column=[...target].indexOf(s.active.value);
      assert.ok(column>=0,'stage bag must provide only letters from the target word');
      place(g,column);
    }
  }
  assert.equal(g.getState().status,'won');assert.equal(g.getState().wordsSolved,3);
  assert.equal(g.getState().score,1050);
  assert.equal(g.move(1),false);assert.equal(g.tick(9999),false);
});

test('all three Turkish words can be completed with native Ü and no Latin-only normalization',()=>{
  const g=Words.create({language:'tr',stage:1,seed:33});
  for(const target of ['BAL','KAR','GÜL']){
    let count=0;
    while(g.getState().target?.word===target&&count++<45){
      const s=g.getState();
      if(s.active.kind==='bomb'){place(g,7);continue;}
      const column=[...target].indexOf(s.active.value);
      assert.ok(column>=0);place(g,column);
    }
  }
  assert.equal(g.getState().status,'won');
  assert.equal(g.getState().lastEvent.word,'GÜL');
  assert.equal(g.getState().score,1050);
});

function solveWord(game,word){
  let tries=0;
  while(game.getState().target?.word===word&&tries++<72){
    const s=game.getState();
    if(s.active.kind==='bomb'){place(game,7);continue;}
    const column=[...word].findIndex((char,x)=>char===s.active.value&&s.board[11][x]===null);
    assert.ok(column>=0,`${word}: ${s.active.value} should have a free, distinct landing lane`);
    place(game,column);
  }
  assert.ok(tries<72,`target ${word} should not loop`);
}

test('source-reviewed A1–B1 vocabulary adds stages 4 and 5 without rewriting old lessons',()=>{
  assert.equal(Words.MAX_STAGE,5);
  const known={
    en:[['BREAD','EKMEK'],['HOUSE','EV'],['RIVER','NEHİR'],['GARDEN','BAHÇE'],['FLOWER','ÇİÇEK'],['ORANGE','PORTAKAL']],
    tr:[['DENİZ','SEA'],['BULUT','CLOUD'],['YAPRAK','LEAF'],['BAHÇE','GARDEN'],['YAĞMUR','RAIN'],['KELEBEK','BUTTERFLY']]
  };
  for(const lang of ['en','tr']){
    const fresh=[...Words.PACKS[lang][3],...Words.PACKS[lang][4]].map(({word,translation})=>[word,translation]);
    assert.deepEqual(fresh,known[lang]);
    for(const stage of [4,5]){
      const game=Words.create({language:lang,stage,seed:17});
      assert.equal(game.getState().target.word,Words.PACKS[lang][stage-1][0].word);
      for(const {word} of game.getState().targets)solveWord(game,word);
      assert.equal(game.getState().status,'won',`${lang}/${stage} real controls should solve every new vocabulary target`);
      assert.equal(game.getState().wordsSolved,3);
    }
  }
  assert.deepEqual(Words.PACKS.en[0].map(x=>x.word),['CAT','SUN','DOG']);
  assert.deepEqual(Words.PACKS.tr[2].map(x=>x.word),['KİTAP','KALEM','GÜNEŞ']);
});

test('consecutive correct target words earn capped combo points and are persisted',()=>{
  const game=Words.create({language:'en',stage:1,seed:17});
  solveWord(game,'CAT');
  assert.equal(game.getState().combo,1);assert.equal(game.getState().score,300);
  solveWord(game,'SUN');
  assert.equal(game.getState().lastEvent.comboBonus,50);
  assert.equal(game.getState().combo,2);assert.equal(game.getState().score,650);
  const restored=Words.fromCheckpoint(JSON.parse(JSON.stringify(game.toCheckpoint())));
  assert.equal(restored.getState().combo,2);assert.equal(restored.getState().bestCombo,2);
  solveWord(restored,'DOG');
  assert.equal(restored.getState().score,1050);
  assert.equal(restored.getState().combo,3);assert.equal(restored.getState().lastEvent.comboBonus,100);
  assert.equal(game.getState().score,650,'checkpoint copy must not mutate original combo');
});

test('one rescue bomb breaks a streak and schedules only the troubled word for a later spaced review',()=>{
  const game=Words.create({language:'en',stage:1,seed:17,queue:Array(7).fill('C')});
  for(let lane=0;lane<7;lane++)place(game,lane);
  place(game,7);
  assert.deepEqual(game.getState().reviewDue,[0]);
  assert.equal(game.getState().combo,0);
  for(const word of ['CAT','SUN','DOG'])solveWord(game,word);
  assert.equal(game.getState().wordsSolved,3);
  assert.equal(game.getState().status,'playing','a failed word must be retrieved before unlocking next stage');
  assert.equal(game.getState().reviewing,true);
  assert.equal(game.getState().target.word,'CAT');
  const resumed=Words.fromCheckpoint(JSON.parse(JSON.stringify(game.toCheckpoint())));
  assert.deepEqual(resumed.getState().reviewDue,[0]);
  solveWord(resumed,'CAT');
  assert.equal(resumed.getState().status,'won');
  assert.deepEqual(resumed.getState().reviewDue,[]);
  assert.equal(game.getState().status,'playing');
});

test('seven-letter Turkish targets cannot trigger a bomb before all seven unique landing decisions',()=>{
  const original=Words.create({language:'tr',stage:5});
  for(const word of ['BAHÇE','YAĞMUR'])solveWord(original,word);
  assert.equal(original.getState().target.word,'KELEBEK');
  assert.equal(original.getState().bombThreshold,8);
  const cp=original.toCheckpoint();cp.active={kind:'letter',value:'K',x:3,y:0};cp.queue=Array(8).fill('K');
  const game=Words.fromCheckpoint(cp);
  for(let lane=0;lane<7;lane++)place(game,lane);
  assert.equal(game.getState().missStreak,7);
  assert.equal(game.getState().active.kind,'letter','long target must still be spellable before rescue');
  place(game,7);
  assert.equal(game.getState().active.kind,'bomb');
  assert.equal(game.getState().bombThreshold,8);
  assert.equal(Words.create({stage:1}).getState().bombThreshold,7);
});

test('negative: corrupt review/combo records and forged early long-word bombs are rejected',()=>{
  const game=Words.create({language:'tr',stage:5});
  const cp=game.toCheckpoint();
  const long=Words.create({language:'tr',stage:5});
  for(const word of ['BAHÇE','YAĞMUR'])solveWord(long,word);
  const longSave=long.toCheckpoint();
  for(const broken of [
    {...cp,combo:-1},{...cp,bestCombo:999},{...cp,reviewDue:[-1]},
    {...cp,reviewDue:[0,0]},{...cp,reviewDue:[2]},
    {...cp,reviewDue:[0],bombsUsed:0},
    {...cp,wordsSolved:3,status:'won',reviewDue:[0]},
    {...longSave,active:{kind:'bomb',value:'💣',x:3,y:0},missStreak:7},
    {...cp,active:{kind:'bomb',value:'💣',x:3,y:0},missStreak:7,bombsEarned:0},
    {...cp,active:{kind:'letter',value:'B',x:3,y:0},missStreak:7}
  ])assert.throws(()=>Words.fromCheckpoint(broken),/checkpoint/i);
  const legacy=Words.create({language:'en',stage:1}).toCheckpoint();
  delete legacy.combo;delete legacy.bestCombo;delete legacy.reviewDue;
  assert.equal(Words.fromCheckpoint(legacy).getState().combo,0,'old independent v1 saves must remain readable');
});

test('advanced TR/EN lessons remain playable under real gravity and cautious 320px thumb steps',()=>{
  for(const lang of ['en','tr'])for(const stage of [4,5])for(const seed of [17,31,53]){
    const game=Words.create({language:lang,stage,seed});
    let turns=0,missteps=0;
    while(game.getState().status==='playing'&&turns++<90){
      const s=game.getState();
      assert.equal(game.tick(520),true);
      const current=game.getState();
      if(current.active.kind==='bomb'){place(game,7);continue;}
      const target=[...current.target.word];
      const column=target.findIndex((letter,x)=>letter===current.active.value&&current.board[11][x]===null);
      assert.ok(column>=0,`${lang}/${stage}/${seed}: honest next letter must fit`);
      // A distracted player's wrong-way tap must be recoverable, without teleporting.
      if(turns%4===0){const wrong=game.move(column>current.active.x? -1:1);if(wrong){missteps++;assert.equal(game.move(column>current.active.x?1:-1),true);}}
      place(game,column);
    }
    assert.ok(missteps>0,`${lang}/${stage}/${seed}: exercise real wrong-direction input`);
    assert.equal(game.getState().status,'won',`${lang}/${stage}/${seed}: no learning-goal shortcut under timed play`);
    assert.ok(turns<=90);
  }
});

test('each of six bilingual learning stages has a real controller-only winning path, including repeated letters',()=>{
  for(const language of ['en','tr'])for(const stage of [1,2,3]){
    const g=Words.create({language,stage,seed:17});
    for(const {word} of g.getState().targets){
      let tries=0;
      while(g.getState().target?.word===word&&tries++<48){
        const s=g.getState();
        if(s.active.kind==='bomb'){place(g,7);continue;}
        const lane=[...word].findIndex((char,x)=>char===s.active.value&&s.board[11][x]===null);
        assert.ok(lane>=0,`${language}/${stage} ${word}: the next letter must fit an unfilled column`);
        place(g,lane);
      }
    }
    assert.equal(g.getState().status,'won',`${language} stage ${stage} must be solvable with the true falling-letter controls`);
    assert.equal(g.getState().wordsSolved,3);
  }
});

test('after a seven-miss rescue bomb, the actual word path remains solvable',()=>{
  const g=Words.create({language:'en',stage:1,seed:17,queue:Array(7).fill('C')});
  for(let x=0;x<7;x++)place(g,x);
  place(g,7);
  assert.ok(g.getState().board.every(row=>row.every(c=>c===null)));
  let attempts=0;
  while(g.getState().target?.word==='CAT'&&attempts++<12){
    const s=g.getState(),lane=[...'CAT'].indexOf(s.active.value);
    assert.ok(lane>=0);place(g,lane);
  }
  assert.equal(g.getState().wordsSolved,1,'bomb must recover the board without granting a free word');
  assert.equal(g.getState().target.word,'SUN');
});

test('a saved surprise bomb restores as one piece and does not clone campaign progress',()=>{
  const g=Words.create({language:'en',stage:1,queue:Array(7).fill('C')});
  for(let x=0;x<7;x++)place(g,x);
  const restored=Words.fromCheckpoint(JSON.parse(JSON.stringify(g.toCheckpoint())));
  assert.equal(restored.getState().active.kind,'bomb');
  assert.notEqual(restored.getState().next,'💣');
  place(restored,7);
  assert.equal(restored.getState().bombsUsed,1);
  assert.equal(restored.getState().active.kind,'letter');
  assert.equal(g.getState().bombsUsed,0,'restored bonus cannot mutate the source state');
});

test('real timed gravity descends, pauses and resumes without skipping multiple letters',()=>{
  const g=Words.create({language:'en',stage:2,queue:['B','O','O','K']});
  const start=g.getState().active.y;
  assert.equal(g.tick(600),true);assert.equal(g.getState().active.y,start);
  assert.equal(g.tick(900),true);assert.equal(g.getState().active.y,start+1);
  assert.equal(g.pause(),true);assert.equal(g.tick(9999),false);
  assert.equal(g.getState().active.y,start+1);
  assert.equal(g.resume(),true);assert.equal(g.tick(1500),true);
  assert.equal(g.getState().active.y,start+2);
});

test('strict word checkpoint round-trips a live puzzle and rejects corrupted/foreign fields',()=>{
  const g=Words.create({language:'tr',stage:1,seed:18,queue:['B','A','L']});place(g,0);
  const source=g.toCheckpoint(),saved=JSON.parse(JSON.stringify(source));
  const revived=Words.fromCheckpoint(saved);
  assert.deepEqual(revived.getState(),g.getState());
  place(revived,1);place(revived,2);
  assert.equal(revived.getState().wordsSolved,1);
  assert.equal(g.getState().wordsSolved,0,'checkpoint round-trip must not alias the active game');
  for(const broken of [
    {...source,version:2},{...source,language:'de'},{...source,stage:99},
    {...source,board:[['X']]},{...source,score:-1},{...source,wordsSolved:8},
    {...source,active:{kind:'bomb',x:Infinity,y:0}},
    {...source,queue:['X']}
  ])assert.throws(()=>Words.fromCheckpoint(broken),/checkpoint/i);
});

test('surprise bombs alternate row/column, may be switched at 320px, and never counterfeit a target',()=>{
  const game=Words.create({language:'en',stage:1,queue:Array(7).fill('C')});
  for(const lane of [0,0,1,2,3,4,5])place(game,lane);
  assert.equal(game.getState().active.axis,'row','first rescue preserves historical row behavior');
  assert.equal(game.switchBomb(),true);
  assert.equal(game.getState().active.axis,'column');
  const saved=Words.fromCheckpoint(JSON.parse(JSON.stringify(game.toCheckpoint())));
  assert.equal(saved.getState().active.axis,'column','bomb orientation survives offline restart');
  const result=place(saved,0),board=saved.getState().board;
  assert.equal(result.type,'bomb');assert.equal(result.axis,'column');assert.equal(result.column,0);
  assert.ok(board.every(row=>row[0]===null),'vertical ray erases its column');
  assert.equal(board[11][1],'C','neighboring columns must survive vertical blast');
  assert.equal(saved.getState().wordsSolved,0);
  assert.equal(saved.getState().combo,0);
  assert.deepEqual(saved.getState().reviewDue,[0]);
  const second=saved.toCheckpoint();
  second.board=Array.from({length:12},()=>Array(8).fill(null));
  second.queue=Array(7).fill('C');second.active={kind:'letter',value:'C',x:3,y:0};second.missStreak=0;
  const replay=Words.fromCheckpoint(second);
  for(const lane of [0,1,2,3,4,5,6])place(replay,lane);
  assert.equal(replay.getState().active.axis,'column','second rescue defaults to a different blast type');
  assert.equal(replay.switchBomb(),true);assert.equal(replay.getState().active.axis,'row');
  assert.equal(replay.switchBomb(),true);assert.equal(replay.getState().active.axis,'column');
  assert.equal(replay.getState().bombsEarned,2);
});

test('negative: bomb orientation is only permitted on actual bombs, and old row-bomb saves still load',()=>{
  const g=Words.create({language:'tr',stage:1});
  assert.equal(g.switchBomb(),false);
  const cp=g.toCheckpoint();
  assert.throws(()=>Words.fromCheckpoint({...cp,active:{...cp.active,axis:'column'}}),/checkpoint/i);
  const bomb=Words.create({language:'en',stage:1,queue:Array(7).fill('C')});
  for(let i=0;i<7;i++)place(bomb,i);
  const old=bomb.toCheckpoint();delete old.active.axis;
  assert.equal(Words.fromCheckpoint(old).getState().active.axis,'row');
  for(const axis of ['diagonal','',0,null])assert.throws(()=>Words.fromCheckpoint({...bomb.toCheckpoint(),active:{...bomb.toCheckpoint().active,axis}}),/checkpoint/i);
});

test('a third genuine rescue earns a selectable moon prism blast across one row and column',()=>{
  const setup=Words.create({language:'en',stage:1});
  const cp=setup.toCheckpoint();
  cp.bombsEarned=2;cp.bombsUsed=2;cp.reviewDue=[0];
  cp.queue=Array(7).fill('C');cp.active={kind:'letter',value:'C',x:3,y:0};
  const game=Words.fromCheckpoint(cp);
  for(const lane of [0,1,2,3,4,5,6])place(game,lane);
  assert.equal(game.getState().bombsEarned,3);
  assert.equal(game.getState().active.axis,'cross','the rare third bomb has a distinct two-direction effect');
  assert.equal(game.switchBomb(),true);assert.equal(game.getState().active.axis,'row');
  assert.equal(game.switchBomb(),true);assert.equal(game.getState().active.axis,'column');
  assert.equal(game.switchBomb(),true);assert.equal(game.getState().active.axis,'cross');
  const pending=game.toCheckpoint();
  assert.equal(Words.fromCheckpoint(pending).getState().active.axis,'cross');
  game.board[9][0]='C';game.board[10][7]='C';game.board[11][7]='C';
  const result=place(game,7);
  assert.equal(result.type,'bomb');assert.equal(result.axis,'cross');assert.equal(result.row,9);assert.equal(result.column,7);
  assert.equal(game.getState().board[9][0],null,'the horizontal prism ray must clear a neighbor cell');
  assert.ok(game.getState().board.every(row=>row[7]===null),'the vertical prism ray must clear the entire column');
  assert.equal(game.getState().wordsSolved,0,'a cross bomb never fabricates a vocabulary completion');
  assert.deepEqual(game.getState().reviewDue,[0]);
});

test('negative: a saved prism blast cannot be counterfeited on an early or ordinary falling letter',()=>{
  const fresh=Words.create({language:'en'}).toCheckpoint();
  assert.throws(()=>Words.fromCheckpoint({...fresh,active:{...fresh.active,axis:'cross'}}),/checkpoint/i);
  const bomb=Words.create({language:'en',queue:Array(7).fill('C')});
  for(let i=0;i<7;i++)place(bomb,i);
  assert.throws(()=>Words.fromCheckpoint({...bomb.toCheckpoint(),active:{...bomb.getState().active,axis:'cross'}}),/checkpoint/i);
});

test('Moon Trace forecasts the actual landing row and blast axis without changing the board or save',()=>{
  const g=Words.create({language:'en',stage:1,queue:Array(7).fill('C')});
  assert.equal(g.getState().bombPreview,null,'ordinary falling letters have no blast trace');
  for(const x of [0,0,1,2,3,4,5])place(g,x);
  const board=JSON.stringify(g.getState().board);
  assert.deepEqual(g.getState().bombPreview,{axis:'row',row:10,column:3,letters:1},'a raised landing cell and one actually hit letter are forecast');
  assert.equal(g.switchBomb(),true);
  assert.deepEqual(g.getState().bombPreview,{axis:'column',row:10,column:3,letters:1},'switching direction counts only the affected column');
  for(let x=3;x>0;x--)assert.equal(g.move(-1),true);
  const checkpoint=JSON.stringify(g.toCheckpoint());
  assert.deepEqual(g.getState().bombPreview,{axis:'column',row:9,column:0,letters:2},'a taller stack and two column letters update the same forecast');
  assert.equal(JSON.stringify(g.toCheckpoint()),checkpoint,'the projection itself never changes the checkpoint');
  assert.equal(Object.hasOwn(g.toCheckpoint(),'bombPreview'),false,'forecast remains derived, not saved');
  assert.equal(JSON.stringify(g.getState().board),board,'no speculative blast changes the board');
  const predicted=g.getState().bombPreview,event=g.hardDrop();
  assert.deepEqual({axis:event.axis,row:event.row??predicted.row,column:event.column,letters:predicted.letters},predicted,'the actual explosion matches the visual forecast');
  assert.equal(g.getState().bombPreview,null,'after the blast the next letter has no preview');
});

test('Moon Trace handles a genuine two-axis prism and cannot be forged by a saved letter',()=>{
  const original=Words.create({language:'tr',stage:1});
  const forged={...original.toCheckpoint(),bombPreview:{axis:'cross',row:0,column:0}};
  assert.equal(Words.fromCheckpoint(forged).getState().bombPreview,null,'untrusted preview fields never enable a bomb');
  const cp=Words.create({language:'en',stage:1}).toCheckpoint();
  cp.bombsEarned=2;cp.bombsUsed=2;cp.reviewDue=[0];cp.queue=Array(7).fill('C');cp.active={kind:'letter',value:'C',x:3,y:0};
  const g=Words.fromCheckpoint(cp);
  for(const x of [0,1,2,3,4,5,6])place(g,x);
  assert.equal(g.getState().active.axis,'cross');
  while(g.getState().active.x<7)assert.equal(g.move(1),true);
  const predicted=g.getState().bombPreview;
  assert.deepEqual(predicted,{axis:'cross',row:11,column:7,letters:7},'the intersection counts the actual seven letter cells only');
  g.pause();
  assert.deepEqual(Words.fromCheckpoint(g.toCheckpoint()).getState().bombPreview,predicted,'pause and offline restore retain the exact effect preview');
  g.resume();
  const event=g.hardDrop();
  assert.equal(event.axis,'cross');assert.equal(event.row,predicted.row);assert.equal(event.column,predicted.column);
});

test('a real prism rescue charges a short letter-based echo window; only a correct next word earns its small bonus',()=>{
  const cp=Words.create({language:'en',stage:1}).toCheckpoint();
  cp.bombsEarned=2;cp.bombsUsed=2;cp.reviewDue=[0];cp.queue=Array(7).fill('C');cp.active={kind:'letter',value:'C',x:3,y:0};
  const game=Words.fromCheckpoint(cp);
  for(const lane of [0,1,2,3,4,5,6])place(game,lane);
  assert.equal(game.getState().active.axis,'cross');
  place(game,7);
  assert.equal(game.getState().prismEcho,3,'three correct-letter opportunities after an earned prism');
  assert.equal(game.getState().active.value,'T','the honest post-Prism sequence starts bottom-up for an optional vertical puzzle');
  game.queue=['A','C']; // The same target letters still support the horizontal route.
  const current=game.getState().active.value;
  place(game,[...'CAT'].indexOf(current));
  assert.equal(game.getState().prismEcho,2);
  const restored=Words.fromCheckpoint(JSON.parse(JSON.stringify(game.toCheckpoint())));
  assert.equal(restored.getState().prismEcho,2,'window survives offline interruption');
  solveWord(restored,'CAT');
  assert.equal(restored.getState().lastEvent.echoBonus,80);
  assert.equal(restored.getState().score,380,'the bonus is small and requires the real dictionary word');
  assert.equal(restored.getState().prismEcho,0,'one word cannot cash in the echo twice');
  assert.equal(game.getState().score,0,'restoring never aliases the original board');
});

test('Prism Moon Weave rewards an actual vertical spelling after a earned cross blast without forcing a horizontal player',()=>{
  const cp=Words.create({language:'en',stage:1}).toCheckpoint();
  cp.bombsEarned=2;cp.bombsUsed=2;cp.reviewDue=[0];cp.queue=Array(7).fill('C');cp.active={kind:'letter',value:'C',x:3,y:0};
  const rescued=Words.fromCheckpoint(cp);
  for(const lane of [0,1,2,3,4,5,6])place(rescued,lane);
  assert.equal(rescued.getState().active.axis,'cross');
  place(rescued,7);
  assert.equal(rescued.getState().prismEcho,3);
  const puzzle=rescued.toCheckpoint();
  assert.equal(rescued.getState().active.value,'T','a real blast should provide a playable vertical letter sequence');
  assert.deepEqual([rescued.getState().active.value,...puzzle.queue.slice(0,2)],['T','A','C']);
  const vertical=Words.fromCheckpoint(puzzle);
  place(vertical,3);place(vertical,3);
  const interrupted=Words.fromCheckpoint(JSON.parse(JSON.stringify(vertical.toCheckpoint())));
  assert.equal(interrupted.getState().prismEcho,1,'vertical word construction survives offline restart');
  const result=place(interrupted,3);
  assert.equal(result.type,'word');assert.equal(result.word,'CAT');
  assert.equal(result.echoBonus,80);assert.equal(result.weaveBonus,40);
  assert.equal(result.orientation,'vertical');
  assert.equal(interrupted.getState().score,420,'extra weave credits only real vertical spelling');
  assert.equal(interrupted.getState().prismEcho,0);
  const horizontal=Words.fromCheckpoint(puzzle);
  for(const lane of [2,1,0])place(horizontal,lane);
  assert.equal(horizontal.getState().lastEvent.echoBonus,80);
  assert.equal(horizontal.getState().lastEvent.weaveBonus,0,'horizontal spelling still earns the original +80');
  assert.equal(horizontal.getState().score,380);
});

test('Moon Weave Relay requires two real consecutive word axes and persists its pending horizontal clue',()=>{
  const cp=Words.create({language:'en',stage:1}).toCheckpoint();
  cp.bombsEarned=2;cp.bombsUsed=2;cp.reviewDue=[0];cp.queue=Array(7).fill('C');cp.active={kind:'letter',value:'C',x:3,y:0};
  const game=Words.fromCheckpoint(cp);
  for(const lane of [0,1,2,3,4,5,6])place(game,lane);
  assert.equal(game.getState().active.axis,'cross');
  place(game,7);
  for(let i=0;i<3;i++)place(game,3); // T, A, C stack into actual CAT, top to bottom.
  assert.equal(game.getState().lastEvent.weaveBonus,40);
  assert.equal(game.getState().target.word,'SUN');
  assert.equal(game.getState().weaveRelay,'SUN','the next lesson clue, not a free reward, is charged');
  const saved=JSON.parse(JSON.stringify(game.toCheckpoint()));
  const resumed=Words.fromCheckpoint(saved);
  assert.equal(resumed.getState().weaveRelay,'SUN');
  solveWord(resumed,'SUN');
  const event=resumed.getState().lastEvent;
  assert.equal(event.word,'SUN');assert.equal(event.orientation,'horizontal');
  assert.equal(event.relayBonus,60,'only a second genuine target on the other axis completes the optical relay');
  assert.equal(resumed.getState().score,830);
  assert.equal(resumed.getState().weaveRelay,null,'the relay is not repeatable');
  assert.equal(resumed.getState().target.word,'DOG');
  solveWord(resumed,'DOG');
  assert.equal(resumed.getState().lastEvent.relayBonus,0,'the next ordinary word earns no extra relay');
});

test('Moon Weave Gate opens only after genuine vertical Prism, horizontal Relay, vertical target sequence',()=>{
  const cp=Words.create({language:'en',stage:1}).toCheckpoint();
  cp.bombsEarned=2;cp.bombsUsed=2;cp.reviewDue=[0];cp.queue=Array(7).fill('C');cp.active={kind:'letter',value:'C',x:3,y:0};
  const game=Words.fromCheckpoint(cp);
  for(const lane of [0,1,2,3,4,5,6])place(game,lane);
  assert.equal(game.getState().active.axis,'cross');
  place(game,7);
  for(let i=0;i<3;i++)place(game,3); // True T-A-C drops vertically into CAT.
  assert.equal(game.getState().lastEvent.weaveBonus,40);
  solveWord(game,'SUN'); // True horizontal second target earns the prior +60 Relay.
  assert.equal(game.getState().lastEvent.relayBonus,60);
  assert.equal(game.getState().weaveBridge,'DOG','a third clue now invites a final vertical crossing');
  const paused=game.toCheckpoint();
  assert.equal(paused.weaveBridge,'DOG');
  const resumed=Words.fromCheckpoint(JSON.parse(JSON.stringify(paused)));
  assert.equal(resumed.getState().weaveBridge,'DOG');
  const planned=resumed.toCheckpoint();
  planned.active={kind:'letter',value:'G',x:3,y:0};planned.queue=['O','D']; // Legal falling letters; only placement earns points.
  const final=Words.fromCheckpoint(planned);
  for(let i=0;i<3;i++)place(final,3);
  assert.equal(final.getState().lastEvent.word,'DOG');
  assert.equal(final.getState().lastEvent.orientation,'vertical');
  assert.equal(final.getState().lastEvent.bridgeBonus,30);
  assert.equal(final.getState().score,1260);
  assert.equal(final.getState().weaveBridge,null,'gate is consumed and cannot reward a second word');
  assert.deepEqual(final.getState().reviewDue,[0],'the earlier rescue still requires a genuine review');
  const horizontal=Words.fromCheckpoint(paused);
  solveWord(horizontal,'DOG');
  assert.equal(horizontal.getState().lastEvent.bridgeBonus,0,'ordinary horizontal spelling stays possible, without extra gate points');
  assert.equal(horizontal.getState().weaveBridge,null);
});

test('Moon Weave Gate respects Turkish letter accents and refuses forged or interrupted saves',()=>{
  const base=Words.create({language:'tr',stage:1}).toCheckpoint();
  for(const fake of [
    {...base,weaveBridge:'GÜL'},
    {...base,weaveBridge:'KAR',wordsSolved:1,bombsEarned:3,bombsUsed:3,combo:2,bestCombo:2},
    {...base,weaveBridge:'BAL',wordsSolved:2,bombsEarned:3,bombsUsed:3,combo:2,bestCombo:2},
    {...base,weaveBridge:'GÜL',wordsSolved:2,bombsEarned:3,bombsUsed:3,combo:0,bestCombo:2},
    {...base,weaveBridge:'GÜL',wordsSolved:2,bombsEarned:3,bombsUsed:3,combo:2,bestCombo:2,prismEcho:1}
  ])assert.throws(()=>Words.fromCheckpoint(fake),/checkpoint/i);
  assert.equal(Object.hasOwn(base,'weaveBridge'),false,'v1 save bytes remain unchanged without an earned gate');
  const prep={...base,bombsEarned:2,bombsUsed:2,reviewDue:[0],queue:Array(7).fill('B'),active:{kind:'letter',value:'B',x:3,y:0}};
  const game=Words.fromCheckpoint(prep);
  for(const lane of [0,1,2,3,4,5,6])place(game,lane);
  place(game,7);
  for(let i=0;i<3;i++)place(game,3); // L-A-B -> BAL.
  solveWord(game,'KAR');
  assert.equal(game.getState().weaveBridge,'GÜL');
  const old=game.toCheckpoint();
  old.active={kind:'letter',value:'L',x:3,y:0};old.queue=['Ü','G'];
  const played=Words.fromCheckpoint(old);
  for(let i=0;i<3;i++)place(played,3);
  assert.equal(played.getState().lastEvent.word,'GÜL');
  assert.equal(played.getState().lastEvent.bridgeBonus,30,'native Ü is not replaced by ASCII U');
  const broken=Words.fromCheckpoint(game.toCheckpoint());
  const blocked=broken.toCheckpoint();blocked.active={kind:'bomb',value:'💣',x:3,y:0,axis:'cross'};
  blocked.missStreak=broken.getState().bombThreshold;blocked.bombsEarned=4;
  assert.throws(()=>Words.fromCheckpoint(blocked),/checkpoint/i,'invalid bomb saves must not bypass safety checks');
  // A real future rescue always breaks the gate, even if the answer was almost complete.
  const interrupted=Words.fromCheckpoint(game.toCheckpoint());
  const snapshot=interrupted.toCheckpoint();snapshot.active={kind:'letter',value:'G',x:3,y:0};snapshot.queue=Array(8).fill('G');
  const misses=Words.fromCheckpoint(snapshot);
  for(const lane of [0,1,2,3,4,5,6])place(misses,lane);
  assert.equal(misses.getState().active.kind,'bomb');
  place(misses,7);
  assert.equal(misses.getState().weaveBridge,null);
});

test('negative: vertical followup, rescue bomb and forged saved relay cannot complete Moon Weave Relay',()=>{
  const base=Words.create({language:'en',stage:1}).toCheckpoint();
  for(const forged of [
    {...base,weaveRelay:'SUN'},
    {...base,weaveRelay:'DOG'},
    {...base,weaveRelay:7},
    {...base,weaveRelay:true},
    {...base,weaveRelay:'CAT',bombsEarned:3,bombsUsed:3},
  ])assert.throws(()=>Words.fromCheckpoint(forged),/checkpoint/i);
  const old=Words.fromCheckpoint(base);
  assert.equal(old.getState().weaveRelay,null);
  assert.equal(Object.hasOwn(old.toCheckpoint(),'weaveRelay'),false,'legacy v1 saves must keep their exact checksum-safe shape');
  // An honest pending relay must never become a win if the learner spells vertically again.
  const g=Words.create({language:'en',stage:1});solveWord(g,'CAT');
  const active=g.toCheckpoint();active.bombsEarned=3;active.bombsUsed=3;active.weaveRelay='SUN';
  active.active={kind:'letter',value:'N',x:3,y:0};active.queue=['U','S'];
  const vertical=Words.fromCheckpoint(active);
  for(let i=0;i<3;i++)place(vertical,3);
  assert.equal(vertical.getState().lastEvent.word,'SUN');
  assert.equal(vertical.getState().lastEvent.orientation,'vertical');
  assert.equal(vertical.getState().lastEvent.relayBonus,0);
  assert.equal(vertical.getState().weaveRelay,null);
  const interrupted=Words.fromCheckpoint({...active,active:{kind:'letter',value:'S',x:3,y:0},queue:Array(7).fill('S')});
  for(const lane of [0,1,2,3,4,5,6])place(interrupted,lane);
  assert.equal(interrupted.getState().active.kind,'bomb');
  place(interrupted,7);
  assert.equal(interrupted.getState().weaveRelay,null,'a rescue bomb breaks the planned second-axis streak');
});

test('negative: a vertical word without earned Prism Echo is not a Moon Weave or a learning shortcut',()=>{
  const game=Words.create({language:'en',stage:1,queue:['T','A','C']});
  for(let i=0;i<3;i++)place(game,3);
  const event=game.getState().lastEvent;
  assert.equal(event.word,'CAT');assert.equal(event.orientation,'vertical');
  assert.equal(event.weaveBonus,0);assert.equal(event.echoBonus,0);
  assert.equal(game.getState().score,300);
  assert.equal(game.getState().wordsSolved,1);
});

test('negative: an unearned echo or an expired prism pulse cannot create fake mastery/points',()=>{
  const fresh=Words.create({language:'en'});
  const cp=fresh.toCheckpoint();
  assert.equal(fresh.getState().prismEcho,0);
  for(const echo of [-1,1,4,99,'3'])assert.throws(()=>Words.fromCheckpoint({...cp,prismEcho:echo}),/checkpoint/i);
  const legacy={...cp};delete legacy.prismEcho;
  assert.equal(Words.fromCheckpoint(legacy).getState().prismEcho,0,'old independent saves have no echo');
  const g=Words.create({language:'en',queue:Array(7).fill('C')});
  for(let i=0;i<7;i++)place(g,i);
  place(g,7);
  assert.equal(g.getState().prismEcho,0,'an ordinary row bomb cannot charge the prism');
});

test('one-target memory review uses the real falling-letter engine without touching three-target campaigns',()=>{
  const game=Words.create({language:'tr',stage:5,practiceWord:'KELEBEK',seed:17});
  assert.equal(game.getState().targets.length,1);
  assert.equal(game.getState().practiceWord,'KELEBEK');
  const restored=Words.fromCheckpoint(JSON.parse(JSON.stringify(game.toCheckpoint())));
  assert.equal(restored.getState().practiceWord,'KELEBEK');
  solveWord(restored,'KELEBEK');
  assert.equal(restored.getState().status,'won');assert.equal(restored.getState().wordsSolved,1);
  assert.equal(Words.create({language:'tr',stage:5}).getState().targets.length,3);
  assert.throws(()=>Words.create({language:'tr',stage:5,practiceWord:'CAT'}),/word/i);
  assert.throws(()=>Words.fromCheckpoint({...game.toCheckpoint(),practiceWord:'CAT'}),/checkpoint/i);
});
