/* Offline, deterministic gesture interpretation for both Android WebView and tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalControls=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function gesture(start,end){
    if(!start||!end||![start.x,start.y,end.x,end.y].every(Number.isFinite))return [];
    const dx=end.x-start.x,dy=end.y-start.y;
    if(Math.abs(dx)<20&&Math.abs(dy)<20)return ['rotate'];
    if(Math.abs(dx)>Math.abs(dy))return Array(Math.min(4,Math.max(1,Math.floor(Math.abs(dx)/28)))).fill(dx>0?'right':'left');
    // Moon-Slide: a long, mostly vertical upward drag makes a deliberate HOLD.
    // Short/upward accidental movement is inert and can never hard-drop.
    if(dy<=-150)return Math.abs(dx)<=45?['hold']:[];
    return dy<0?[]:[dy>75?'drop':'down'];
  }
  function createTouchController(){
    let startPoint=null;
    return {
      start(point){startPoint=point&&Number.isFinite(point.x)&&Number.isFinite(point.y)?{x:point.x,y:point.y}:null;},
      end(point,options={}){const from=startPoint;startPoint=null;return options.enabled===false?[]:gesture(from,point);},
      cancel(){startPoint=null;}
    };
  }
  return {gesture,createTouchController};
});
