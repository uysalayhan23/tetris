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
