/* Original, tiny offline crystal chimes: no samples, streaming or network access. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalAudio=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MELODIES={
    home:[392,523.25,587.33,659.25],
    play:[329.63,392,493.88,587.33],
    words:[440,523.25,659.25,587.33]
  };
  const CUES={
    tap:[[659.25,0,.08,.012]],
    move:[[440,0,.05,.009]],
    drop:[[329.63,0,.12,.035],[220,.08,.17,.018]],
    clear:[[523.25,0,.14,.038],[659.25,.08,.16,.034],[783.99,.16,.22,.035]],
    word:[[523.25,0,.14,.035],[659.25,.12,.16,.036],[880,.24,.24,.04]],
    blast:[[196,0,.21,.05],[293.66,.11,.16,.025]],
    win:[[392,0,.19,.036],[523.25,.15,.19,.037],[659.25,.3,.19,.038],[783.99,.45,.38,.04]]
  };
  function create(host={}){
    const Context=host.AudioContext||host.webkitAudioContext;
    let ctx=null,timer=null,scene='home',step=0,musicVolume=100,soundVolume=100;
    function setVolumes(music=100,sound=100){musicVolume=Number.isFinite(music)?Math.max(0,Math.min(100,music)):100;soundVolume=Number.isFinite(sound)?Math.max(0,Math.min(200,sound)):100;}
    function activate(){
      if(!Context)return false;
      if(!ctx)try{ctx=new Context();}catch(_){return false;}
      if(ctx.state==='suspended'||ctx.state==='interrupted')try{const result=ctx.resume?.();result?.catch?.(()=>{});}catch(_){/* Low-power fallback: keep playing silently. */}
      return true;
    }
    function note(frequency,offset,duration,volume,type='sine'){
      if(!ctx||volume<=0)return;
      try{
        const at=ctx.currentTime+Math.max(0,offset),osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=type;osc.frequency.setValueAtTime(frequency,at);
        gain.gain.setValueAtTime(.0001,at);
        gain.gain.exponentialRampToValueAtTime(Math.min(.1,volume),at+.018);
        gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        osc.connect(gain);gain.connect(ctx.destination);osc.start(at);osc.stop(at+duration+.012);
      }catch(_){/* An interrupted WebView audio graph must never interrupt the game. */}
    }
    function play(kind,enabled){
      if(!enabled||!ctx||soundVolume===0||!Object.prototype.hasOwnProperty.call(CUES,kind))return false;
      for(const [frequency,offset,duration,volume] of CUES[kind])note(frequency,offset,duration,volume*soundVolume/100,kind==='blast'?'triangle':'sine');
      return true;
    }
    function phrase(){
      // Do not accumulate notes at a frozen AudioContext clock while resume is blocked.
      if(!ctx||ctx.state==='suspended'||ctx.state==='interrupted'||ctx.state==='closed')return;
      const melody=MELODIES[scene]||MELODIES.home;
      for(let i=0;i<4;i++)note(melody[(step+i)%melody.length],i*.74,.43,.014*musicVolume/100,'sine');
      step=(step+1)%melody.length;
    }
    function music(enabled,nextScene){
      if(Object.prototype.hasOwnProperty.call(MELODIES,nextScene))scene=nextScene;
      if(!enabled){if(timer!==null)host.clearInterval?.(timer);timer=null;return false;}
      if(!ctx)return false; // Media playback starts only after a real user gesture.
      if(timer===null){
        // A visible scene may resume an existing context, never create one without a gesture.
        if(ctx.state==='suspended'||ctx.state==='interrupted')activate();
        phrase();timer=host.setInterval?.(phrase,3300)??null;
      }
      return true;
    }
    function stop(){music(false,scene);}
    return {activate,play,music,stop,setVolumes};
  }
  return {create};
});
