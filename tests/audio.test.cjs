const {test}=require('node:test');
const assert=require('node:assert/strict');
const Audio=require('../app/src/main/assets/js/audio.js');

test('offline crystal audio uses bounded Web Audio voices for independently optional effects and music',()=>{
  const contexts=[],events=[],timers=new Map();let timerId=0;
  class FakeAudioContext{
    constructor(){this.currentTime=0;this.state='running';this.destination={};contexts.push(this);}
    createOscillator(){const voice={frequency:{setValueAtTime:()=>{}},connect:()=>{},start:()=>events.push('start'),stop:()=>events.push('stop')};return voice;}
    createGain(){return {gain:{setValueAtTime:(v)=>events.push(['gain',v]),exponentialRampToValueAtTime:(v)=>events.push(['ramp',v])},connect:()=>{}};}
    resume(){return Promise.resolve();}
  }
  const a=Audio.create({AudioContext:FakeAudioContext,setInterval:(fn)=>{timers.set(++timerId,fn);return timerId;},clearInterval:id=>timers.delete(id)});
  assert.equal(a.play('word',false),false,'effects respect a disabled toggle');
  assert.equal(contexts.length,0,'never allocate audio before a user gesture');
  assert.equal(a.activate(),true);
  assert.equal(a.play('word',true),true);
  assert.equal(contexts.length,1,'share a single light AudioContext');
  assert.ok(events.includes('start'));
  assert.equal(a.music(true,'words'),true);
  assert.equal(timers.size,1,'one ambient scheduler, not stacking loops');
  assert.equal(a.music(true,'play'),true);
  assert.equal(timers.size,1,'switching game modes cannot multiply timers');
  const last=[...timers.values()][0];last();
  assert.ok(events.filter(x=>x==='start').length>=3,'original notes are audibly scheduled');
  assert.ok(events.filter(x=>Array.isArray(x)&&x[0]==='gain').every(x=>x[1]<=0.055),'low volume protects long play');
  a.music(false,'play');assert.equal(timers.size,0);
  a.stop();assert.equal(timers.size,0);
});

test('negative: no audio context means silent but stable play, unsupported cues never allocate audio',()=>{
  const audio=Audio.create({});
  assert.equal(audio.activate(),false);
  assert.equal(audio.play('word',true),false);
  assert.equal(audio.music(true,'home'),false);
  assert.equal(audio.play('untrusted-network-audio',true),false);
  audio.stop();
});

test('foreground music resumes only an already activated suspended or interrupted context',()=>{
  let ctx,allocations=0,resumes=0,next=0,notes=0;const timers=new Map();
  class FakeContext{
    constructor(){ctx=this;allocations++;this.state='running';this.currentTime=0;this.destination={};}
    resume(){resumes++;this.state='running';return Promise.resolve();}
    createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},start(){notes++;},stop(){}};}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  }
  const a=Audio.create({AudioContext:FakeContext,setInterval:fn=>{timers.set(++next,fn);return next;},clearInterval:id=>timers.delete(id)});
  assert.equal(a.music(true,'home'),false);assert.equal(allocations,0);
  a.activate();a.music(true,'home');assert.equal(timers.size,1);
  for(const state of ['suspended','interrupted']){
    a.stop();ctx.state=state;const before=resumes,oldNotes=notes;
    assert.equal(a.music(true,'words'),true);assert.equal(resumes,before+1);assert.equal(ctx.state,'running');assert.equal(notes,oldNotes+4);
    a.music(true,'words');assert.equal(timers.size,1);assert.equal(allocations,1);assert.equal(resumes,before+1);
  }
  a.stop();assert.equal(timers.size,0);
});

test('blocked context resume does not queue ambient phrases while audio time is frozen',async()=>{
  let ctx,notes=0,resumes=0;const timers=new Map();let next=0;
  class FakeContext{
    constructor(){ctx=this;this.state='running';this.currentTime=0;this.destination={};}
    resume(){resumes++;return Promise.reject(Error('gesture required'));}
    createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},start(){notes++;},stop(){}};}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  }
  const a=Audio.create({AudioContext:FakeContext,setInterval:fn=>{timers.set(++next,fn);return next;},clearInterval:id=>timers.delete(id)});
  a.activate();a.music(true,'home');assert.equal(notes,4);a.stop();ctx.state='suspended';
  a.music(true,'play');await Promise.resolve();assert.equal(resumes,1);assert.equal(notes,4);
  const tick=[...timers.values()][0];for(let i=0;i<30;i++)tick();assert.equal(notes,4);assert.equal(timers.size,1);
  ctx.state='running';tick();assert.equal(notes,8);a.stop();assert.equal(timers.size,0);
});
