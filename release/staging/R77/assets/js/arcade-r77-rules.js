/* R77: deterministic new-game rules; only revision 10 uses these. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BulmacaR77=api;})(globalThis,()=>{'use strict';
const extraShapes=[[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[1,0],[0,1],[1,1],[2,1]]];
function normalizeMarbles(s){if(s.shot||!s.chain.length)return s;const colors=[...new Set(s.chain)];for(const k of ['ammo','next'])if(!colors.includes(s[k])){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;s[k]=colors[Math.floor(s.rng/4294967296*colors.length)];}return s;}
function lines(board,n){let count=0;for(let k=0;k<n;k++){if(board.slice(k*n,(k+1)*n).every(Boolean))count++;if(Array.from({length:n},(_,i)=>board[i*n+k]).every(Boolean))count++;}return count;}
function speed(s){return 1+Math.min(9,Math.max(0,s.stage-2))*.025;}
function bonus(s,kind){if(kind==='life'){s.lives=Math.min(5,s.lives+1);return true;}return false;}
return {extraShapes,normalizeMarbles,lines,speed,bonus};});
