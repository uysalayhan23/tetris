/* Original offline crystal themes and chimes: no samples, streaming or network access. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalAudio=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MELODIES={
    home:[392,523.25,587.33,659.25],
    play:[329.63,392,493.88,587.33],
    words:[440,523.25,659.25,587.33]
  };
  // Eight original four-bar motifs. MIDI pitch numbers, not recordings or external songs.
  const THEMES=Object.freeze([
    ['crystal-dawn',88,'sine',[60,64,67,72,69,67,64,62,65,69,72,74,67,64,62,60],[48,45,53,55]],
    ['forest-waltz',104,'triangle',[69,72,76,74,72,69,67,64,65,69,72,77,76,72,67,69],[45,48,41,43]],
    ['frost-lantern',76,'sine',[74,69,77,76,72,67,74,72,70,65,72,74,77,74,69,67],[50,48,46,43]],
    ['amber-road',116,'triangle',[65,65,69,72,74,72,69,65,67,70,74,77,76,74,70,67],[41,45,46,48]],
    ['moon-mirror',82,'sine',[71,78,76,74,69,76,74,71,67,74,72,69,66,69,73,71],[47,45,43,42]],
    ['prism-dance',124,'triangle',[67,71,74,79,76,74,71,67,69,72,76,81,79,76,74,71],[43,47,45,50]],
    ['silver-wind',96,'sine',[62,69,66,74,71,66,69,64,67,71,74,79,76,72,69,66],[50,47,43,45]],
    ['royal-finale',108,'triangle',[72,67,76,79,77,72,69,76,74,70,77,82,79,77,74,72],[48,53,46,55]]
  ].map(([id,bpm,timbre,melody,bass])=>Object.freeze({id,bpm,timbre,melody:Object.freeze(melody),bass:Object.freeze(bass)})));
  function themeForLevel(level){return Number.isInteger(level)&&level>=1&&level<=100?THEMES[(level-1)%THEMES.length]:null;}
  const hz=midi=>440*2**((midi-69)/12);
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
    let ctx=null,timer=null,scene='home',theme=null,step=0,musicVolume=100,soundVolume=100,epoch=0;
    let musicVoices=[];
    function setVolumes(music=100,sound=100){const next=Number.isFinite(music)?Math.max(0,Math.min(100,music)):100;if(next!==musicVolume)cancelMusicVoices();musicVolume=next;soundVolume=Number.isFinite(sound)?Math.max(0,Math.min(200,sound)):100;}
    function activate(){
      if(!Context)return false;
      if(!ctx)try{ctx=new Context();}catch(_){return false;}
      if(ctx.state==='suspended'||ctx.state==='interrupted')try{const result=ctx.resume?.();result?.catch?.(()=>{});}catch(_){/* Low-power fallback: keep playing silently. */}
      return true;
    }
    function note(frequency,offset,duration,volume,type='sine',ambient=false){
      if(!ctx||volume<=0)return;
      try{
        const at=ctx.currentTime+Math.max(0,offset),osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=type;osc.frequency.setValueAtTime(frequency,at);
        gain.gain.setValueAtTime(.0001,at);
        gain.gain.exponentialRampToValueAtTime(Math.min(.1,volume),at+.018);
        gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
        osc.connect(gain);gain.connect(ctx.destination);osc.start(at);osc.stop(at+duration+.012);
        if(ambient)musicVoices.push({osc,gain,end:at+duration+.012});
      }catch(_){/* An interrupted WebView audio graph must never interrupt the game. */}
    }
    function play(kind,enabled){
      if(!enabled||!ctx||soundVolume===0||!Object.prototype.hasOwnProperty.call(CUES,kind))return false;
      for(const [frequency,offset,duration,volume] of CUES[kind])note(frequency,offset,duration,volume*soundVolume/100,kind==='blast'?'triangle':'sine');
      return true;
    }
    function cancelMusicVoices(){
      const now=ctx?.currentTime??0;
      for(const {osc,gain,end} of musicVoices){
        if(end<=now)continue;
        try{
          // Silence queued notes, softly release already sounding notes.
          gain.gain.cancelScheduledValues?.(now);
          gain.gain.setTargetAtTime?.(.0001,now,.008);
          osc.stop(now+.04);
        }catch(_){try{gain.disconnect?.();}catch(_){}}
      }
      musicVoices=[];
    }
    function phrase(){
      // Do not accumulate notes at a frozen AudioContext clock while resume is blocked.
      if(!ctx||ctx.state==='suspended'||ctx.state==='interrupted'||ctx.state==='closed')return;
      musicVoices=musicVoices.filter(v=>v.end>ctx.currentTime);
      if(theme){
        const beat=60/theme.bpm,bar=step%4,volume=musicVolume/100;
        for(let i=0;i<4;i++)note(hz(theme.melody[bar*4+i]),i*beat,beat*.82,.014*volume,theme.timbre,true);
        // Soft root and fifth keep the melody musical without overpowering effects.
        note(hz(theme.bass[bar]),0,beat*1.8,.009*volume,'sine',true);
        note(hz(theme.bass[bar]+7),2*beat,beat*1.8,.007*volume,'sine',true);
        step=(step+1)%4;
      }else{
        const melody=MELODIES[scene]||MELODIES.home;
        for(let i=0;i<4;i++)note(melody[(step+i)%melody.length],i*.74,.43,.014*musicVolume/100,'sine',true);
        step=(step+1)%melody.length;
      }
    }
    function music(enabled,nextScene,level){
      const selected=Object.prototype.hasOwnProperty.call(MELODIES,nextScene)?nextScene:scene;
      const nextTheme=selected==='play'?themeForLevel(level):null;
      const changed=scene!==selected||theme!==nextTheme;
      if(changed||!enabled){
        ++epoch;
        if(timer!==null)host.clearInterval?.(timer);
        timer=null;cancelMusicVoices();
        if(changed)step=0;
      }
      scene=selected;theme=nextTheme;
      if(!enabled||!ctx)return false;
      if(timer===null){
        if(ctx.state==='suspended'||ctx.state==='interrupted')activate();
        phrase();const generation=++epoch;
        timer=host.setInterval?.(()=>{if(epoch===generation)phrase();},theme?240000/theme.bpm:3300)??null;
      }
      return true;
    }
    function stop(){music(false,scene);}
    return {activate,play,music,stop,setVolumes};
  }
  return {create,THEMES,themeForLevel};
});
