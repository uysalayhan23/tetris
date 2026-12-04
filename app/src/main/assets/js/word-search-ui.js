/* Independent Word Search screen. No timers, network, or writes to other game saves. */
(function(){
  'use strict';
  const W=window.CrystalWordSearch,$=id=>document.getElementById(id);
  const text={tr:{title:'Kelime Avı',home:'Kelime Avı · Gizli sözcükleri bul',subtitle:'Harfler üzerinde sürükle veya başlangıç ve bitişe dokun.',difficulty:'Zorluk',category:'Kelime kategorisi',easy:'Kolay',medium:'Orta',hard:'Zor',expert:'Uzman',all:'Tüm kelimeler',short:'Kısa kelimeler (3–5)',long:'Uzun kelimeler (6–8)',nature:'Doğa ve hayvanlar',daily:'Günlük yaşam',settings:'Bulmaca ayarları ve yeni oyun',newGame:'Yeni bulmaca',board:'Harf tahtası',words:'Bulunacak kelimeler',back:'Ana menüye dön',done:'Tebrikler! Tüm kelimeler bulundu.',saved:'İlerleme kaydedildi.',failed:'İlerleme kaydedilemedi.',corrupt:'Kayıt okunamadı. Yeni bulmaca ile başla.',row:'Satır',col:'Sütun',found:'Bulundu',cancel:'Seçimi temizle'},en:{title:'Word Search',home:'Word Search · Find hidden words',subtitle:'Drag across letters, or tap the start and end.',difficulty:'Difficulty',category:'Word category',easy:'Easy',medium:'Medium',hard:'Hard',expert:'Expert',all:'All words',short:'Short words (3–5)',long:'Long words (6–8)',nature:'Nature and animals',daily:'Everyday life',settings:'Puzzle settings and new game',newGame:'New puzzle',board:'Letter board',words:'Words to find',back:'Return to main menu',done:'Congratulations! All words found.',saved:'Progress saved.',failed:'Progress could not be saved.',corrupt:'Save could not be read. Start a new puzzle.',row:'Row',col:'Column',found:'Found',cancel:'Clear selection'}};
  const sessions={};let lang='tr',game=null,anchor=null,drag=null,status='';
  const key=l=>'crystal-word-search-v1-'+l;
  function label(l){const [title,subtitle]=text[l].home.split(' · ');if($('home-hunt-title'))$('home-hunt-title').textContent=title;if($('home-hunt-subtitle'))$('home-hunt-subtitle').textContent=subtitle||'';}
  function write(next){game=next;sessions[lang]=next;try{localStorage.setItem(key(lang),JSON.stringify(next));status='saved';}catch(_){status='failed';}}
  function start(){try{write(W.create({lang,category:$('hunt-category').value,difficulty:$('hunt-difficulty').value,seed:(Date.now()^Math.floor(Math.random()*0x100000000))>>>0}));anchor=null;drag=null;$('hunt-settings').open=false;render();}catch(_){status='failed';render();}}
  function open(l){lang=l==='en'?'en':'tr';label(lang);const tr=text[lang];anchor=null;drag=null;status='';game=null;
    for(const name of ['title','subtitle','difficulty','category','words','back','cancel','settings'])$('hunt-'+name+'-label').textContent=tr[name];
    $('hunt-new').textContent=tr.newGame;$('hunt-grid').setAttribute('aria-label',tr.board);
    for(const [id,values] of [['hunt-category',W.categories],['hunt-difficulty',W.difficulties]]){const field=$(id);field.replaceChildren(...values.map(v=>{const o=document.createElement('option');o.value=v;o.textContent=tr[v];return o;}));}
    for(const l of ['tr','en'])$('hunt-lang-'+l).setAttribute('aria-pressed',String(lang===l));
    try{if(sessions[lang])write(sessions[lang]);else{const raw=localStorage.getItem(key(lang));if(raw!==null){game=W.restore(raw);if(game.lang!==lang)throw Error('Language mismatch');sessions[lang]=game;}}}catch(_){game=null;status='corrupt';}
    if(game){$('hunt-category').value=game.category;$('hunt-difficulty').value=game.difficulty;}else if(!status)return start();render();
  }
  function refresh(){const tr=text[lang];$('hunt-progress').textContent=game?game.found.length+' / '+game.targets.length:'—';$('hunt-status').textContent=(game&&game.found.length===game.targets.length?tr.done+' ':'')+(status?tr[status]:'');
    if(!game)return;const found=new Set(game.found),marked=new Set(game.targets.filter(t=>found.has(t.word)).flatMap(t=>W.path(game,t.start,t.end)));const preview=new Set(anchor===null?[]:W.path(game,anchor,drag?.end??anchor));
    for(const b of $('hunt-grid').children){const i=Number(b.dataset.cell);b.classList.toggle('hunt-found',marked.has(i));b.classList.toggle('hunt-selected',preview.has(i));b.setAttribute('aria-pressed',String(preview.has(i)));}
    for(const li of $('hunt-words').children){const f=found.has(li.dataset.word);li.classList.toggle('hunt-word-found',f);li.textContent=(f?'✓ ':'')+li.dataset.word;if(f)li.setAttribute('aria-label',tr.found+' '+li.dataset.word);else li.removeAttribute('aria-label');}
  }
  function render(){const grid=$('hunt-grid');grid.replaceChildren();$('hunt-words').replaceChildren();if(game){grid.style.setProperty('--hunt-size',game.size);const tr=text[lang];game.grid.forEach((letter,i)=>{const b=document.createElement('button');b.type='button';b.dataset.cell=i;b.textContent=letter;b.setAttribute('aria-label',`${tr.row} ${Math.floor(i/game.size)+1}, ${tr.col} ${i%game.size+1}: ${letter}`);grid.append(b);});for(const t of game.targets){const li=document.createElement('li');li.dataset.word=t.word;$('hunt-words').append(li);}}refresh();}
  function choose(a,b){if(!game)return;const next=W.select(game,a,b);if(next!==game)write(next);anchor=null;drag=null;refresh();}
  function tap(i){if(anchor===null){anchor=i;refresh();}else if(anchor===i){anchor=null;refresh();}else choose(anchor,i);}
  function cancel(){anchor=null;drag=null;refresh();}
  const grid=$('hunt-grid');
  function indexAt(e){const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');return el&&grid.contains(el)?Number(el.dataset.cell):null;}
  grid.addEventListener('pointerdown',e=>{if(!game||drag||e.button!==0)return;const i=indexAt(e);if(i===null)return;drag={id:e.pointerId,start:i,end:i,prior:anchor};anchor=i;grid.setPointerCapture(e.pointerId);refresh();e.preventDefault();});
  grid.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const i=indexAt(e);if(i!==null){drag.end=i;refresh();}});
  grid.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag,i=indexAt(e);drag=null;if(i===null)return cancel();if(i!==d.start)choose(d.start,i);else{anchor=d.prior;tap(i);}});
  grid.addEventListener('pointercancel',cancel);grid.addEventListener('lostpointercapture',()=>{if(drag)cancel();});
  grid.addEventListener('click',e=>{if(e.detail!==0)return;const b=e.target.closest('[data-cell]');if(b)tap(Number(b.dataset.cell));});
  grid.addEventListener('keydown',e=>{const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-game?.size,ArrowDown:game?.size}[e.key];const b=e.target.closest('[data-cell]');if(!game||!b||!Number.isInteger(delta))return;const i=Number(b.dataset.cell),next=i+delta;if(next>=0&&next<game.grid.length&&(Math.abs(delta)!==1||Math.floor(i/game.size)===Math.floor(next/game.size)))grid.children[next].focus({preventScroll:true});e.preventDefault();});
  $('hunt-new').addEventListener('click',start);$('hunt-cancel-label').addEventListener('click',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&game)cancel();});
  window.CrystalWordSearchUI={open,label,cancel};
})();
