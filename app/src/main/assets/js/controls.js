/* Offline, deterministic gesture interpretation for both Android WebView and tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalControls=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function gesture(start,end,options={}){
    if(!start||!end||![start.x,start.y,end.x,end.y].every(Number.isFinite))return [];
    const dx=end.x-start.x,dy=end.y-start.y;
    const stepPx=Number.isFinite(options?.stepPx)&&options.stepPx>=18&&options.stepPx<=42?options.stepPx:28;
    // Compact 200px boards have ~20px columns: a clean 18px sideways thumb
    // stroke should move one cell. Diagonal jitter still counts as a tap.
    if(Math.abs(dx)>=Math.max(16,stepPx*.8)&&Math.abs(dx)>Math.abs(dy)*1.5)
      return Array(Math.min(4,Math.max(1,Math.floor(Math.abs(dx)/stepPx)))).fill(dx>0?'right':'left');
    if(Math.abs(dx)<20&&Math.abs(dy)<20)return ['rotate'];
    if(Math.abs(dx)>Math.abs(dy))return Array(Math.min(4,Math.max(1,Math.floor(Math.abs(dx)/stepPx)))).fill(dx>0?'right':'left');
    // Moon-Slide: a long, mostly vertical upward drag makes a deliberate HOLD.
    // Short/upward accidental movement is inert and can never hard-drop.
    if(dy<=-150)return Math.abs(dx)<=45?['hold']:[];
    return dy<0?[]:[dy>75?'drop':'down'];
  }
  function createTouchController(){
    let startPoint=null,calibration={};
    return {
      start(point,options={}){startPoint=point&&Number.isFinite(point.x)&&Number.isFinite(point.y)?{x:point.x,y:point.y}:null;calibration={stepPx:options?.stepPx};},
      end(point,options={}){const from=startPoint,scale=calibration;startPoint=null;calibration={};return options.enabled===false?[]:gesture(from,point,scale);},
      cancel(){startPoint=null;calibration={};}
    };
  }
  function keyboardAction(event,screen){
    if(!event||event.defaultPrevented||event.isComposing||event.ctrlKey||event.metaKey||event.altKey)return null;
    // Let focused native and ARIA controls handle Space, arrows and Enter.
    // Otherwise Space on a selected button drops a piece instead of clicking it.
    const target=event.target;
    if(target?.isContentEditable||target?.closest?.('button,a,input,select,textarea,summary,[contenteditable],[contenteditable="true"],[role="button"],[role="link"],[role="checkbox"],[role="combobox"],[role="menuitem"],[role="slider"],[role="spinbutton"],[role="switch"],[role="textbox"],.word-status-tray'))return null;
    if(event.key===' '&&event.repeat)return null;
    const play={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotate',' ':'drop',c:'hold',Escape:'pause'};
    const words={ArrowLeft:'word-left',ArrowRight:'word-right',ArrowDown:'word-down',ArrowUp:'word-bomb-switch',' ':'word-drop',Escape:'home'};
    const actions=screen==='play'?play:screen==='words'?words:null;
    return actions&&Object.prototype.hasOwnProperty.call(actions,event.key)?actions[event.key]:null;
  }
  return {gesture,createTouchController,keyboardAction};
});
