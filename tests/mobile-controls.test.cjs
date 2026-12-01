const {test}=require('node:test');
const assert=require('node:assert/strict');
const Controls=require('../app/src/main/assets/js/controls.js');

test('tap and deliberate directional gestures map to bounded public game actions',()=>{
  assert.deepEqual(Controls.gesture({x:100,y:100},{x:110,y:113}),['rotate']);
  assert.deepEqual(Controls.gesture({x:150,y:100},{x:35,y:104}),['left','left','left','left']);
  assert.deepEqual(Controls.gesture({x:20,y:100},{x:77,y:110}),['right','right']);
  assert.deepEqual(Controls.gesture({x:100,y:90},{x:108,y:171}),['drop']);
  assert.deepEqual(Controls.gesture({x:100,y:90},{x:110,y:130}),['down']);
});
test('touch cancel, invalid coordinates and accidental upward motion cannot trigger a drop',()=>{
  assert.deepEqual(Controls.gesture({x:100,y:190},{x:101,y:90}),[]);
  assert.deepEqual(Controls.gesture(null,{x:20,y:20}),[]);
  assert.deepEqual(Controls.gesture({x:NaN,y:0},{x:20,y:20}),[]);
  assert.deepEqual(Controls.gesture({x:0,y:0},{x:0,y:Infinity}),[]);
  const touch=Controls.createTouchController();
  touch.start({x:50,y:50});touch.cancel();
  assert.deepEqual(touch.end({x:60,y:61}),[]);
  touch.start({x:50,y:50});
  assert.deepEqual(touch.end({x:170,y:50},{enabled:false}),[]);
  assert.deepEqual(touch.end({x:170,y:50}),[],'inactive interaction must consume stale touch');
  touch.start({x:50,y:50});
  assert.deepEqual(touch.end({x:51,y:52}),['rotate']);
});
test('deliberate long upward Moon-Slide stashes a piece, short upward slips do nothing',()=>{
  assert.deepEqual(Controls.gesture({x:90,y:210},{x:95,y:90}),[]);
  assert.deepEqual(Controls.gesture({x:90,y:260},{x:95,y:100}),['hold']);
  assert.deepEqual(Controls.gesture({x:90,y:260},{x:125,y:98}),['hold']);
  assert.deepEqual(Controls.gesture({x:90,y:260},{x:220,y:98}),[], 'diagonal travel should not trigger a tactical hold');
});
test('compact screens scale sideways swipes to visible cell width without loosening hold safety',()=>{
  const start={x:70,y:200},end={x:131,y:203};
  assert.deepEqual(Controls.gesture(start,end),['right','right']);
  assert.deepEqual(Controls.gesture(start,end,{stepPx:20}),['right','right','right']);
  assert.deepEqual(Controls.gesture(start,end,{stepPx:-20}),['right','right'],'invalid calibration must fall back safely');
  assert.deepEqual(Controls.gesture(start,end,null),['right','right'],'missing platform geometry is safe');
  const touch=Controls.createTouchController();
  touch.start(start,{stepPx:20});
  assert.deepEqual(touch.end(end),['right','right','right']);
  touch.start(start,{stepPx:20});touch.cancel();
  assert.deepEqual(touch.end({x:70,y:360}),[],'calibration cannot revive a cancelled drop');
  touch.start(start,null);
  assert.deepEqual(touch.end(end),['right','right']);
  assert.deepEqual(Controls.gesture(start,{x:75,y:20},{stepPx:20}),['hold'],'deliberate HOLD threshold stays strict');
});

test('320px portrait treats a deliberate 18px lateral micro-swipe as one cell, not rotate',()=>{
  const a={x:100,y:120};
  assert.deepEqual(Controls.gesture(a,{x:118,y:123},{stepPx:20}),['right']);
  assert.deepEqual(Controls.gesture(a,{x:82,y:123},{stepPx:20}),['left']);
  assert.deepEqual(Controls.gesture(a,{x:118,y:136},{stepPx:20}),['rotate'],'diagonal finger jitter stays a tap');
  assert.deepEqual(Controls.gesture(a,{x:118,y:123}),['rotate'],'old 28px defaults stay conservative');
  assert.deepEqual(Controls.gesture(a,{x:118,y:123},{stepPx:42}),['rotate'],'wide boards reject tiny accidental swipes');
  const t=Controls.createTouchController();t.start(a,{stepPx:20});
  assert.deepEqual(t.end({x:118,y:123}),['right']);
  t.start(a,{stepPx:20});t.cancel();
  assert.deepEqual(t.end({x:118,y:123}),[]);
});

test('keyboard play shortcuts remain available from the board, without hijacking system combinations',()=>{
  const board={closest:()=>null};
  for(const [mode,key,expected] of [
    ['play','ArrowLeft','left'],['play','ArrowUp','rotate'],['play',' ','drop'],
    ['play','c','hold'],['play','Escape','pause'],
    ['words','ArrowRight','word-right'],['words','ArrowUp','word-bomb-switch'],
    ['words',' ','word-drop'],['words','Escape','home']
  ])assert.equal(Controls.keyboardAction({key,target:board},mode),expected);
  assert.equal(Controls.keyboardAction({key:' ',target:board,repeat:true},'words'),null,'a held Space must not repeatedly drop letters');
  assert.equal(Controls.keyboardAction({key:'ArrowLeft',target:board,ctrlKey:true},'play'),null);
  assert.equal(Controls.keyboardAction({key:'ArrowLeft',target:board,metaKey:true},'play'),null);
  assert.equal(Controls.keyboardAction({key:'ArrowLeft',target:board,altKey:true},'play'),null);
  assert.equal(Controls.keyboardAction({key:'ArrowLeft',target:board,defaultPrevented:true},'play'),null);
  assert.equal(Controls.keyboardAction({key:' ',target:board,isComposing:true},'words'),null);
  assert.equal(Controls.keyboardAction({key:' ',target:board},'home'),null);
  assert.equal(Controls.keyboardAction({key:'toString',target:board},'play'),null,'unmapped keyboard names must never inherit object methods');
});

test('focused mobile controls keep native Space/Enter/arrow activation and disclosure navigation',()=>{
  const focused=tag=>({closest:selector=>selector.split(',').map(s=>s.trim()).includes(tag)?{}:null});
  for(const tag of ['button','a','input','select','textarea','summary','[role="button"]','[role="slider"]','[contenteditable="true"]']){
    assert.equal(Controls.keyboardAction({key:' ',target:focused(tag)},'words'),null,`${tag} needs native activation, not an unwanted letter drop`);
    assert.equal(Controls.keyboardAction({key:'ArrowLeft',target:focused(tag)},'play'),null,`${tag} needs native navigation, not a moving Tetris block`);
  }
  assert.equal(Controls.keyboardAction({key:' ',target:{isContentEditable:true,closest:()=>null}},'play'),null);
});
