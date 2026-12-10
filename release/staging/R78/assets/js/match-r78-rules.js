/* R78: color bomb plus striped/packed candy. Pure geometry, no RNG or hidden state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BulmacaMatchR78=api;})(globalThis,()=>{'use strict';
function comboCells(board,color,kind){const out=new Set();for(let i=0;i<64;i++){if(board[i]%10!==color)continue;const row=i>>3,col=i%8;if(kind===1)for(let x=0;x<8;x++)out.add(row*8+x);else if(kind===2)for(let y=0;y<8;y++)out.add(y*8+col);else if(kind===3)for(let y=Math.max(0,row-1);y<=Math.min(7,row+1);y++)for(let x=Math.max(0,col-1);x<=Math.min(7,col+1);x++)out.add(y*8+x);}return [...out].sort((a,b)=>a-b);}
return {comboCells};});
