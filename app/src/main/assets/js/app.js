(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const store = new ProgressionStore();
  const colors = {I:'#6bd9dd',J:'#7fa9ef',L:'#f3b274',O:'#f3de88',S:'#87d5a2',T:'#ba99ed',Z:'#f28da4'};
  let engine, level, previousStatus = '', screenName = 'home', modalOpen = false, lastTick = 0, touchStart = null, previewRegionId=null;
  const ACTIVE_KEY = 'crystal-kingdom-active-v1';
  let lastSavedAt = 0;
  function clearActive() { try { store.storage?.removeItem?.(ACTIVE_KEY); } catch (_) { /* local storage disabled */ } }
  function readActive() {
    try {
      const raw = store.storage?.getItem(ACTIVE_KEY);
      if(!raw || raw.length>30000)return null;
      const saved = JSON.parse(raw);
      if(saved?.version!==1 || !store.isUnlocked(saved.levelId))return null;
      const stage=store.getLevel(saved.levelId), cp=saved.checkpoint;
      const type={lines:'targetLines',score:'targetScore',combo:'targetCombo',crystals:'targetCrystals',ice:'targetIce',locked:'targetUnlocks',bloom:'targetBlooms'}[stage.objective.type];
      if(!cp || Object.keys(cp.objectives||{}).length!==1 || cp.objectives[type]!==stage.objective.target)return null;
      const restored=TetrisEngine.fromCheckpoint(cp);
      return {stage,restored};
    }catch(_){return null;}
  }
  function persistActive() {
    if(!engine||!level)return;
    const status=engine.getState().status;
    if(status==='won'||status==='lost'){clearActive();return;}
    if(!['playing','paused'].includes(status))return;
    try { store.storage?.setItem(ACTIVE_KEY,JSON.stringify({version:1,levelId:level.id,checkpoint:engine.exportCheckpoint()}));lastSavedAt=Date.now(); }
    catch(_) { /* Storage limits must not interrupt gameplay. */ }
  }
  function resumeSaved() {
    const saved=readActive();if(!saved)return false;
    level=saved.stage;engine=saved.restored;
    if(engine.getState().status==='paused')engine.start();
    previousStatus='playing';hideModal();
    $('play-level-title').textContent=level.name;$('hud-goal').textContent=level.objective.label;
    if($('play-chapter'))$('play-chapter').textContent=store.regions.find(r=>r.id===level.regionId).name;
    screen('play');draw();persistActive();return true;
  }
  const html = x => String(x).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const button = (label, action, extra='') => `<button class="${extra||'primary-button'}" data-action="${action}">${html(label)}</button>`;
  function screen(name) {
    screenName = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-'+name));
    if (name === 'home') home();
    if (name === 'map') map();
    if (name === 'kingdom') kingdom();
    if (name === 'quests') quests();
    scrollTo(0,0);
  }
  function home() {
    if ($('wallet-coins')) $('wallet-coins').textContent=store.state.coins;
    if ($('continue-label')) $('continue-label').textContent=readActive()?'Kaldığın oyundan devam et':`Bölüm ${store.getUnlockedLevel()} seni bekliyor`;
  }
  function map() {
    const current=store.getUnlockedLevel(),region=store.regions.find(r=>r.start<=current&&current<=r.end)||store.regions[4];
    const regionComplete=store.levels.filter(l=>l.regionId===region.id&&store.state.completed[l.id]).length;
    if($('screen-map'))$('screen-map').dataset.region=region.id;
    if($('map-region-icon'))$('map-region-icon').textContent=region.icon;
    if($('map-region-number'))$('map-region-number').textContent=`BÖLGE ${String(store.regions.indexOf(region)+1).padStart(2,'0')}`;
    if($('map-region-name'))$('map-region-name').textContent=region.name;
    $('level-grid').innerHTML = store.levels.map(l => {
      const done = store.state.completed[l.id], locked = !store.isUnlocked(l.id);
      return `<button class="level-node ${done?'completed':locked?'locked':'current'}" data-action="level" data-id="${l.id}" ${locked?'disabled':''}><strong>${l.id}</strong><small>${done?'★'.repeat(done.stars):locked?'🔒':'✦'}</small></button>`;
    }).join('');
    if ($('map-progress')) $('map-progress').textContent=`${regionComplete}/20 bölge · ${Object.keys(store.state.completed).length}/100 toplam`;
  }
  function kingdom() {
    const stats=store.getRegionInfo();
    const scene=$('kingdom-scene'),region=stats.find(r=>r.id===previewRegionId&&r.unlocked)||stats.filter(r=>r.unlocked).at(-1)||stats[0];
    if(scene){
      scene.dataset.stage=String(region.stage);
      scene.dataset.region=region.id;
      scene.setAttribute('aria-label',`${region.name}, onarım seviyesi ${region.stage}/5`);
      if($('kingdom-scene-name'))$('kingdom-scene-name').textContent=region.name;
      if($('kingdom-scene-status'))$('kingdom-scene-status').textContent=['Yeniden doğmayı bekliyor','Işık yolu açıldı','Bahçeler canlandı','Ay çeşmesi akıyor','Kraliyet flamaları yükseldi','Taç ışığı tamamlandı'][region.stage];
    }
    for (const [id,val] of [['kingdom-stars',store.state.stars],['kingdom-coins',store.state.coins],['kingdom-upgrades',stats.reduce((n,r)=>n+r.stage,0)]]) if($(id))$(id).textContent=val;
    $('kingdom-grid').innerHTML=stats.map(r=>{
      const cost=(r.stage+1)*50, locked=!r.unlocked, finished=r.stage===5;
      return `<article class="upgrade-card"><button class="upgrade-icon preview-region" data-action="preview-region" data-region="${r.id}" aria-label="${html(r.name)} görünümünü incele" ${locked?'disabled':''}>${r.icon}</button><div class="content"><strong>${html(r.name)}</strong><small>${locked?'Bölüm '+r.start+' ile açılır':`Geliştirme ${r.stage}/5 · ${r.completed}/20 bölüm`}</small></div><button data-action="build" data-region="${r.id}" ${locked||finished||store.state.coins<cost?'disabled':''}>${finished?'Tamam':'✧ '+cost}</button></article>`;
    }).join('');
    home();
  }
  function quests() {
    $('quest-list').innerHTML=store.getDailyQuests().map(q=>`<article class="quest-item"><div><strong>${html(q.title)}</strong><small>${Math.min(q.current,q.target)} / ${q.target} · ${q.reward} altın</small></div><button data-action="claim" data-id="${q.id}" ${q.claimed||q.current<q.target?'disabled':''}>${q.claimed?'Alındı':'Al'}</button></article>`).join('');
  }
  function start(id) {
    if(!store.isUnlocked(id))return;
    level=store.getLevel(id);
    const obj=level.objective;
    engine=new TetrisEngine({seed:Date.now(),level:level.gravityLevel,...CrystalCampaign.createLevelSetup(level)});
    engine.start(); previousStatus='playing'; hideModal();
    $('play-level-title').textContent=level.name;
    $('hud-goal').textContent=obj.label;
    if ($('play-chapter')) $('play-chapter').textContent=store.regions.find(r=>r.id===level.regionId).name;
    screen('play'); draw();persistActive();
    if([9,15,25,35,55,76].includes(level.id)&&level.tutorial)showModal('Yeni bir krallık sırrı ✦',level.tutorial,[['Hazırım','begin']]);
  }
  function showModal(title, body, actions, theme='default') {
    $('modal-title').textContent=title; $('modal-body').textContent=body;
    $('modal').dataset.theme=theme;
    $('modal-actions').innerHTML=actions.map(([label,action,style])=>button(label,action,style)).join('');
    $('modal').hidden=false; modalOpen=true;
  }
  function hideModal() {$('modal').hidden=true;modalOpen=false;}
  function drawCell(ctx,x,y,size,type,ghost=false) {
    if(y<0||y>=20)return;
    const px=x*size,py=y*size,c=colors[type]||'#c1d5eb';ctx.save();ctx.globalAlpha=ghost?.22:1;
    const grad=ctx.createLinearGradient(px,py,px+size,py+size);grad.addColorStop(0,'#fff');grad.addColorStop(.17,c);grad.addColorStop(.8,c);grad.addColorStop(1,'#3b416b');
    ctx.fillStyle=ghost?c:grad;ctx.beginPath();
    if(typeof ctx.roundRect==='function')ctx.roundRect(px+1,py+1,size-2,size-2,size*.16);
    else ctx.rect(px+1,py+1,size-2,size-2);
    ctx.fill();
    if(!ghost){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(px+size*.18,py+size*.15,size*.62,size*.1);}ctx.restore();
  }
  function drawPreview(canvasId,type) {
    const canvas=$(canvasId),ctx=canvas?.getContext('2d');if(!ctx)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);if(!type)return;
    const shape=TetrisEngine.cells(type,0),minX=Math.min(...shape.map(p=>p[0])),minY=Math.min(...shape.map(p=>p[1]));
    const maxX=Math.max(...shape.map(p=>p[0])),maxY=Math.max(...shape.map(p=>p[1])),size=20;
    ctx.save();ctx.translate((canvas.width-(maxX-minX+1)*size)/2,(canvas.height-(maxY-minY+1)*size)/2);
    shape.forEach(([x,y])=>drawCell(ctx,x-minX,y-minY,size,type));ctx.restore();
  }
  function progressValue(s) {
    const v={lines:s.lines,score:s.score,combo:s.maxCombo||0,crystals:s.crystalsCollected||0,ice:s.iceBroken||0,locked:s.locksOpened||0,bloom:s.bloomsGrown||0};
    return v[level.objective.type]||0;
  }
  function draw() {
    if(!engine)return;const s=engine.getState(),canvas=$('game-canvas'),ctx=canvas.getContext('2d'),sz=canvas.width/10;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const bg=ctx.createLinearGradient(0,0,0,canvas.height);bg.addColorStop(0,'#192441');bg.addColorStop(1,'#0c1429');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='rgba(175,200,238,.08)';ctx.lineWidth=1;
    for(let i=1;i<10;i++){ctx.beginPath();ctx.moveTo(i*sz,0);ctx.lineTo(i*sz,canvas.height);ctx.stroke();}
    for(let i=1;i<20;i++){ctx.beginPath();ctx.moveTo(0,i*sz);ctx.lineTo(canvas.width,i*sz);ctx.stroke();}
    s.board.forEach((row,y)=>row.forEach((cell,x)=>{
      if(!cell)return;const type=typeof cell==='string'?cell:cell.type||'J';drawCell(ctx,x,y,sz,type);
      if(typeof cell==='object'&&cell.ice){ctx.save();ctx.fillStyle='rgba(210,247,255,.38)';ctx.fillRect(x*sz+2,y*sz+2,sz-4,sz-4);ctx.strokeStyle='#ccffff';ctx.lineWidth=2;ctx.strokeRect(x*sz+4,y*sz+4,sz-8,sz-8);ctx.fillStyle='#fff';ctx.font=`bold ${sz*.4}px sans-serif`;ctx.fillText('❄',x*sz+sz*.26,y*sz+sz*.7);ctx.restore();}
      if(typeof cell==='object'&&cell.locked){ctx.save();ctx.fillStyle='rgba(38,25,70,.55)';ctx.fillRect(x*sz+2,y*sz+2,sz-4,sz-4);ctx.font=`${sz*.55}px sans-serif`;ctx.fillText('🔒',x*sz+sz*.15,y*sz+sz*.7);ctx.restore();}
      if(typeof cell==='object'&&cell.crystal){const cx=(x+.5)*sz,cy=(y+.5)*sz;ctx.save();ctx.shadowColor='#72ffe5';ctx.shadowBlur=14;ctx.fillStyle='#76ebd6';ctx.beginPath();ctx.moveTo(cx,cy-sz*.35);ctx.lineTo(cx+sz*.25,cy);ctx.lineTo(cx,cy+sz*.35);ctx.lineTo(cx-sz*.25,cy);ctx.closePath();ctx.fill();ctx.restore();}
      if(typeof cell==='object'&&(cell.seed||cell.bloom)){ctx.save();ctx.textAlign='center';ctx.font=`bold ${sz*.53}px sans-serif`;ctx.shadowColor=cell.bloom?'#a3ffd9':'#81baa2';ctx.shadowBlur=cell.bloom?15:3;ctx.fillStyle=cell.bloom?'#d9ffca':'#b6e1af';ctx.fillText(cell.bloom?'✿':'✧',(x+.5)*sz,(y+.69)*sz);ctx.restore();}
    }));
    if(s.active){const delta=s.ghostY-s.active.y;s.activeCells.forEach(([x,y])=>drawCell(ctx,x,y+delta,sz,s.active.type,true));s.activeCells.forEach(([x,y])=>drawCell(ctx,x,y,sz,s.active.type));}
    drawPreview('next-canvas',s.next[0]);drawPreview('hold-canvas',s.hold);
    $('hud-score').textContent=s.score.toLocaleString('tr-TR');$('hud-lines').textContent=s.lines;$('hud-level').textContent=s.level;
    $('hud-progress').textContent=`${Math.min(progressValue(s),level.objective.target)} / ${level.objective.target}`;
    if(previousStatus==='playing'&&(s.status==='won'||s.status==='lost')) {
      clearActive();
      if(s.status==='won') {
        const result=store.completeLevel(level.id,{score:s.score,lines:s.lines,combo:s.maxCombo,crystals:s.crystalsCollected,ice:s.iceBroken,locked:s.locksOpened,blooms:s.bloomsGrown});
        const bloomVictory=level.objective.type==='bloom';
        showModal(result.ok?(bloomVictory?'Işık Zinciri tamamlandı! ✿':'Bölüm tamamlandı! ✦'):'Hedef doğrulanamadı',result.ok?`${bloomVictory?s.bloomsGrown+' filiz ışıldadı · ':''}${'★'.repeat(result.stars)} · ${s.score} puan · ${result.reward.coins} altın`:'Bölüm hedefi kaydedilemedi.',[['Sonraki bölüm','next'],['Bölüm haritası','map','secondary-button']],result.ok&&bloomVictory?'bloom':'default');
      }else showModal('Yeniden dene','Her denemede biraz daha ustalaşıyorsun.',[['Tekrar oyna','restart'],['Harita','map','secondary-button']]);
      home();
    }
    previousStatus=s.status;
  }
  function act(action,target={dataset:{}}) {
    switch(action){
      case 'start':if(resumeSaved())return;return start(store.getUnlockedLevel());case 'level':return start(Number(target.dataset.id));
      case 'home':engine?.pause();persistActive();hideModal();return screen('home');case 'map':engine?.pause();persistActive();hideModal();return screen('map');
      case 'kingdom':return screen('kingdom');case 'quests':return screen('quests');case 'settings':return screen('settings');
      case 'restart':return start(level.id);case 'next':return start(Math.min(100,level.id+1,store.getUnlockedLevel()));
      case 'begin':hideModal();return draw();
      case 'pause':if(engine?.getState().status==='playing'){engine.pause();persistActive();showModal('Mola zamanı','Hazırsan devam et.',[['Devam et','resume'],['Harita','map','secondary-button']]);}return;
      case 'resume':hideModal();engine?.start();persistActive();return draw();
      case 'left':engine?.move(-1);break;case 'right':engine?.move(1);break;case 'rotate':engine?.rotate(1);break;
      case 'down':engine?.softDrop();break;case 'drop':engine?.hardDrop();break;case 'hold':engine?.hold();break;
      case 'preview-region':previewRegionId=target.dataset.region;kingdom();return;
      case 'build':previewRegionId=target.dataset.region;store.build(target.dataset.region);kingdom();return;
      case 'claim':store.claimDailyQuest(target.dataset.id);quests();home();return;
      case 'export':return exportSave();case 'import':return $('save-file-input')?.click();
      default:return;
    }draw();persistActive();
  }
  function exportSave(){const json=store.exportSave();if(window.AndroidGame?.exportBackup)return window.AndroidGame.exportBackup(json);const url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='kristal-kralligi-yedek.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  window.importGameBackup=json=>{try{store.importSave(json);home();showModal('Yedek yüklendi','İlerlemen geri getirildi.',[['Ana menü','home']]);}catch(e){showModal('Yedek açılamadı',e.message,[['Kapat','settings']]);}};
  $('save-file-input')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>1048576){showModal('Dosya çok büyük','En fazla 1 MB yedek yükleyebilirsin.',[['Kapat','settings']]);return;}window.importGameBackup(await f.text());e.target.value='';});
  document.addEventListener('click',e=>{const item=e.target.closest('[data-action]');if(item&&!item.disabled)act(item.dataset.action,item);});
  document.body?.classList?.toggle('reduce-motion',store.state.settings.reducedMotion);
  for(const [id,key,invert] of [['setting-sound','sound',false],['setting-motion','reducedMotion',true],['setting-haptics','vibration',false]]){const field=$(id);if(!field)continue;field.checked=invert?!store.state.settings[key]:store.state.settings[key];field.addEventListener('change',()=>{store.setSetting(key,invert?!field.checked:field.checked);document.body.classList.toggle('reduce-motion',store.state.settings.reducedMotion);});}
  $('setting-language')?.addEventListener('change',e=>store.setSetting('language',e.target.value));
  $('setting-dark')?.addEventListener('change',e=>document.body.classList.toggle('light-mode',!e.target.checked));
  $('game-canvas')?.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
  $('game-canvas')?.addEventListener('touchend',e=>{if(!touchStart||modalOpen)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)<20&&Math.abs(dy)<20)act('rotate');else if(Math.abs(dx)>Math.abs(dy)){for(let i=0;i<Math.min(4,Math.max(1,Math.floor(Math.abs(dx)/28)));i++)act(dx>0?'right':'left');}else act(dy>75?'drop':'down');},{passive:true});
  document.addEventListener('keydown',e=>{if(screenName!=='play'||modalOpen)return;const action={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotate',' ':'drop',c:'hold',Escape:'pause'}[e.key];if(action){e.preventDefault();act(action);}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&engine?.getState().status==='playing')act('pause');});
  window.gameBack=()=>{if(modalOpen){hideModal();if(engine?.getState().status==='paused')engine.start();}else if(screenName==='play')act('pause');else screen('home');};
  function frame(t){const dt=Math.min(200,t-(lastTick||t));lastTick=t;if(screenName==='play'&&!modalOpen&&engine?.getState().status==='playing'){engine.tick(dt);draw();if(Date.now()-lastSavedAt>750)persistActive();}requestAnimationFrame(frame);}home();requestAnimationFrame(frame);
  if(store.loadError)showModal('Kayıt uyarısı','Önceki kayıt okunamadı; veri silinmedi. '+store.loadError,[['Kapat','home']]);
})();
