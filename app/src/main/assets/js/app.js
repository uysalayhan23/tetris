(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const store = new ProgressionStore();
  const locale = CrystalI18n, t=(key,vars={})=>locale.t(key,store.state.settings.language,vars);
  const regionName = id => locale.regionName(id,store.state.settings.language);
  const levelName = stage => locale.levelName(stage,store.state.settings.language);
  const goalName = stage => locale.goal(stage,store.state.settings.language);
  const touch = CrystalControls.createTouchController();
  const wordTouch = CrystalControls.createTouchController();
  const audio=CrystalAudio.create({AudioContext:window.AudioContext||window.webkitAudioContext,
    setInterval:typeof window.setInterval==='function'?window.setInterval.bind(window):undefined,
    clearInterval:typeof window.clearInterval==='function'?window.clearInterval.bind(window):undefined});
  const syncVolumes=()=>audio.setVolumes?.(store.state.settings.musicVolume,store.state.settings.soundVolume);
  const playCue=kind=>{syncVolumes();return audio.play(kind,store.state.settings.sound);};
  const syncMusic=()=>{syncVolumes();return audio.music(!document.hidden&&store.state.settings.music,screenName==='words'?'words':screenName==='play'?'play':'home',screenName==='play'&&!trial?level?.id:undefined);};
  const colors = {I:'#6bd9dd',J:'#7fa9ef',L:'#f3b274',O:'#f3de88',S:'#87d5a2',T:'#ba99ed',Z:'#f28da4'};
  let engine, level, trial=null, previousStatus = '', screenName = 'home', modalOpen = false, lastTick = 0, previewRegionId=null;
  const ACTIVE_KEY = 'crystal-kingdom-active-v1';
  const WORD_KEY = 'crystal-word-rain-v1';
  const MASTERY_KEY = 'crystal-word-mastery-v1';
  const REVIEW_KEY = 'crystal-word-review-v1';
  const WORD_DISPLAY_KEY = 'crystal-word-display-v1';
  let wordDisplayMode='bilingual';
  try{if(store.storage?.getItem(WORD_DISPLAY_KEY)==='mono')wordDisplayMode='mono';}catch(_){/* Display preference is optional. */}
  let lastSavedAt = 0;
  // Rebase on a backwards wall-clock jump instead of waiting for the old time.
  const saveDue=last=>Date.now()<last||Date.now()-last>750;
  const newGeneration=()=>Date.now().toString(36)+'-'+Array.from({length:4},()=>Math.floor(Math.random()*0x100000000).toString(36)).join('-');
  const activeGeneration=()=>store.state.activeGeneration??null;
  let pendingVictory=null;
  const ACTIVE_DISCARDED='{"version":1,"discarded":true}';
  let pendingActiveRaw,lastActiveWriteAttempt=0,activeWriteFailed=false,pendingLost=false,pendingDiscardRaw;
  let wordGame=null,wordHintLevel=0,wordStage=1,wordLanguage='en',wordUnlocked={en:1,tr:1},wordSessions={en:null,tr:null},lastWordSaveAt=0;
  let wordMastery=CrystalWordMastery.create(),wordPractice=null,wordObservedScore=0,wordMapLast='',wordPronShown=false,lastWordBoardLabel='',wordPronRequest=0;
  let reviewMemoKey='',reviewMemoGame=null;
  let pendingWordImport=null,pendingCampaignImport=null;
  let backupReadEpoch=0,backupReading=null;
  // Both backup flows share one consent owner. Closing or replacing a modal
  // invalidates every older asynchronous read, even if File.text later rejects.
  function invalidateBackupIntent(){++backupReadEpoch;backupReading=null;pendingWordImport=null;pendingCampaignImport=null;}
  // Keep only the latest desired value per learning key. Retry even after a
  // terminal game stops ticking; never delete a review before mastery is saved.
  const pendingWordWrites=new Map();
  let lastWordWriteAttempt=0;
  let wordStorageLoaded=false,wordStorageReady=false,wordReviewRaw=null;
  // Do not read a partly rolled-back transaction as a new learning history.
  // Read every slot before accepting defaults; an I/O error is not an empty slot.
  function ensureWordStorage(){
    if(wordStorageReady)return true;
    try{
      CrystalWordLearningBackup.recover(store.storage);
      if(!wordStorageLoaded){
        const progress=store.storage.getItem(WORD_KEY),mastery=store.storage.getItem(MASTERY_KEY),review=store.storage.getItem(REVIEW_KEY);
        loadWordProgress(progress);
        try{if(mastery&&mastery.length<=CrystalWordLearningBackup.MAX_LENGTH)wordMastery=CrystalWordMastery.fromCheckpoint(JSON.parse(mastery));}catch(_){/* Invalid optional record retains the historical fallback. */}
        wordReviewRaw=review;wordStorageLoaded=true;
      }
      wordStorageReady=true;return true;
    }catch(_){return false;}
  }
  function requireWordStorage(){
    if(ensureWordStorage())return true;
    showModal(t('words.storageBlockedTitle'),t('words.storageBlockedBody'),[[t('words.backupCancel'),'word-backup-close']]);
    return false;
  }
  function flushWordWrites(force=false){
    if(!pendingWordWrites.size||(!force&&!saveDue(lastWordWriteAttempt)))return;
    lastWordWriteAttempt=Date.now();
    if(!ensureWordStorage())return;
    for(const key of [MASTERY_KEY,WORD_KEY,REVIEW_KEY]){
      if(!pendingWordWrites.has(key))continue;
      const value=pendingWordWrites.get(key);
      if(key===REVIEW_KEY&&value===null&&pendingWordWrites.has(MASTERY_KEY))continue;
      try{
        if(!store.storage)continue;
        if(value===null)store.storage.removeItem(key);
        else store.storage.setItem(key,value);
        if(key===REVIEW_KEY)wordReviewRaw=value;
        pendingWordWrites.delete(key);
      }catch(_){/* A transient storage failure must not discard the latest snapshot. */}
    }
  }
  function queueWordWrite(key,value){pendingWordWrites.set(key,value);flushWordWrites(true);}
  function readPendingWordValue(key){return pendingWordWrites.has(key)?pendingWordWrites.get(key):key===REVIEW_KEY?wordReviewRaw:store.storage?.getItem(key);}
  function loadWordProgress(raw){
    try{
      if(!raw||raw.length>20000)return;
      const saved=JSON.parse(raw);
      if(saved?.version!==1||!['en','tr'].includes(saved.language)||!saved.unlocked||!saved.sessions)return;
      if(!['en','tr'].every(lang=>Number.isInteger(saved.unlocked[lang])&&saved.unlocked[lang]>=1&&saved.unlocked[lang]<=CrystalWordRain.MAX_STAGE))return;
      for(const lang of ['en','tr'])if(saved.sessions[lang]){
        const parsed=CrystalWordRain.fromCheckpoint(saved.sessions[lang]);
        if(parsed.language!==lang||parsed.stage>saved.unlocked[lang])return;
      }
      wordLanguage=saved.language;wordUnlocked={en:saved.unlocked.en,tr:saved.unlocked.tr};
      wordSessions={en:saved.sessions.en||null,tr:saved.sessions.tr||null};
    }catch(_){/* Malformed optional learning records never block campaign startup. */}
  }
  function saveWordProgress(){
    if(!wordGame)return;
    if(wordPractice){
      const state=wordGame.getState();
      if(!['playing','paused'].includes(state.status)){clearWordReview();return;}
      queueWordWrite(REVIEW_KEY,JSON.stringify({version:1,language:wordPractice.language,word:wordPractice.word,
        stage:wordPractice.stage,checkpoint:wordGame.toCheckpoint()}));lastWordSaveAt=Date.now();
      return; // Never replace a regular three-word lesson checkpoint.
    }
    wordSessions[wordLanguage]=wordGame.toCheckpoint();
    queueWordWrite(WORD_KEY,JSON.stringify({version:1,language:wordLanguage,unlocked:wordUnlocked,sessions:wordSessions}));lastWordSaveAt=Date.now();
  }
  ensureWordStorage();
  function saveWordMastery(){
    queueWordWrite(MASTERY_KEY,JSON.stringify(wordMastery.toCheckpoint()));
  }
  function clearWordReview(){queueWordWrite(REVIEW_KEY,null);}
  function readWordReview(language,word,stage){
    try{
      const raw=readPendingWordValue(REVIEW_KEY);
      if(!raw||raw.length>12000)return null;
      const key=`${language}|${word}|${stage}|${raw}`;
      if(reviewMemoKey===key)return reviewMemoGame;
      reviewMemoKey=key;reviewMemoGame=null;
      const saved=JSON.parse(raw);
      if(saved?.version!==1||saved.language!==language||saved.word!==word||saved.stage!==stage)return null;
      const game=CrystalWordRain.fromCheckpoint(saved.checkpoint);
      const state=game.getState();
      if(state.practiceWord!==word||state.language!==language||state.stage!==stage||
        !['playing','paused'].includes(state.status))return null;
      if(state.status==='paused')game.resume();
      reviewMemoGame=game;return game;
    }catch(_){return null;}
  }
  function observeWordLearning(state){
    if(!state)return;
    if(state.score>wordObservedScore&&state.lastEvent?.type==='word'&&state.lastEvent.target){
      const now=Date.now();
      if(wordPractice){
        if(state.status==='won'&&!wordPractice.credited&&wordMastery.review(wordPractice.language,wordPractice.word,now)){
          wordPractice.credited=true;saveWordMastery();
        }
      }else if(wordMastery.study(state.language,state.lastEvent.word,now))saveWordMastery();
    }
    wordObservedScore=state.score;
  }
  // undefined = nothing queued; null = intentional deletion, not a missing write.
  function flushActive(force=false){
    if(pendingActiveRaw===undefined||(!force&&!saveDue(lastActiveWriteAttempt)))return;
    lastActiveWriteAttempt=Date.now();
    try{
      if(!store.storage)throw Error('Campaign storage unavailable');
      if(pendingActiveRaw===null){
        // Invalidate a lost session in the same slot before attempting deletion.
        // If writing the marker fails, a successful deletion is still sufficient.
        if(pendingLost){try{store.storage.setItem(ACTIVE_KEY,ACTIVE_DISCARDED);pendingLost=false;}catch(_){}}
        store.storage.removeItem(ACTIVE_KEY);
      }else store.storage.setItem(ACTIVE_KEY,pendingActiveRaw);
      pendingActiveRaw=undefined;pendingLost=false;activeWriteFailed=false;lastSavedAt=Date.now();
      if(screenName==='home')home();
    }catch(_){activeWriteFailed=true;/* Retain latest intent, throttle repeated failures. */}
  }
  function clearActive(lost=false){pendingActiveRaw=null;pendingLost=lost;flushActive(true);}
  function readActive(durable=false) {
    let raw;
    try{raw=!durable&&pendingActiveRaw!==undefined?pendingActiveRaw:store.storage?.getItem(ACTIVE_KEY);}catch(_){return {blocked:true};}
    let terminal=false;
    try {
      if(raw==null||raw===ACTIVE_DISCARDED)return null;
      // Even truncated/oversized text with a completion hint is not safe to discard.
      terminal=/completionId|["']status["']\s*:\s*["']won/i.test(raw);
      if(raw.length>30000||raw==='')return {blocked:true,corrupt:!terminal,raw};
      const saved=JSON.parse(raw),cp=saved?.checkpoint;
      terminal=terminal||cp?.status==='won'||saved?.completionId!==undefined;
      const invalid=()=>({blocked:true,corrupt:!terminal,raw});
      if(saved?.version!==1)return invalid();
      // Restore changes the campaign generation atomically with the campaign save.
      // Only recognized ordinary old checkpoints may become obsolete; never a reward.
      if(!terminal&&activeGeneration()!==null&&(saved.generation??null)!==activeGeneration()&&['playing','paused'].includes(cp?.status))return null;
      if((saved.generation??null)!==activeGeneration()||!store.isUnlocked(saved.levelId))return invalid();
      const stage=store.getLevel(saved.levelId);
      const type={lines:'targetLines',score:'targetScore',combo:'targetCombo',crystals:'targetCrystals',ice:'targetIce',locked:'targetUnlocks',bloom:'targetBlooms'}[stage.objective.type];
      if(!cp || Object.keys(cp.objectives||{}).length!==1 || cp.objectives[type]!==stage.objective.target)return invalid();
      if(terminal&&(cp.status!=='won'||typeof saved.completionId!=='string'||!/^[A-Za-z0-9-]{1,100}$/.test(saved.completionId)))return invalid();
      const restored=TetrisEngine.fromCheckpoint(cp,{allowWon:terminal,campaignDropMs:stage.campaignDropMs});
      return {stage,restored,terminal,record:saved};
    }catch(_){return {blocked:true,corrupt:!terminal,raw};}
  }
  function persistActive() {
    if(!engine||!level||trial)return; // A Moon Temple session never touches campaign checkpoints.
    const status=engine.getState().status;
    if(!['playing','paused'].includes(status))return;
    pendingLost=false;pendingActiveRaw=JSON.stringify({version:1,levelId:level.id,...(activeGeneration()!==null?{generation:activeGeneration()}:{}),checkpoint:engine.exportCheckpoint()});flushActive(!activeWriteFailed);
  }
  function campaignSaveWarning(kind='read'){
    pendingDiscardRaw=undefined;
    const actions=[[t('modal.resume'),'campaign-save-retry'],[t('modal.close'),'home','secondary-button']];
    if(kind==='corrupt'&&!pendingVictory&&pendingActiveRaw===undefined){
      const saved=readActive();
      if(saved?.corrupt){pendingDiscardRaw=saved.raw;actions.push([t('modal.discardActive'),'campaign-discard-confirm','secondary-button']);}
    }
    showModal(t('modal.saveWarning'),t(kind==='corrupt'?'modal.activeCorrupt':kind==='reward'?'modal.rewardPending':'modal.saveWarningHint')+(pendingDiscardRaw!==undefined?' '+t('modal.discardActiveHint'):''),actions);
  }
  function discardCorruptActive(){
    const expected=pendingDiscardRaw;pendingDiscardRaw=undefined;
    if(!modalOpen||expected===undefined||pendingVictory||pendingActiveRaw!==undefined||!requireCampaignStorage())return;
    // Confirm only the exact record the player saw. Never discard a new valid
    // checkpoint or a terminal reward that appeared while the dialog was open.
    const saved=readActive();
    if(!saved?.corrupt||saved.raw!==expected){campaignSaveWarning(saved?.corrupt?'corrupt':'read');return;}
    let discarded=false;
    try{store.storage.setItem(ACTIVE_KEY,ACTIVE_DISCARDED);discarded=true;}catch(_){}
    try{store.storage.removeItem(ACTIVE_KEY);discarded=true;}catch(_){}
    if(!discarded){campaignSaveWarning('corrupt');return;}
    engine=null;level=null;trial=null;hideModal();screen('home');
  }
  function campaignMutationWarning(kind){showModal(t('modal.saveWarning'),t('modal.'+kind+'WriteError'),[[t('modal.close'),'campaign-error-close']]);}
  function finishCampaignVictory(autoAdvance=false){
    const pending=pendingVictory;
    if(!pending)return;
    // Durable terminal checkpoint first, then reward and receipt in one save.
    // A crash between these writes or before cleanup is recoverable.
    try{
      if(!pending.durable){if(!store.storage)throw Error('Campaign storage unavailable');store.storage.setItem(ACTIVE_KEY,JSON.stringify(pending.record));pending.durable=true;}
    }catch(_){campaignSaveWarning('reward');return;}
    const s=pending.restored.getState();
    const result=store.completeLevel(pending.stage.id,{score:s.score,lines:s.lines,combo:s.maxCombo,crystals:s.crystalsCollected,ice:s.iceBroken,locked:s.locksOpened,blooms:s.bloomsGrown},pending.record.completionId);
    if(!result.ok){campaignSaveWarning('reward');return;}
    pendingVictory=null;
    const nextId=pending.stage.id+1;
    if(autoAdvance&&store.getLevel(nextId)&&store.isUnlocked(nextId)){
      // The reward and its receipt are already durable. Replace the terminal
      // checkpoint with the next playable checkpoint, without deleting it first.
      // If the next write fails, crash recovery can safely replay the receipt.
      launchCampaign(nextId,true);
      home();
      return;
    }
    clearActive();
    const bloomVictory=pending.stage.objective.type==='bloom';
    showModal(t(bloomVictory?'modal.bloomWin':'modal.win'),t('modal.winDetails',{prefix:bloomVictory?t('modal.bloomDetails',{n:s.bloomsGrown}):'',stars:'★'.repeat(result.stars),score:s.score,coins:result.reward.coins}),[...(store.getLevel(nextId)&&store.isUnlocked(nextId)?[[t('modal.next'),'next']]:[]),[t('modal.map'),'map','secondary-button']],bloomVictory?'bloom':'default');
    home();
  }
  function resumeSaved() {
    const saved=pendingVictory||readActive();if(!saved)return false;
    if(saved.blocked){campaignSaveWarning(saved.corrupt?'corrupt':'read');return true;}
    trial=null;level=saved.stage;engine=saved.restored;
    if(engine.getState().status==='paused')engine.start();
    const terminal=engine.getState().status==='won';
    previousStatus=terminal?'won':'playing';hideModal();
    $('play-level-title').textContent=levelName(level);$('hud-goal').textContent=goalName(level);
    if($('play-chapter'))$('play-chapter').textContent=regionName(level.regionId);
    $('game-canvas')?.setAttribute('aria-label',t('play.board'));
    if($('screen-play')){$('screen-play').dataset.region=level.regionId;$('screen-play').dataset.mode='campaign';$('screen-play').dataset.goal=level.objective.type;$('screen-play').dataset.level=String(level.id);$('screen-play').dataset.seals='0';$('screen-play').dataset.trial='';}
    screen('play');updateCoach();draw();
    if(terminal){pendingVictory=pendingVictory||{...saved,durable:true};finishCampaignVictory();}else persistActive();
    return true;
  }
  const html = x => String(x).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const button = (label, action, extra='') => `<button class="${extra||'primary-button'}" data-action="${action}">${html(label)}</button>`;
  function hasCampaignTutorial(level){return Boolean(level&&level.tutorial&&[9,15,25,35,55,76].includes(level.id));}
  function updateCoach(){
    const element=document.querySelector?.('.control-tip');
    if(element&&level)element.textContent=!trial&&hasCampaignTutorial(level)?locale.tutorial(level,store.state.settings.language):locale.coach(level,store.state.settings.language,trial?.id||false);
  }
  function ensureTrialLegend(){
    const legend=document.querySelector?.('.block-legend');
    if(legend&&!legend.querySelector?.('.prism-legend'))legend.insertAdjacentHTML?.('beforeend',`<span class="prism-legend"><i class="prism-cell">◇</i>${html(t('trial.prismSeal'))}</span>`);
    if(legend&&!legend.querySelector?.('.lantern-legend'))legend.insertAdjacentHTML?.('beforeend',`<span class="lantern-legend"><i class="lantern-cell">◈</i>${html(t('trial.lanternSeal'))}</span>`);
    if(legend&&!legend.querySelector?.('.mirror-legend'))legend.insertAdjacentHTML?.('beforeend',`<span class="mirror-legend"><i class="mirror-cell">╱</i>${html(t('trial.mirrorSeal'))}</span>`);
    if(legend&&!legend.querySelector?.('.well-legend'))legend.insertAdjacentHTML?.('beforeend',`<span class="well-legend"><i class="well-cell">◎</i>${html(t('trial.wellSeal'))}</span>`);
  }
  function setWordInterfaceLanguage(lang){
    if(store.state.settings.language===lang)return true;
    if(!requireCampaignStorage())return false;
    if(!store.setSetting('language',lang)){campaignMutationWarning('setting');return false;}
    refreshLanguage();return true;
  }
  function selectWordDisplayMode(mode){
    if(!wordGame||!['mono','bilingual'].includes(mode)||mode===wordDisplayMode)return;
    if(mode==='mono'&&!setWordInterfaceLanguage(wordLanguage))return;
    try{if(!store.storage)throw Error('No storage');store.storage.setItem(WORD_DISPLAY_KEY,mode);}catch(_){showModal(t('modal.saveWarning'),t('words.modeSaveFailed'),[[t('modal.close'),'word-backup-close']]);return;}
    wordDisplayMode=mode;resetWordAids();renderWords();
  }
  function enterWords(lang=null,stage=null,reset=false){
    if(!requireWordStorage())return;
    lang=lang??(wordDisplayMode==='mono'?store.state.settings.language:wordLanguage);
    if(!['en','tr'].includes(lang))return;
    const wanted=stage||wordSessions[lang]?.stage||1;
    if(!Number.isInteger(wanted)||wanted<1||wanted>wordUnlocked[lang])return;
    if(wordDisplayMode==='mono'&&!setWordInterfaceLanguage(lang))return;
    if(screenName==='play')persistActive();
    if(wordGame)saveWordProgress();
    wordPractice=null;wordMapLast='';resetWordAids();
    wordLanguage=lang;wordStage=wanted;
    const checkpoint=wordSessions[lang];
    const roundSeed=Date.now()>>>0;
    wordGame=!reset&&checkpoint?.stage===wanted?CrystalWordRain.fromCheckpoint(checkpoint):CrystalWordRain.create({language:lang,stage:wanted,roundSize:CrystalWordRain.ROUND_SIZE,seed:roundSeed,catalogVersion:CrystalWordRain.CATALOG_VERSION,orderSeed:roundSeed});
    if(wordGame.getState().status==='paused')wordGame.resume();
    const state=wordGame.getState();
    wordObservedScore=state.score;unlockWordStage(state);
    hideModal();screen('words');renderWords();saveWordProgress();
  }
  function startWordReview(){
    if(!wordMastery.enabled||wordPractice)return;
    const due=wordMastery.getDue(wordLanguage,Date.now()).find(item=>item.stage<=wordUnlocked[wordLanguage]);
    if(!due)return;
    saveWordProgress();
    wordPractice={language:wordLanguage,word:due.word,stage:due.stage,credited:false};
    wordGame=readWordReview(wordLanguage,due.word,due.stage)||CrystalWordRain.create({language:wordLanguage,stage:due.stage,practiceWord:due.word,seed:Date.now()>>>0});
    wordObservedScore=wordGame.getState().score;resetWordAids();renderWords();saveWordProgress();
  }
  function returnToWordLesson(){
    if(!wordPractice)return;
    saveWordProgress();
    const language=wordPractice.language;
    wordPractice=null;wordGame=null;
    enterWords(language);
  }
  function drawWordTile(ctx,x,y,size,value,ghost=false,axis=null){
    const px=x*size,py=y*size,bomb=value==='💣',prism=bomb&&axis==='cross';ctx.save();ctx.globalAlpha=ghost?.3:1;
    const grad=ctx.createLinearGradient(px,py,px+size,py+size);
    grad.addColorStop(0,'#f4fffb');grad.addColorStop(.16,prism?'#d1eacb':bomb?'#f2bfaa':'#b6f0e4');grad.addColorStop(.83,prism?'#7aadd2':bomb?'#bf708e':'#76aaca');grad.addColorStop(1,prism?'#555b93':bomb?'#70527a':'#4d6394');
    ctx.fillStyle=grad;ctx.fillRect(px+2,py+2,size-4,size-4);
    ctx.strokeStyle=prism?'#e1ffd2':bomb?'#ffe2b9':'#dbfff5';ctx.lineWidth=1.5;ctx.strokeRect(px+2,py+2,size-4,size-4);
    ctx.fillStyle='#fff';ctx.fillRect(px+size*.18,py+size*.15,size*.64,Math.max(2,size*.08));
    ctx.fillStyle=bomb?'#fff4d6':'#183954';ctx.font=`900 ${size*(bomb?.58:.62)}px system-ui,sans-serif`;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,px+size/2,py+size*.54);
    if(bomb){ctx.font=`900 ${size*.35}px system-ui,sans-serif`;ctx.fillStyle='#25425b';ctx.fillText(axis==='cross'?'✣':axis==='column'?'↕':'↔',px+size*.76,py+size*.78);}
    ctx.restore();
  }
  function renderWords(){
    if(!wordGame)return;
    const s=wordGame.getState(),canvas=$('word-canvas'),ctx=canvas?.getContext('2d');
    const bombName=axis=>t(axis==='cross'?'words.bombPrism':axis==='column'?'words.bombColumn':'words.bombRow');
    if(ctx){
      const cell=canvas.width/CrystalWordRain.WIDTH;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const bg=ctx.createLinearGradient(0,0,canvas.width,canvas.height);bg.addColorStop(0,'#4e2679');bg.addColorStop(1,'#261438');
      ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.strokeStyle='rgba(184,229,238,.13)';ctx.lineWidth=1;
      for(let x=1;x<CrystalWordRain.WIDTH;x++){ctx.beginPath();ctx.moveTo(x*cell,0);ctx.lineTo(x*cell,canvas.height);ctx.stroke();}
      for(let y=1;y<CrystalWordRain.HEIGHT;y++){ctx.beginPath();ctx.moveTo(0,y*cell);ctx.lineTo(canvas.width,y*cell);ctx.stroke();}
      if(s.bombPreview){
        const {axis,row,column}=s.bombPreview;
        ctx.save();
        // Soft, static 2.5D moonlight beams preview the exact hardDrop path.
        // Paint beneath the letters so every existing character stays legible.
        if(axis==='row'||axis==='cross'){
          ctx.fillStyle='rgba(255,222,170,.18)';ctx.fillRect(0,row*cell,canvas.width,cell);
        }
        if(axis==='column'||axis==='cross'){
          ctx.fillStyle='rgba(162,244,227,.16)';ctx.fillRect(column*cell,0,cell,canvas.height);
        }
        ctx.strokeStyle='#edffe1';ctx.lineWidth=2;
        ctx.strokeRect(column*cell+2,row*cell+2,cell-4,cell-4);
        ctx.restore();
      }
      if(s.wordPreview){
        ctx.save();
        // Trace only honest target letters at their imminent landing positions.
        // Static moonstone inlays sit behind real tiles, never replacing text.
        for(const [x,y] of s.wordPreview.cells){
          ctx.fillStyle='rgba(216,238,181,.16)';ctx.fillRect(x*cell,y*cell,cell,cell);
          ctx.strokeStyle='rgba(255,245,191,.65)';ctx.lineWidth=2;
          ctx.strokeRect(x*cell+2,y*cell+2,cell-4,cell-4);
        }
        ctx.restore();
      }
      if(s.bridgePreview){
        ctx.save();
        // Dual paths are earned with the same real landing letter. A warm
        // horizontal inlay and cool vertical inlay never cover legible tiles.
        if(s.bridgePreview.orientation==='cross'){
          for(const [orientation,cells] of Object.entries(s.bridgePreview.paths))for(const [x,y] of cells){
            ctx.fillStyle=orientation==='horizontal'?'rgba(245,219,182,.13)':'rgba(158,228,220,.13)';
            ctx.fillRect(x*cell,y*cell,cell,cell);
            ctx.strokeStyle=orientation==='horizontal'?'rgba(250,227,185,.72)':'rgba(181,246,235,.68)';
            ctx.lineWidth=1.5;ctx.strokeRect(x*cell+3,y*cell+3,cell-6,cell-6);
          }
        }else for(const [x,y] of s.bridgePreview.cells){
          ctx.fillStyle='rgba(158,228,220,.11)';ctx.fillRect(x*cell,y*cell,cell,cell);
          ctx.strokeStyle='rgba(181,246,235,.56)';ctx.lineWidth=1.5;
          ctx.strokeRect(x*cell+3,y*cell+3,cell-6,cell-6);
        }
        ctx.restore();
      }
      if(s.sequencePreview){
        ctx.save();
        // Warm horizontal / cool vertical moonstone: either second drop is
        // physically achievable. No flashing, guess-only cells or extra HUD.
        const routes=s.sequencePreview.choices?.length===2?s.sequencePreview.choices:[
          {column:s.sequencePreview.nextColumn,row:s.sequencePreview.nextRow,orientation:s.sequencePreview.orientation}
        ];
        for(const route of routes){
          const horizontal=route.orientation==='horizontal';
          ctx.fillStyle=horizontal?'rgba(250,228,176,.09)':'rgba(177,234,235,.09)';
          ctx.fillRect(route.column*cell,route.row*cell,cell,cell);
          ctx.strokeStyle=horizontal?'rgba(255,230,169,.72)':'rgba(181,248,239,.7)';ctx.lineWidth=1.5;
          ctx.strokeRect(route.column*cell+5,route.row*cell+5,cell-10,cell-10);
        }
        ctx.restore();
      }
      if(s.chainPreview){
        // Third real drop: a still outer moonstone diamond complements the
        // second-drop square. Text and coordinates, not color alone, explain
        // the ordered route for TalkBack and small-screen players.
        const paths=s.chainPreview.branches?.length===2?s.chainPreview.branches:[s.chainPreview];
        ctx.save();
        for(const route of paths){
          if(paths.length===2){
            ctx.strokeStyle=route.orientation==='horizontal'?'rgba(255,226,178,.52)':'rgba(173,245,232,.52)';
            ctx.lineWidth=1;ctx.strokeRect(route.nextColumn*cell+6,route.nextRow*cell+6,cell-12,cell-12);
          }
          const cx=(route.lastColumn+.5)*cell,cy=(route.lastRow+.5)*cell,half=cell*.35;
          ctx.beginPath();ctx.moveTo(cx,cy-half);ctx.lineTo(cx+half,cy);
          ctx.lineTo(cx,cy+half);ctx.lineTo(cx-half,cy);ctx.closePath();
          ctx.fillStyle='rgba(223,217,255,.11)';ctx.fill();
          ctx.strokeStyle=paths.length===2?(route.orientation==='horizontal'?'rgba(255,226,184,.82)':'rgba(177,249,238,.82)'):'rgba(225,215,255,.83)';
          ctx.lineWidth=1.5;ctx.stroke();
        }
        ctx.restore();
      }
      s.board.forEach((row,y)=>row.forEach((letter,x)=>{if(letter)drawWordTile(ctx,x,y,cell,letter);}));
      if(s.active){
        let ghostY=s.active.y;
        while(ghostY+1<CrystalWordRain.HEIGHT&&!s.board[ghostY+1][s.active.x])ghostY++;
        if(ghostY>s.active.y)drawWordTile(ctx,s.active.x,ghostY,cell,s.active.value,true,s.active.axis);
        drawWordTile(ctx,s.active.x,s.active.y,cell,s.active.value,false,s.active.axis);
      }
    }
    if($('word-title'))$('word-title').textContent=t('words.title');
    const mono=wordDisplayMode==='mono';
    const clue=entry=>entry?(mono?entry.word:entry.translation):'';
    if($('word-clue'))$('word-clue').textContent=clue(s.target)||'✦';
    if($('word-clue-label'))$('word-clue-label').textContent=t(mono?'words.spellClue':'words.clue');
    if($('word-mode-mono')){$('word-mode-mono').textContent=t('words.modeMono');$('word-mode-mono').setAttribute('aria-pressed',String(mono));}
    if($('word-mode-bilingual')){$('word-mode-bilingual').textContent=t('words.modeBilingual');$('word-mode-bilingual').setAttribute('aria-pressed',String(!mono));}
    if($('word-slots')){
      $('word-slots').textContent=s.target?CrystalWordRain.hintPattern(s.target.word,wordHintLevel):'✦';
      $('word-slots').dataset.hint=String(s.target?wordHintLevel:0);
    }
    if($('word-hint-button')){
      const hint=$('word-hint-button');
      hint.textContent=t('words.hint')+(wordHintLevel?` ${wordHintLevel}/3`:'');
      hint.setAttribute('aria-pressed',String(wordHintLevel>0));
      hint.setAttribute('aria-label',t(['words.hintOff','words.hintOne','words.hintTwo','words.hintThree'][wordHintLevel]));
    }
    if($('word-progress'))$('word-progress').textContent=t('words.progress',{n:s.wordsSolved,total:s.targets.length});
    const comboText=t('words.combo',{n:s.combo,best:s.bestCombo});
    if($('word-combo')&&$('word-combo').textContent!==comboText)$('word-combo').textContent=comboText;
    const reviewText=t('words.reviewDue',{n:s.reviewDue.length});
    if($('word-review')&&$('word-review').textContent!==reviewText)$('word-review').textContent=reviewText;
    if($('word-active'))$('word-active').textContent=s.active?.kind==='bomb'?`💣 ${s.active.axis==='cross'?'✣':s.active.axis==='column'?'↕':'↔'}`:s.active?.value||'✦';
    if($('word-next'))$('word-next').textContent=s.next||'✦';
    if($('word-score'))$('word-score').textContent=s.score.toLocaleString(store.state.settings.language==='en'?'en-US':'tr-TR');
    if($('word-bomb'))$('word-bomb').textContent=`${Math.min(s.missStreak,s.bombThreshold)} / ${s.bombThreshold}`;
    if($('word-rain-note'))$('word-rain-note').textContent=t('words.bombNote',{n:s.bombThreshold})+(s.targets.length===3?' · '+t('words.legacyRound'):'');
    if($('word-stagebar'))$('word-stagebar').dataset.stage=String(s.stage);
    if($('word-game-region'))$('word-game-region').dataset.tier=String(s.stage);
    if($('word-game-region'))$('word-game-region').dataset.practice=String(Boolean(wordPractice));
    if($('word-game-region'))$('word-game-region').dataset.prism=String(s.active?.axis==='cross');
    if($('word-game-region'))$('word-game-region').dataset.echo=String(s.prismEcho>0);
    if($('word-game-region'))$('word-game-region').dataset.weave=String(Boolean(s.lastEvent?.weaveBonus));
    if($('word-game-region'))$('word-game-region').dataset.relay=String(Boolean(s.weaveRelay));
    if($('word-game-region'))$('word-game-region').dataset.bridge=String(Boolean(s.weaveBridge));
    if($('word-game-region'))$('word-game-region').dataset.bloom=String(Boolean(s.wordPreview));
    if($('word-game-region'))$('word-game-region').dataset.wordPath=String(Boolean(s.bridgePreview));
    if($('word-game-region'))$('word-game-region').dataset.wordCross=String(s.bridgePreview?.orientation==='cross');
    if($('word-game-region'))$('word-game-region').dataset.sequence=String(Boolean(s.sequencePreview));
    if($('word-game-region'))$('word-game-region').dataset.sequenceChoices=String(s.sequencePreview?.choices?.length===2);
    if($('word-game-region'))$('word-game-region').dataset.chain=String(Boolean(s.chainPreview));
    if($('word-game-region'))$('word-game-region').dataset.chainChoices=String(s.chainPreview?.branches?.length===2);
    if($('word-game-region'))$('word-game-region').dataset.chainOpen=String(s.chainPreview?.branches?.length===2&&!s.chainPreview.complete);
    if($('word-game-region'))$('word-game-region').dataset.twin=String(s.wordPreview?.orientation==='cross');
    if($('word-prism-echo')){
      $('word-prism-echo').hidden=s.prismEcho<=0;
      if(s.prismEcho>0){const message=t('words.prismEcho',{n:s.prismEcho});if($('word-prism-echo').textContent!==message)$('word-prism-echo').textContent=message;}
    }
    const blast=s.bombPreview;
    const blastText=blast?t(blast.axis==='cross'?'words.bombPreviewCross':blast.axis==='column'?'words.bombPreviewColumn':'words.bombPreviewRow',
      {n:blast.axis==='column'?blast.column+1:blast.row+1,row:blast.row+1,column:blast.column+1,count:blast.letters}):'';
    if($('word-bomb-preview')){
      $('word-bomb-preview').hidden=!blast;
      if(blast&&$('word-bomb-preview').textContent!==blastText)$('word-bomb-preview').textContent=blastText;
    }
    const bloom=s.wordPreview;
    const bloomText=bloom?t(bloom.orientation==='cross'?'words.bloomCross':bloom.orientation==='vertical'?'words.bloomVertical':'words.bloomHorizontal'):'';
    if($('word-bloom-preview')){
      $('word-bloom-preview').hidden=!bloom;
      if(bloom&&$('word-bloom-preview').textContent!==bloomText)$('word-bloom-preview').textContent=bloomText;
    }
    const bridge=s.bridgePreview;
    const bridgeText=bridge?t(bridge.axisFilled? 'words.bridgeAsymmetric':bridge.orientation==='cross'?'words.bridgeCross':bridge.orientation==='vertical'?'words.bridgeVertical':'words.bridgeHorizontal',
      {n:bridge.filled,total:bridge.total,h:bridge.axisFilled?.horizontal,v:bridge.axisFilled?.vertical}):'';
    const sequence=s.sequencePreview;
    const chain=s.chainPreview;
    const choices=sequence?.choices;
    const sequenceText=chain?.branches?.length===2?t(chain.complete?'words.chainChoices':'words.chainChoicesExtend',{
      firstNext:chain.branches[0].nextColumn+1,firstLast:chain.branches[0].lastColumn+1,
      secondNext:chain.branches[1].nextColumn+1,secondLast:chain.branches[1].lastColumn+1,
      firstAxis:t(chain.branches[0].orientation==='vertical'?'words.axisVertical':'words.axisHorizontal'),
      secondAxis:t(chain.branches[1].orientation==='vertical'?'words.axisVertical':'words.axisHorizontal'),
      n:chain.filled,total:chain.total
    }):chain?t(chain.complete?'words.chainComplete':'words.chainExtend',{
      second:chain.nextColumn+1,third:chain.lastColumn+1,n:chain.filled,total:chain.total
    }):choices?.length===2?t('words.sequenceChoices',{
      first:choices[0].column+1,second:choices[1].column+1,n:sequence.filled,total:sequence.total,
      firstAxis:t(choices[0].orientation==='vertical'?'words.axisVertical':'words.axisHorizontal'),
      secondAxis:t(choices[1].orientation==='vertical'?'words.axisVertical':'words.axisHorizontal')
    }):sequence?t(sequence.complete?'words.sequenceComplete':'words.sequenceExtend',
      {column:sequence.nextColumn+1,n:sequence.filled,total:sequence.total}):'';
    const pathText=chain?.branches?.length===2?sequenceText:sequenceText?`${bridgeText} · ${sequenceText}`:bridgeText;
    if($('word-path-preview')){
      $('word-path-preview').hidden=!bridge;
      if(bridge&&$('word-path-preview').textContent!==pathText)$('word-path-preview').textContent=pathText;
    }
    if($('word-weave-relay')){
      $('word-weave-relay').hidden=!(s.weaveRelay||s.weaveBridge);
      if(s.weaveRelay||s.weaveBridge){const message=t(s.weaveBridge?'words.weaveBridge':'words.weaveRelay');if($('word-weave-relay').textContent!==message)$('word-weave-relay').textContent=message;}
    }
    const bombSwitch=$('word-bomb-switch');
    if(bombSwitch){bombSwitch.hidden=s.active?.kind!=='bomb';bombSwitch.textContent=t('words.bombSwitch');bombSwitch.setAttribute('aria-label',`${t('words.bombSwitch')} · ${bombName(s.active?.axis)}${blast?' · '+blastText:''}`);}
    if($('word-board-status'))$('word-board-status').textContent=t('words.boardStatus',{language:t('words.'+(s.language==='en'?'english':'turkish')),stage:t('words.stage'),n:s.stage});
    const accessiblePiece=s.active?`${t('words.falling')} ${s.active.value}, ${t('words.column',{n:s.active.x+1})} ${s.active.kind==='bomb'?bombName(s.active.axis):''}`:t(s.status==='lost'?'words.lost':'words.finished');
    const boardLabel=`${t('words.board')} · ${t('words.'+(s.language==='en'?'english':'turkish'))} · ${clue(s.target)||t('words.finished')} · ${accessiblePiece}${blast?' · '+blastText:''}${bloom?' · '+bloomText:''}${bridge?' · '+pathText:''} · ${comboText} · ${reviewText}`;
    if(boardLabel!==lastWordBoardLabel){$('word-canvas')?.setAttribute('aria-label',boardLabel);lastWordBoardLabel=boardLabel;}
    let feedback=t('words.intro');
    if(s.lastEvent?.forkBonus)feedback=t('words.foundFork',{word:s.lastEvent.word,meaning:s.lastEvent.translation,fork:s.lastEvent.forkBonus,points:s.lastEvent.points});
    else if(s.lastEvent?.bridgeBonus)feedback=t('words.foundBridge',{word:s.lastEvent.word,meaning:s.lastEvent.translation,bridge:s.lastEvent.bridgeBonus});
    else if(s.lastEvent?.relayBonus)feedback=t('words.foundRelay',{word:s.lastEvent.word,meaning:s.lastEvent.translation,relay:s.lastEvent.relayBonus});
    else if(s.lastEvent?.weaveBonus)feedback=t('words.foundWeave',{word:s.lastEvent.word,meaning:s.lastEvent.translation,echo:s.lastEvent.echoBonus,weave:s.lastEvent.weaveBonus});
    else if(s.status==='won')feedback=t('words.finished');
    else if(s.status==='lost')feedback=t('words.lost');
    else if(s.active?.kind==='bomb')feedback=`${bombName(s.active.axis)} · ${t('words.bombSwitch')}`;
    else if(s.reviewing)feedback=t('words.reviewing');
    else if(s.lastEvent?.type==='word')feedback=t(s.lastEvent.echoBonus?'words.foundEcho':s.lastEvent.comboBonus?'words.foundCombo':'words.found',{word:s.lastEvent.word,meaning:s.lastEvent.translation,combo:s.combo,bonus:s.lastEvent.comboBonus,echo:s.lastEvent.echoBonus});
    else if(s.lastEvent?.type==='bomb')feedback=s.lastEvent.axis==='cross'?t('words.bombPrismUsed',{row:s.lastEvent.row+1,column:s.lastEvent.column+1}):s.lastEvent.axis==='column'?t('words.bombColumnUsed',{n:s.lastEvent.column+1}):t('words.bombUsed',{n:s.lastEvent.row+1});
    if(mono&&s.lastEvent?.type==='word'&&s.lastEvent.translation)feedback=feedback.replace(`${s.lastEvent.word} = ${s.lastEvent.translation}`,s.lastEvent.word);
    if($('word-feedback')&&$('word-feedback').textContent!==feedback)$('word-feedback').textContent=feedback;
    if($('word-feedback'))$('word-feedback').dataset.prism=String(s.lastEvent?.type==='bomb'&&s.lastEvent.axis==='cross');
    if($('word-feedback'))$('word-feedback').dataset.weave=String(Boolean(s.lastEvent?.weaveBonus));
    if($('word-feedback'))$('word-feedback').dataset.fork=String(Boolean(s.lastEvent?.forkBonus));
    if($('word-next-stage'))$('word-next-stage').hidden=Boolean(wordPractice)||s.status!=='won'||s.stage>=CrystalWordRain.MAX_STAGE;
    if($('word-review-return')){$('word-review-return').hidden=!wordPractice;$('word-review-return').textContent=t('words.reviewReturn');}
    if($('word-pronounce')){$('word-pronounce').textContent=t('words.pronounce');$('word-pronounce').disabled=!s.target;}
    if($('word-pronunciation'))$('word-pronunciation').hidden=!wordPronShown;
    const lessonRecap=$('word-lesson-recap');
    if(lessonRecap){
      lessonRecap.hidden=s.status!=='won';
      lessonRecap.setAttribute('aria-label',t('words.recapTitle'));
      if(!lessonRecap.hidden&&$('word-lesson-recap-items')){
        const entries=s.targets.map(target=>`<article class="word-recap-item" role="listitem"><strong>${html(target.word)}</strong>${mono?'':`<span>${html(target.translation)}</span>`}<small>${html(CrystalWordPronunciation.guide(s.language,target.word)||'')}</small></article>`).join('');
        if($('word-lesson-recap-items').innerHTML!==entries)$('word-lesson-recap-items').innerHTML=entries;
      }
    }
    if($('word-recap-title'))$('word-recap-title').textContent=t('words.recapTitle');
    if($('word-mastery-toggle')){
      $('word-mastery-toggle').setAttribute('aria-pressed',String(wordMastery.enabled));
      $('word-mastery-toggle').textContent=t(wordMastery.enabled?'words.masteryToggleOn':'words.masteryToggleOff');
    }
    const mastery=wordMastery.getSummary(s.language,Date.now());
    if($('word-mastery-panel'))$('word-mastery-panel').dataset.growth=String(mastery.mastered>=3?4:mastery.learned>=6?3:mastery.learned>=3?2:mastery.learned>=1?1:0);
    const masteryText=t('words.masteryStatus',mastery)+(wordMastery.enabled?'':` · ${t('words.masteryDisabled')}`);
    if($('word-mastery-summary')&&$('word-mastery-summary').textContent!==masteryText)$('word-mastery-summary').textContent=masteryText;
    const nextReview=wordMastery.getNextReview(s.language,Date.now());
    const nextText=!wordMastery.enabled&&mastery.learned>0?t('words.nextReviewOff'):
      !nextReview?t('words.nextReviewEmpty'):
      nextReview.remainingHours===0?t('words.nextReviewNow',{word:nextReview.word}):
      nextReview.remainingHours>=24?t('words.nextReviewDays',{word:nextReview.word,n:Math.ceil(nextReview.remainingHours/24)}):
      t('words.nextReviewHours',{word:nextReview.word,n:nextReview.remainingHours});
    if($('word-next-review')&&$('word-next-review').textContent!==nextText)$('word-next-review').textContent=nextText;
    const garden=wordMastery.getGarden(s.language,Date.now());
    const questMarkup=garden.quests.map(q=>`<div class="word-daily-quest" role="listitem" data-quest="${q.id}" data-complete="${q.complete}"><span>${html(t(q.id==='learn'?'words.questLearn':'words.questReview'))}</span><strong>${q.progress}/${q.goal} ${q.complete?'✦':'◇'}</strong></div>`).join('');
    if($('word-daily-quests')&&$('word-daily-quests').innerHTML!==questMarkup)$('word-daily-quests').innerHTML=questMarkup;
    const badgeMarkup=garden.badges.map(b=>`<span class="word-garden-badge" role="listitem" data-badge="${b.id}" data-unlocked="${b.unlocked}">${b.unlocked?'◆':'◇'} ${html(t('words.badge'+({first:'First',three:'Three',firstReview:'FirstReview',masterStage:'MasterStage'}[b.id])))}</span>`).join('');
    if($('word-garden-badges')&&$('word-garden-badges').innerHTML!==badgeMarkup)$('word-garden-badges').innerHTML=badgeMarkup;
    for(const [id,key] of [['word-daily-title','words.dailyQuests'],['word-badges-title','words.badgeCabinet'],['word-garden-note','words.gardenNoRewards'],['word-guide-title','words.guideTitle'],['word-guide-body','words.guideBody']]){
      if($(id)&&$(id).textContent!==t(key))$(id).textContent=t(key);
    }
    for(const [id,key] of [['word-backup-title','words.backupTitle'],['word-backup-note','words.backupNote'],['word-backup-export','words.backupExport'],['word-backup-import','words.backupImport']]){
      if($(id)&&$(id).textContent!==t(key))$(id).textContent=t(key);
    }
    if($('word-mastery-map')){
      $('word-mastery-map').dataset.tier=String(s.stage);
      const markup=mastery.stages.map(stage=>{
        const unlocked=stage.stage<=wordUnlocked[s.language];
        return `<article class="word-mastery-stage" role="listitem" data-master-stage="${stage.stage}" data-stage="${stage.stage}" data-locked="${!unlocked}"><strong>✧ ${html(t('words.masteryStage',{n:stage.stage}))}</strong><small>${unlocked?`${stage.learned}/${stage.entries.length} · ◆ ${stage.mastered}`:'🔒'}</small>${stage.entries.slice(0,3).map(entry=>unlocked?`<span data-level="${entry.level}" data-due="${entry.isDue}" aria-label="${html(t('words.masteryEntry',{word:entry.word,level:entry.level}))}">${html(entry.word)} · ${entry.level?('◆'.repeat(Math.min(3,entry.level))):'○'}</span>`:`<span data-level="0" aria-label="${html(t('words.masteryLocked'))}">✧ ✧ ✧</span>`).join('')}</article>`;
      }).join('');
      if(markup!==wordMapLast){$('word-mastery-map').innerHTML=markup;wordMapLast=markup;}
    }
    const due=wordMastery.getDue(s.language,Date.now()).filter(item=>item.stage<=wordUnlocked[s.language]);
    if($('word-review-start')){
      $('word-review-start').hidden=!wordMastery.enabled||Boolean(wordPractice)||!due.length;
      if(due.length)$('word-review-start').textContent=t(readWordReview(s.language,due[0].word,due[0].stage)?'words.reviewResume':'words.reviewStart',{word:due[0].word});
    }
    for(const item of document.querySelectorAll?.('[data-action="word-stage"]')||[]){
      item.disabled=Number(item.dataset.id)>wordUnlocked[s.language];
      item.setAttribute('aria-current',Number(item.dataset.id)===s.stage?'step':'false');
    }
    for(const item of document.querySelectorAll?.('[data-action="word-lang"]')||[])item.setAttribute('aria-pressed',String(item.dataset.id===s.language));
  }
  function resetWordAids(){
    wordHintLevel=0;wordPronShown=false;wordPronRequest++;
    if($('word-pronunciation'))$('word-pronunciation').textContent='';
  }
  function unlockWordStage(state){
    if(!wordPractice&&state.status==='won')wordUnlocked[wordLanguage]=Math.max(wordUnlocked[wordLanguage],Math.min(CrystalWordRain.MAX_STAGE,wordStage+1));
  }
  // Both button actions and gravity must reconcile the same lesson state.
  // Persist target/terminal transitions before the periodic save throttle:
  // a finished engine no longer receives ticks, even if the last save was recent.
  function finishWordStep(before,immediate=false){
    const after=wordGame.getState();
    const targetChanged=after.target?.word!==before.target?.word||after.wordsSolved!==before.wordsSolved||
      (before.reviewing&&after.reviewDue.length<before.reviewDue.length);
    if(targetChanged)resetWordAids();
    observeWordLearning(after);
    unlockWordStage(after);
    renderWords();
    if(immediate||targetChanged||after.status!==before.status||saveDue(lastWordSaveAt))saveWordProgress();
  }
  function wordAction(action){
    if(!wordGame)return;
    const before=wordGame.getState();
    if(action==='word-hint'&&before.target)wordHintLevel=(wordHintLevel+1)%4;
    if(action==='word-left'&&wordGame.move(-1))playCue('move');
    if(action==='word-right'&&wordGame.move(1))playCue('move');
    if(action==='word-down')wordGame.softDrop();
    if(action==='word-drop'){
      const result=wordGame.hardDrop();
      playCue(result?.type==='word'?'word':result?.type==='bomb'?'blast':'drop');
    }
    if(action==='word-bomb-switch')wordGame.switchBomb();
    finishWordStep(before,true);
  }
  function pronounceWord(){
    const s=wordGame?.getState(),word=s?.target?.word;
    if(!word)return;
    const guide=CrystalWordPronunciation.guide(s.language,word)||t('words.pronNoGuide');
    const request=++wordPronRequest;
    const voiceStatus=CrystalWordPronunciation.voiceStatus(s.language,window.AndroidGame);
    const nativeSpoken=CrystalWordPronunciation.speakNative(s.language,word,window.AndroidGame);
    const spoken=nativeSpoken||CrystalWordPronunciation.speakLocal(s.language,word,window.speechSynthesis,window.SpeechSynthesisUtterance);
    const message=nativeSpoken?'words.pronQueued':spoken?'words.pronLocal':voiceStatus==='loading'?'words.pronLoading':voiceStatus==='unavailable'?'words.pronUnavailable':'words.pronHint';
    if($('word-pronunciation'))$('word-pronunciation').textContent=t(message,{guide});
    wordPronShown=true;renderWords();
    if(nativeSpoken&&typeof window.setTimeout==='function'){
      const update=(attempt=0)=>{
        if(request!==wordPronRequest||screenName!=='words'||!wordPronShown||wordGame?.getState().target?.word!==word)return;
        const status=CrystalWordPronunciation.playbackStatus(window.AndroidGame);
        const key=status==='done'?'words.pronPlayed':status==='failed'||status==='unsupported'?'words.pronFailed':
          status==='speaking'?'words.pronLocal':attempt>=12?'words.pronPending':'words.pronQueued';
        const hint=t(key,{guide}),panel=$('word-pronunciation');
        if(panel&&panel.textContent!==hint)panel.textContent=hint;
        if((status==='pending'||status==='speaking')&&attempt<12)window.setTimeout(()=>update(attempt+1),250);
      };
      window.setTimeout(()=>update(),200);
    }
  }
  function screen(name) {
    if(screenName==='hunt')window.CrystalWordSearchUI?.cancel();
    touch.cancel();
    wordTouch.cancel();
    screenName = name;
    syncMusic();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-'+name));
    if (name === 'home') home();
    if (name === 'map') map();
    if (name === 'kingdom') kingdom();
    if (name === 'quests') quests();
    scrollTo(0,0);
  }
  function home() {
    window.BulmacaClassicUI?.label(store.state.settings.language);
    window.BulmacaR10UI?.label(store.state.settings.language);
    window.CrystalWordSearchUI?.label(store.state.settings.language);
    window.CrystalCrosswordUI?.label(store.state.settings.language);
    window.CrystalClueCrosswordUI?.label(store.state.settings.language);
    if ($('wallet-coins')) $('wallet-coins').textContent=store.state.coins;
    if ($('home-tetris-title')) $('home-tetris-title').textContent=t('home.modeTetris');
    if ($('home-words-title')) $('home-words-title').textContent=t('home.modeWords');
    if ($('home-words-progress')) $('home-words-progress').textContent=t('home.wordsProgress',{en:wordUnlocked.en,tr:wordUnlocked.tr});
    if (document.querySelector?.('.mode-choice-grid'))document.querySelector('.mode-choice-grid').setAttribute?.('aria-label',t('home.modeChoose'));
    if (document.querySelector?.('.mode-choice-words'))document.querySelector('.mode-choice-words').setAttribute?.('aria-label',t('home.modeWords'));
    if (document.querySelector?.('.mode-choice-tetris'))document.querySelector('.mode-choice-tetris').setAttribute?.('aria-label',t('home.modeTetris'));
    if ($('continue-label')){const saved=pendingVictory||readActive();$('continue-label').textContent=pendingActiveRaw!==undefined?t('modal.activePending'):saved?.blocked?t('modal.saveWarning'):saved?t('home.resume'):t('home.waiting',{n:store.getUnlockedLevel()});}
  }
  function map() {
    const current=store.getUnlockedLevel(),region=store.regions.find(r=>r.start<=current&&current<=r.end)||store.regions[4];
    const regionComplete=store.levels.filter(l=>l.regionId===region.id&&store.state.completed[l.id]).length;
    if($('screen-map'))$('screen-map').dataset.region=region.id;
    if($('map-region-icon'))$('map-region-icon').textContent=region.icon;
    if($('map-region-number'))$('map-region-number').textContent=t('map.region',{n:String(store.regions.indexOf(region)+1).padStart(2,'0')});
    if($('map-region-name'))$('map-region-name').textContent=regionName(region.id);
    $('level-grid').innerHTML = store.levels.map(l => {
      const done = store.state.completed[l.id], locked = !store.isUnlocked(l.id);
      return `<button class="level-node ${done?'completed':locked?'locked':'current'}" data-action="level" data-id="${l.id}" ${locked?'disabled':''}><strong>${l.id}</strong><small>${done?'★'.repeat(done.stars):locked?'🔒':'✦'}</small></button>`;
    }).join('');
    if ($('map-progress')) $('map-progress').textContent=t('map.progress',{done:regionComplete,total:Object.keys(store.state.completed).length});
  }
  function kingdom() {
    const stats=store.getRegionInfo();
    const scene=$('kingdom-scene'),region=stats.find(r=>r.id===previewRegionId&&r.unlocked)||stats.filter(r=>r.unlocked).at(-1)||stats[0];
    if(scene){
      scene.dataset.stage=String(region.stage);
      scene.dataset.region=region.id;
      scene.setAttribute('aria-label',`${regionName(region.id)}, ${t('kingdom.upgrades')} ${region.stage}/5`);
      if($('kingdom-scene-name'))$('kingdom-scene-name').textContent=regionName(region.id);
      if($('kingdom-scene-status'))$('kingdom-scene-status').textContent=t('kingdom.status'+region.stage);
    }
    for (const [id,val] of [['kingdom-stars',store.state.stars],['kingdom-coins',store.state.coins],['kingdom-upgrades',stats.reduce((n,r)=>n+r.stage,0)]]) if($(id))$(id).textContent=val;
    $('kingdom-grid').innerHTML=stats.map(r=>{
      const cost=(r.stage+1)*50, locked=!r.unlocked, finished=r.stage===5;
      const name=regionName(r.id);
      return `<article class="upgrade-card"><button class="upgrade-icon preview-region" data-action="preview-region" data-region="${r.id}" aria-label="${html(t('kingdom.inspect',{name}))}" ${locked?'disabled':''}>${r.icon}</button><div class="content"><strong>${html(name)}</strong><small>${locked?t('kingdom.unlock',{n:r.start}):t('kingdom.progress',{stage:r.stage,done:r.completed})}</small></div><button data-action="build" data-region="${r.id}" ${locked||finished||store.state.coins<cost?'disabled':''}>${finished?t('kingdom.done'):'✧ '+cost}</button></article>`;
    }).join('');
    home();
  }
  function quests() {
    const daily=store.getDailyQuests(),today=CrystalMoonTrials.forDay(store.state.daily.day||new Date().toISOString().slice(0,10));
    $('quest-list').innerHTML=daily.map(q=>`<article class="quest-item"><div><strong>${html(t('quests.'+q.id))}</strong><small>${Math.min(q.current,q.target)} / ${q.target} · ${t('quests.gold',{n:q.reward})}</small></div><button data-action="claim" data-id="${q.id}" ${q.claimed||q.current<q.target?'disabled':''}>${q.claimed?t('quests.claimed'):t('quests.claim')}</button></article>`).join('')+
      `<article class="moon-trial-card"><div class="trial-orb" aria-hidden="true">☽<span>✧</span></div><div class="trial-copy"><small>${html(t('trial.name'))}</small><strong>${html(t(today.titleKey))}</strong><p>${html(t('trial.hint'))}</p><small>${html(t('trial.noRewards'))}</small></div><button class="primary-button" data-action="trial" aria-label="${html(t('trial.play'))}">${html(t('trial.play'))}</button></article>`+
      `<section class="moon-archive" role="group" aria-label="${html(t('trial.archive'))}"><h3>${html(t('trial.archive'))}</h3><p>${html(t('trial.archiveHint'))}</p><div class="moon-archive-grid">${CrystalMoonTrials.IDS.map(id=>{const puzzle=CrystalMoonTrials.make(id);return `<button data-action="trial" data-id="${id}" aria-label="${html(t('trial.play')+': '+t(puzzle.titleKey))}">${html(t(puzzle.titleKey))}</button>`;}).join('')}</div></section>`;
  }
  function start(id) {
    const saved=pendingVictory||readActive();
    if(saved?.blocked){campaignSaveWarning(saved.corrupt?'corrupt':'read');return;}
    if(pendingVictory||saved?.terminal){resumeSaved();return;}
    if(!store.isUnlocked(id))return;
    return launchCampaign(id);
  }
  function launchCampaign(id,automatic=false) {
    trial=null;
    level=store.getLevel(id);
    engine=new TetrisEngine({seed:Date.now(),level:level.gravityLevel,...CrystalCampaign.createLevelSetup(level)});
    engine.start(); previousStatus='playing'; lastTick=0; hideModal();
    $('play-level-title').textContent=levelName(level);
    $('hud-goal').textContent=goalName(level);
    if ($('play-chapter')) $('play-chapter').textContent=regionName(level.regionId);
    $('game-canvas')?.setAttribute('aria-label',t('play.board'));
    if($('screen-play')){$('screen-play').dataset.region=level.regionId;$('screen-play').dataset.mode='campaign';$('screen-play').dataset.goal=level.objective.type;$('screen-play').dataset.level=String(level.id);$('screen-play').dataset.seals='0';$('screen-play').dataset.trial='';}
    // Keep the live play screen and viewport in place during automatic transitions.
    if(!automatic||screenName!=='play')screen('play');
    else syncMusic(); // Select the next level's theme without moving the play screen.
    updateCoach();draw();persistActive();
    if(!automatic&&hasCampaignTutorial(level))showModal(t('modal.tutorialTitle'),locale.tutorial(level,store.state.settings.language),[[t('modal.ready'),'begin']]);
  }
  function trialLabel(){
    const keys={targetIce:'trial.ice',targetUnlocks:'trial.lock',targetCrystals:'trial.crystal',targetBlooms:'trial.bloom',targetPrisms:'trial.prismSeal',targetLanterns:'trial.lanternSeal',targetMirrors:'trial.mirrorSeal',targetWells:'trial.wellSeal'};
    return Object.keys(trial.objectives).map(key=>t(keys[key])).join(' + ');
  }
  function trialBoardLabel(){
    const special={'frost-relay':'trial.frostRelayCanvas','twin-well':'trial.twinWellCanvas','well-spring':'trial.wellGateCanvas'};
    return t(special[trial?.id]||'trial.canvas');
  }
  function startTrial(id){
    if(!trial&&engine)persistActive();
    trial=id?CrystalMoonTrials.make(id):CrystalMoonTrials.forDay(store.state.daily.day||new Date().toISOString().slice(0,10));
    level={id:0,regionId:'moon-kingdom',objective:{type:'trial',target:1}};
    engine=new TetrisEngine({seed:Date.now(),level:3,...trial});engine.start();
    previousStatus='playing';hideModal();
    $('play-level-title').textContent=t(trial.titleKey);$('hud-goal').textContent=trialLabel();
    if($('play-chapter'))$('play-chapter').textContent=t('trial.name');
    $('game-canvas')?.setAttribute('aria-label',trialBoardLabel());
    if($('screen-play')){$('screen-play').dataset.region='moon-kingdom';$('screen-play').dataset.mode='trial';$('screen-play').dataset.goal='trial';$('screen-play').dataset.level='0';$('screen-play').dataset.seals=String(Object.keys(trial.objectives).length);$('screen-play').dataset.trial=trial.id;}
    screen('play');ensureTrialLegend();updateCoach();draw();
  }
  let modalReturnFocus=null,modalBackgroundState=new Map(),modalFields=new Map(),modalObserver=null;
  const modalFieldSelector='button,input,select,textarea,a[href],summary,[tabindex],[contenteditable]';
  function restoreModalField(el,value){
    // Preserve an external change made in the same task as modal close.
    if(el.getAttribute('tabindex')!=='-1')return;
    if(value===null)el.removeAttribute('tabindex');else el.setAttribute('tabindex',value);
  }
  function restoreModalRoot(node,state){
    if('inert' in state){node.inert=state.inert;return;}
    if(state.aria===null)node.removeAttribute('aria-hidden');else node.setAttribute('aria-hidden',state.aria);
    node.style.pointerEvents=state.pointer;
  }
  function refreshModalBackground(){
    const roots=new Set(document.querySelectorAll('header.topbar, main'));
    for(const [node,state] of modalBackgroundState){
      if(!roots.has(node)){restoreModalRoot(node,state);modalBackgroundState.delete(node);}
    }
    const fields=new Set();
    for(const node of roots){
      if(!modalBackgroundState.has(node)){
        if('inert' in node){modalBackgroundState.set(node,{inert:node.inert});node.inert=true;}
        else if(node.getAttribute&&node.style){
          modalBackgroundState.set(node,{aria:node.getAttribute('aria-hidden'),pointer:node.style.pointerEvents});
          node.setAttribute('aria-hidden','true');node.style.pointerEvents='none';
        }
      }
      const state=modalBackgroundState.get(node);
      if(state&&!('inert' in state))for(const el of node.querySelectorAll(modalFieldSelector))fields.add(el);
    }
    // One record per element, independent of which background root owns it.
    for(const [el,value] of modalFields){
      if(!fields.has(el)){restoreModalField(el,value);modalFields.delete(el);}
    }
    for(const el of fields){
      const value=el.getAttribute('tabindex');
      if(!modalFields.has(el)||value!=='-1')modalFields.set(el,value);
      if(value!=='-1')el.setAttribute('tabindex','-1');
    }
  }
  function modalBackground(blocked){
    if(blocked){
      refreshModalBackground();
      if(!modalObserver&&document.body&&typeof MutationObserver==='function'){
        modalObserver=new MutationObserver(()=>{if(modalOpen)refreshModalBackground();});
        modalObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['tabindex','href','contenteditable','class']});
      }
    }else{
      modalObserver?.disconnect();modalObserver=null;
      for(const [el,value] of modalFields)restoreModalField(el,value);
      for(const [node,state] of modalBackgroundState)restoreModalRoot(node,state);
      modalFields.clear();modalBackgroundState.clear();
    }
  }
  function restoreModalFocus(previous){
    if(previous?.isConnected&&!previous.closest?.('[hidden]')&&previous.getClientRects?.().length&&!previous.disabled){
      previous.focus?.({preventScroll:true});if(document.activeElement===previous)return;
    }
    const heading=document.querySelector?.('.screen.active h1, .screen.active h2');
    if(heading?.getClientRects?.().length){
      if(!heading.hasAttribute('tabindex'))heading.setAttribute('tabindex','-1');
      heading.focus({preventScroll:true});
    }
  }
  function focusModal(){ $('modal')?.focus?.({preventScroll:true}); }
  function showModal(title, body, actions, theme='default') {
    invalidateBackupIntent();
    if(!modalOpen)modalReturnFocus=document.activeElement;
    touch.cancel();wordTouch.cancel();
    $('modal-title').textContent=title; $('modal-body').textContent=body;
    $('modal').dataset.theme=theme;
    $('modal-actions').innerHTML=actions.map(([label,action,style])=>button(label,action,style)).join('');
    const modal=$('modal');modal.setAttribute('tabindex','-1');modal.setAttribute('aria-describedby','modal-body');
    modal.hidden=false; modalOpen=true;focusModal();modalBackground(true);
  }
  function hideModal() {
    invalidateBackupIntent();touch.cancel();wordTouch.cancel();
    const wasOpen=modalOpen;$('modal').hidden=true;modalOpen=false;modalBackground(false);
    const previous=modalReturnFocus;modalReturnFocus=null;
    if(wasOpen)restoreModalFocus(previous);
  }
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
    const bg=ctx.createLinearGradient(0,0,0,canvas.height);bg.addColorStop(0,'#143b78');bg.addColorStop(1,'#0b2047');ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='rgba(175,200,238,.08)';ctx.lineWidth=1;
    for(let i=1;i<10;i++){ctx.beginPath();ctx.moveTo(i*sz,0);ctx.lineTo(i*sz,canvas.height);ctx.stroke();}
    for(let i=1;i<20;i++){ctx.beginPath();ctx.moveTo(0,i*sz);ctx.lineTo(canvas.width,i*sz);ctx.stroke();}
    s.board.forEach((row,y)=>row.forEach((cell,x)=>{
      if(!cell)return;const type=typeof cell==='string'?cell:cell.type||'J';drawCell(ctx,x,y,sz,type);
      if(typeof cell==='object'&&cell.ice){ctx.save();ctx.fillStyle='rgba(210,247,255,.38)';ctx.fillRect(x*sz+2,y*sz+2,sz-4,sz-4);ctx.strokeStyle='#ccffff';ctx.lineWidth=2;ctx.strokeRect(x*sz+4,y*sz+4,sz-8,sz-8);ctx.fillStyle='#fff';ctx.font=`bold ${sz*.4}px sans-serif`;ctx.fillText('❄',x*sz+sz*.26,y*sz+sz*.7);ctx.restore();}
      if(typeof cell==='object'&&cell.locked){ctx.save();ctx.fillStyle='rgba(38,25,70,.55)';ctx.fillRect(x*sz+2,y*sz+2,sz-4,sz-4);ctx.font=`${sz*.55}px sans-serif`;ctx.fillText('🔒',x*sz+sz*.15,y*sz+sz*.7);ctx.restore();}
      if(typeof cell==='object'&&cell.crystal){const cx=(x+.5)*sz,cy=(y+.5)*sz;ctx.save();ctx.shadowColor='#72ffe5';ctx.shadowBlur=14;ctx.fillStyle='#76ebd6';ctx.beginPath();ctx.moveTo(cx,cy-sz*.35);ctx.lineTo(cx+sz*.25,cy);ctx.lineTo(cx,cy+sz*.35);ctx.lineTo(cx-sz*.25,cy);ctx.closePath();ctx.fill();ctx.restore();}
      if(typeof cell==='object'&&(cell.seed||cell.bloom)){ctx.save();ctx.textAlign='center';ctx.font=`bold ${sz*.53}px sans-serif`;ctx.shadowColor=cell.bloom?'#a3ffd9':'#81baa2';ctx.shadowBlur=cell.bloom?15:3;ctx.fillStyle=cell.bloom?'#d9ffca':'#b6e1af';ctx.fillText(cell.bloom?'✿':'✧',(x+.5)*sz,(y+.69)*sz);ctx.restore();}
      if(typeof cell==='object'&&cell.prism){const cx=(x+.5)*sz,cy=(y+.5)*sz;ctx.save();ctx.shadowColor=cell.lit?'#dcffeb':'#83b8ca';ctx.shadowBlur=cell.lit?14:4;ctx.fillStyle=cell.lit?'#f5ffca':'#b7cddd';ctx.strokeStyle=cell.lit?'#b6ffe9':'#8bb4cb';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy-sz*.37);ctx.lineTo(cx+sz*.32,cy);ctx.lineTo(cx,cy+sz*.37);ctx.lineTo(cx-sz*.32,cy);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      if(typeof cell==='object'&&cell.lantern){const cx=(x+.5)*sz,cy=(y+.5)*sz;ctx.save();ctx.shadowColor=cell.glowing?'#fff4b7':'#9cb9de';ctx.shadowBlur=cell.glowing?16:4;ctx.strokeStyle=cell.glowing?'#fff5c9':'#bdcfe6';ctx.fillStyle=cell.glowing?'#fce6a7':'#a9c7d8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy-sz*.3);ctx.lineTo(cx+sz*.26,cy);ctx.lineTo(cx,cy+sz*.3);ctx.lineTo(cx-sz*.26,cy);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillRect(cx-sz*.11,cy-sz*.11,sz*.22,sz*.22);ctx.restore();}
      if(typeof cell==='object'&&cell.mirror){const cx=(x+.5)*sz,cy=(y+.5)*sz;ctx.save();ctx.strokeStyle=cell.reflected?'#fff6b6':'#b6d7e7';ctx.lineWidth=Math.max(3,sz*.13);ctx.lineCap='round';ctx.shadowColor=cell.reflected?'#fff4b7':'#7ebed1';ctx.shadowBlur=cell.reflected?11:3;ctx.beginPath();if(cell.mirror==='slash'){ctx.moveTo(cx-sz*.27,cy+sz*.29);ctx.lineTo(cx+sz*.27,cy-sz*.29);}else{ctx.moveTo(cx-sz*.27,cy-sz*.29);ctx.lineTo(cx+sz*.27,cy+sz*.29);}ctx.stroke();ctx.restore();}
      if(typeof cell==='object'&&cell.well){const cx=(x+.5)*sz,cy=(y+.5)*sz;ctx.save();ctx.strokeStyle=cell.charged?'#d9ffeb':'#a9cce2';ctx.fillStyle=cell.charged?'#88ebc4':'#678bad';ctx.lineWidth=Math.max(2,sz*.085);ctx.shadowColor=cell.charged?'#b6ffe2':'#9cb8d9';ctx.shadowBlur=cell.charged?16:3;ctx.beginPath();ctx.arc(cx,cy,sz*.33,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,sz*.13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();if(cell.charged){ctx.moveTo(cx-sz*.23,cy);ctx.lineTo(cx+sz*.23,cy);ctx.moveTo(cx,cy-sz*.23);ctx.lineTo(cx,cy+sz*.23);}else{ctx.moveTo(cx-sz*.17,cy-sz*.17);ctx.lineTo(cx+sz*.17,cy+sz*.17);ctx.moveTo(cx+sz*.17,cy-sz*.17);ctx.lineTo(cx-sz*.17,cy+sz*.17);}ctx.stroke();ctx.restore();}
    }));
    // Draw exactly the paths the engine uses: no visual rays across air or ice,
    // and lanterns have a true right-angle junction rather than a fake overlay.
    for(const segment of engine.getLightSegments()){
      ctx.save();ctx.strokeStyle='rgba(185,255,230,.75)';ctx.lineWidth=Math.max(2,sz*.07);
      ctx.beginPath();ctx.moveTo((segment.fromX+.5)*sz,(segment.fromY+.5)*sz);
      ctx.lineTo((segment.toX+.5)*sz,(segment.toY+.5)*sz);ctx.stroke();ctx.restore();
    }
    if(s.active){const delta=s.ghostY-s.active.y;s.activeCells.forEach(([x,y])=>drawCell(ctx,x,y+delta,sz,s.active.type,true));s.activeCells.forEach(([x,y])=>drawCell(ctx,x,y,sz,s.active.type));}
    drawPreview('next-canvas',s.next[0]);drawPreview('hold-canvas',s.hold);
    $('hud-score').textContent=s.score.toLocaleString(store.state.settings.language==='en'?'en-US':'tr-TR');$('hud-lines').textContent=s.lines;$('hud-level').textContent=s.level;
    const progressText=trial?locale.trialProgress(CrystalMoonTrials.progress(s,trial.objectives),store.state.settings.language):level.id===91&&level.objective.type==='lines'?locale.linesStatus(s,level.objective.target,store.state.settings.language):level.objective.type==='combo'?locale.comboStatus(s,level.objective.target,store.state.settings.language):`${Math.min(progressValue(s),level.objective.target)} / ${level.objective.target}`;
    if($('hud-progress').textContent!==progressText)$('hud-progress').textContent=progressText;
    if(previousStatus==='playing'&&(s.status==='won'||s.status==='lost')) {
      playCue(s.status==='won'?'win':'blast');
      if(!trial&&s.status==='lost')clearActive(true);
      if(trial){
        showModal(t(s.status==='won'?'trial.complete':'trial.tryAgain'),t(s.status==='won'?'trial.completeHint':'trial.tryAgainHint'),[[t('trial.retry'),'restart'],[t('trial.return'),'trial-quests','secondary-button']],s.status==='won'?'bloom':'default');
      }else if(s.status==='won') {
        const completionId=Date.now().toString(36)+'-'+Array.from({length:4},()=>Math.floor(Math.random()*0x100000000).toString(36)).join('-');
        pendingActiveRaw=undefined;pendingLost=false;activeWriteFailed=false; // Never replay a playable snapshot over a terminal record.
        pendingVictory={stage:level,restored:engine,durable:false,record:{version:1,levelId:level.id,...(activeGeneration()!==null?{generation:activeGeneration()}:{}),checkpoint:engine.exportCheckpoint(),completionId}};
        // Do not let this draw overwrite the new engine's playing status.
        previousStatus=s.status;
        return finishCampaignVictory(true);
      }else showModal(t('modal.retry'),t('modal.retryHint')+(pendingActiveRaw!==undefined?' '+t('modal.activePending'):''),[[t('modal.replay'),'restart'],[t('modal.map'),'map','secondary-button']]);
      home();
    }
    previousStatus=s.status;
  }
  function requireCampaignStorage(){
    if(store.ensureLoaded())return true;
    showModal(t('modal.saveWarning'),t('modal.saveWarningHint'),[[t('modal.close'),'home']]);return false;
  }
  function act(action,target={dataset:{}}) {
    if(backupReading&&action!==(backupReading==='campaign'?'campaign-restore-cancel':'word-backup-cancel'))return;
    if(pendingCampaignImport&&!['campaign-restore-confirm','campaign-restore-cancel'].includes(action))return;
    if(pendingWordImport&&!['word-backup-confirm','word-backup-cancel','word-backup-close'].includes(action))return;
    if(action!=='campaign-discard-confirm')pendingDiscardRaw=undefined;
    if(!document.hidden){audio.activate();syncMusic();}
    if(action.startsWith('word-')&&!['word-backup-close','word-backup-cancel','word-backup-confirm'].includes(action)&&!requireWordStorage())return;
    if((['start','level','map','kingdom','build','claim','export','preview-region'].includes(action)||(!trial&&['restart','next'].includes(action)))&&!requireCampaignStorage())return;
    switch(action){
      case 'campaign-save-retry':case 'start':if(!requireCampaignStorage())return;if(resumeSaved())return;return start(store.getUnlockedLevel());case 'level':return start(Number(target.dataset.id));
      case 'trial':return startTrial(target.dataset.id||undefined);case 'trial-quests':hideModal();return screen('quests');
      case 'mines':case 'tiles2048':case 'nonogram':case 'slide15':case 'reversi':case 'four':case 'mastermind':case 'memory':if(!window.BulmacaR10UI)return;screen(action);return window.BulmacaR10UI.open(action,store.state.settings.language);
      case 'sudoku':case 'battle':if(!window.BulmacaClassicUI)return;screen(action);return window.BulmacaClassicUI.open(action,store.state.settings.language);
      case 'clue':if(!window.CrystalClueCrosswordUI)return;screen('clue');return window.CrystalClueCrosswordUI.open(store.state.settings.language);
      case 'clue-lang':if(screenName!=='clue'||!['tr','en'].includes(target.dataset.id)||!setWordInterfaceLanguage(target.dataset.id))return;return window.CrystalClueCrosswordUI?.open(target.dataset.id);
      case 'cross':if(!window.CrystalCrosswordUI)return;screen('cross');return window.CrystalCrosswordUI.open(store.state.settings.language);
      case 'cross-lang':if(screenName!=='cross'||!['tr','en'].includes(target.dataset.id)||!setWordInterfaceLanguage(target.dataset.id))return;return window.CrystalCrosswordUI?.open(target.dataset.id);
      case 'hunt':if(!window.CrystalWordSearchUI)return;screen('hunt');return window.CrystalWordSearchUI.open(store.state.settings.language);
      case 'hunt-lang':if(screenName!=='hunt'||!['tr','en'].includes(target.dataset.id)||!setWordInterfaceLanguage(target.dataset.id))return;return window.CrystalWordSearchUI?.open(target.dataset.id);
      case 'words':return enterWords();
      case 'word-lang':return enterWords(target.dataset.id);
      case 'word-mode':return selectWordDisplayMode(target.dataset.id);
      case 'word-stage':return enterWords(wordLanguage,Number(target.dataset.id));
      case 'word-restart':if(wordPractice){wordGame=CrystalWordRain.create({language:wordPractice.language,stage:wordPractice.stage,practiceWord:wordPractice.word,seed:Date.now()>>>0});wordObservedScore=0;resetWordAids();renderWords();return saveWordProgress();}return enterWords(wordLanguage,wordStage,true);
      case 'word-next-stage':if(wordGame?.getState().status==='won')return enterWords(wordLanguage,Math.min(CrystalWordRain.MAX_STAGE,wordStage+1),true);return;
      case 'word-hint':case 'word-left':case 'word-right':case 'word-down':case 'word-drop':case 'word-bomb-switch':return wordAction(action);
      case 'word-mastery-toggle':
        wordMastery.setEnabled(!wordMastery.enabled);saveWordMastery();
        if(!wordMastery.enabled){
          clearWordReview();
          if(wordPractice){const language=wordPractice.language;wordPractice=null;wordGame=null;return enterWords(language);}
        }
        return renderWords();
      case 'word-backup-export':return exportWordBackup();
      case 'word-backup-import':return $('word-backup-file-input')?.click();
      case 'word-backup-cancel':pendingWordImport=null;hideModal();return;
      case 'word-backup-close':hideModal();return;
      case 'word-backup-confirm':return confirmWordImport();
      case 'word-review-start':return startWordReview();
      case 'word-review-return':return returnToWordLesson();
      case 'word-pronounce':return pronounceWord();
      case 'home':if(screenName==='words')saveWordProgress();engine?.pause();persistActive();hideModal();return screen('home');case 'map':engine?.pause();persistActive();hideModal();return screen('map');
      case 'kingdom':return screen('kingdom');case 'quests':return screen('quests');case 'settings':hideModal();return screen('settings');
      case 'restart':return trial?startTrial(trial.id):start(level.id);case 'next':return trial?screen('quests'):level&&store.getLevel(level.id+1)&&store.isUnlocked(level.id+1)?start(level.id+1):undefined;
      case 'campaign-restore-confirm':return confirmCampaignImport();
      case 'campaign-restore-cancel':hideModal();return;
      case 'campaign-discard-confirm':return discardCorruptActive();
      case 'campaign-error-close':hideModal();return;
      case 'begin':hideModal();return draw();
      case 'pause':if(engine?.getState().status==='playing'){engine.pause();persistActive();showModal(t('modal.pause'),t('modal.pauseHint')+(pendingActiveRaw!==undefined?' '+t('modal.activePending'):''),[[t('modal.resume'),'resume'],[t('modal.map'),'map','secondary-button']]);}return;
      case 'resume':hideModal();engine?.start();persistActive();return draw();
      case 'left':if(engine?.move(-1))playCue('move');break;
      case 'right':if(engine?.move(1))playCue('move');break;
      case 'rotate':if(engine?.rotate(1))playCue('tap');break;
      case 'down':engine?.softDrop();break;
      case 'drop':if(engine){const before=engine.getState().lines;engine.hardDrop();playCue(engine.getState().lines>before?'clear':'drop');}break;
      case 'hold':if(engine?.hold())playCue('tap');break;
      case 'preview-region':previewRegionId=target.dataset.region;kingdom();return;
      case 'build':{previewRegionId=target.dataset.region;const result=store.build(target.dataset.region);kingdom();if(result.reason==='storage')campaignMutationWarning('build');return;}
      case 'claim':{store.claimDailyQuest(target.dataset.id);quests();home();if(store.lastMutationError==='storage')campaignMutationWarning('claim');return;}
      case 'export':return exportSave();case 'import':return $('save-file-input')?.click();
      default:return;
    }draw();persistActive();
  }
  function exportSave(){const json=store.exportSave();if(window.AndroidGame?.exportBackup)return window.AndroidGame.exportBackup(json);const url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='kristal-kralligi-yedek.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function exportWordBackup(){
    try{
      if(wordGame)saveWordProgress();
      const raw=readPendingWordValue(REVIEW_KEY);
      const review=wordPractice&&['playing','paused'].includes(wordGame?.getState().status)?
        {version:1,language:wordPractice.language,word:wordPractice.word,stage:wordPractice.stage,checkpoint:wordGame.toCheckpoint()}:
        raw?JSON.parse(raw):null;
      const json=CrystalWordLearningBackup.create({
        progress:{version:1,language:wordLanguage,unlocked:{...wordUnlocked},sessions:{...wordSessions}},
        mastery:wordMastery.toCheckpoint(),review
      });
      if(window.AndroidGame?.exportWordBackup)return window.AndroidGame.exportWordBackup(json);
      const url=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');
      a.href=url;a.download='kristal-kralligi-kelimeler-v2.json';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch(_){showModal(t('words.backupSaveError'),t('words.backupErrorBody'),[[t('words.backupCancel'),'word-backup-close']]);}
  }
  window.importWordLearningBackup=json=>{
    invalidateBackupIntent();pendingDiscardRaw=undefined;
    try{
      const data=CrystalWordLearningBackup.parse(json);
      showModal(t('words.backupConfirmTitle'),t('words.backupConfirmBody'),[
        [t('words.backupConfirm'),'word-backup-confirm'],[t('words.backupCancel'),'word-backup-cancel','secondary-button']]);
      pendingWordImport=data;
    }catch(_){showModal(t('words.backupErrorTitle'),t('words.backupErrorBody'),[[t('words.backupCancel'),'word-backup-close']]);}
  };
  function confirmWordImport(){
    if(!modalOpen||!pendingWordImport)return;
    const data=pendingWordImport;pendingWordImport=null;
    if(!requireWordStorage())return;
    try{CrystalWordLearningBackup.install(store.storage,data);}
    catch(_){wordStorageReady=false;if(requireWordStorage())showModal(t('words.backupErrorTitle'),t('words.backupErrorBody'),[[t('words.backupCancel'),'word-backup-close']]);return;}
    pendingWordWrites.clear();wordReviewRaw=data.review===null?null:JSON.stringify(data.review);
    wordGame=null;wordPractice=null;wordObservedScore=0;reviewMemoKey='';reviewMemoGame=null;
    wordLanguage=data.progress.language;wordUnlocked={...data.progress.unlocked};wordSessions={...data.progress.sessions};
    wordMastery=CrystalWordMastery.fromCheckpoint(data.mastery);
    hideModal();enterWords(wordLanguage);
    showModal(t('words.backupLoadedTitle'),t('words.backupLoadedBody'),[[t('words.backupCancel'),'word-backup-close']]);
  }
  function campaignRestoreAllowed(){
    // Inspect the durable slot independently of pending RAM deletion or writes.
    const saved=pendingVictory||readActive(),durable=readActive(true);
    if(pendingVictory||saved?.blocked||saved?.terminal||durable?.blocked||durable?.terminal){campaignSaveWarning(durable?.terminal||saved?.terminal||pendingVictory?'reward':'read');return false;}
    try{if(!store.storage)throw Error('Campaign storage unavailable');store.storage.getItem(CrystalCampaign.SAVE_KEY);}catch(_){campaignSaveWarning();return false;}
    return true;
  }
  window.importGameBackup=json=>{
    invalidateBackupIntent();pendingDiscardRaw=undefined;
    if(!campaignRestoreAllowed())return;
    try{
      if(typeof json==='string'&&json.length>1048576)throw Error('Geçersiz yedek dosyası.');
      const data=JSON.stringify(ProgressionStore.previewBackup(json));
      showModal(t('modal.restoreConfirmTitle'),t('modal.restoreConfirmBody'),[[t('modal.restoreConfirm'),'campaign-restore-confirm'],[t('modal.restoreCancel'),'campaign-restore-cancel','secondary-button']]);
      pendingCampaignImport=data;
    }catch(e){showModal(t('modal.saveError'),locale.backupError(e.message,store.state.settings.language),[[t('modal.close'),'settings']]);}
  };
  function confirmCampaignImport(){
    if(!modalOpen||pendingCampaignImport===null)return;
    const data=pendingCampaignImport;pendingCampaignImport=null;
    if(!campaignRestoreAllowed())return;
    try{
      store.importSave(data,newGeneration());
      // Success is the boundary: failed imports keep the previous live intent.
      pendingActiveRaw=undefined;pendingLost=false;activeWriteFailed=false;
      engine=null;level=null;trial=null;previousStatus='';touch.cancel();
      try{store.storage.removeItem(ACTIVE_KEY);}catch(_){/* Old generation is now obsolete even on restart. */}
      hideModal();screen('home');refreshLanguage();home();showModal(t('modal.saveLoaded'),t('modal.saveLoadedHint'),[[t('back'),'home']]);
    }catch(_){showModal(t('modal.saveError'),t('modal.restoreWriteError'),[[t('modal.close'),'settings']]);}
  }
  async function readBackupFile(kind,e){
    const f=e.target.files?.[0];if(!f)return;
    // Capture the file before clearing the input. Never clear it in a stale
    // callback: a newer selection may already own that input.
    e.target.value='';pendingDiscardRaw=undefined;
    const campaign=kind==='campaign';
    showModal(t('modal.backupReadingTitle'),t('modal.backupReadingBody'),[[t('modal.restoreCancel'),campaign?'campaign-restore-cancel':'word-backup-cancel','secondary-button']]);
    backupReading=kind;const epoch=backupReadEpoch;
    try{
      if(f.size>(campaign?1048576:CrystalWordLearningBackup.MAX_LENGTH)){
        if(campaign){showModal(t('modal.large'),t('modal.largeHint'),[[t('modal.close'),'settings']]);return;}
        throw new RangeError('Too large');
      }
      const raw=await f.text();
      if(epoch!==backupReadEpoch)return;
      if(campaign)window.importGameBackup(raw);else window.importWordLearningBackup(raw);
    }catch(_){
      if(epoch!==backupReadEpoch)return;
      if(campaign)showModal(t('modal.saveError'),t('modal.saveInvalid'),[[t('modal.close'),'settings']]);
      else showModal(t('words.backupErrorTitle'),t('words.backupErrorBody'),[[t('words.backupCancel'),'word-backup-close']]);
    }
  }
  $('save-file-input')?.addEventListener('change',e=>readBackupFile('campaign',e));
  $('word-backup-file-input')?.addEventListener('change',e=>readBackupFile('word',e));
  document.addEventListener('click',e=>{const item=e.target.closest('[data-action]');if(!item||item.disabled)return;
    if(modalOpen&&$('modal').contains&&!$('modal').contains(item)){e.preventDefault?.();return;}
    act(item.dataset.action,item);
  });
  document.addEventListener('focusin',e=>{if(modalOpen&&$('modal').contains&&!$('modal').contains(e.target))focusModal();});
  $('hud-progress')?.setAttribute('role','status');
  $('hud-progress')?.setAttribute('aria-live','polite');
  $('hud-progress')?.setAttribute('aria-atomic','true');
  document.body?.classList?.toggle('reduce-motion',store.state.settings.reducedMotion);
  for(const [id,key,invert] of [['setting-sound','sound',false],['setting-music','music',false],['setting-motion','reducedMotion',true],['setting-haptics','vibration',false]]){const field=$(id);if(!field)continue;field.checked=invert?!store.state.settings[key]:store.state.settings[key];field.addEventListener('change',()=>{if(modalOpen){field.checked=invert?!store.state.settings[key]:store.state.settings[key];return;}if(!requireCampaignStorage()){field.checked=invert?!store.state.settings[key]:store.state.settings[key];return;}if(!store.setSetting(key,invert?!field.checked:field.checked)){field.checked=invert?!store.state.settings[key]:store.state.settings[key];campaignMutationWarning('setting');return;}document.body.classList.toggle('reduce-motion',store.state.settings.reducedMotion);if(key==='music'){if(!document.hidden)audio.activate();syncMusic();}});}
  function refreshVolumeFields(){for(const [id,key] of [['setting-music-volume','musicVolume'],['setting-sound-volume','soundVolume']]){const field=$(id);if(field){field.value=String(store.state.settings[key]);if($(id+'-value'))$(id+'-value').textContent=field.value+'%';}}syncVolumes();}
  for(const [id,key] of [['setting-music-volume','musicVolume'],['setting-sound-volume','soundVolume']]){const field=$(id);if(!field)continue;field.addEventListener('input',()=>{if(modalOpen){refreshVolumeFields();return;}if($(id+'-value'))$(id+'-value').textContent=field.value+'%';});field.addEventListener('change',()=>{if(modalOpen||!requireCampaignStorage()){refreshVolumeFields();return;}if(!store.setSetting(key,Number(field.value))){refreshVolumeFields();campaignMutationWarning('setting');return;}refreshVolumeFields();if(!document.hidden){audio.activate();syncMusic();if(key==='soundVolume')playCue('clear');}});}
  function refreshLanguage(){
    refreshVolumeFields();
    locale.apply(document,store.state.settings.language);
    if($('setting-language'))$('setting-language').value=store.state.settings.language;
    if(screenName==='home')home();
    if(screenName==='map')map();
    if(screenName==='kingdom')kingdom();
    if(screenName==='quests')quests();
    if(screenName==='words')renderWords();
    if(screenName==='play'&&level){$('play-level-title').textContent=trial?t(trial.titleKey):levelName(level);$('hud-goal').textContent=trial?trialLabel():goalName(level);if($('play-chapter'))$('play-chapter').textContent=trial?t('trial.name'):regionName(level.regionId);$('game-canvas')?.setAttribute('aria-label',trial?trialBoardLabel():t('play.board'));updateCoach();draw();}
  }
  $('setting-language')?.addEventListener('change',e=>{if(modalOpen){e.target.value=store.state.settings.language;return;}if(!requireCampaignStorage()){e.target.value=store.state.settings.language;return;}if(!store.setSetting('language',e.target.value)){e.target.value=store.state.settings.language;campaignMutationWarning('setting');return;}refreshLanguage();});
  $('setting-dark')?.addEventListener('change',e=>{if(modalOpen){e.target.checked=!document.body.classList.contains('light-mode');return;}document.body.classList.toggle('light-mode',!e.target.checked);});
  $('game-canvas')?.addEventListener('touchstart',e=>{const p=e.changedTouches?.[0];if(!p||modalOpen||screenName!=='play'||e.touches?.length>1){touch.cancel();return;}const canvas=$('game-canvas');const width=canvas.getBoundingClientRect?.().width||canvas.clientWidth||canvas.width;touch.start({x:p.clientX,y:p.clientY},{stepPx:Math.max(18,Math.min(42,width/10))});},{passive:true});
  $('game-canvas')?.addEventListener('touchmove',e=>{if(e.touches?.length>1)touch.cancel();},{passive:true});
  $('game-canvas')?.addEventListener('touchend',e=>{const p=e.changedTouches?.[0];const actions=touch.end(p?{x:p.clientX,y:p.clientY}:null,{enabled:screenName==='play'&&!modalOpen});for(const action of actions)act(action);},{passive:true});
  $('game-canvas')?.addEventListener('touchcancel',()=>touch.cancel(),{passive:true});
  $('word-canvas')?.addEventListener('touchstart',e=>{const p=e.changedTouches?.[0];if(!p||modalOpen||screenName!=='words'||e.touches?.length>1){wordTouch.cancel();return;}const canvas=$('word-canvas');const width=canvas.getBoundingClientRect?.().width||canvas.clientWidth||canvas.width;wordTouch.start({x:p.clientX,y:p.clientY},{stepPx:Math.max(18,Math.min(42,width/8))});},{passive:true});
  $('word-canvas')?.addEventListener('touchmove',e=>{if(e.touches?.length>1)wordTouch.cancel();},{passive:true});
  $('word-canvas')?.addEventListener('touchend',e=>{const p=e.changedTouches?.[0];const actions=wordTouch.end(p?{x:p.clientX,y:p.clientY}:null,{enabled:screenName==='words'&&!modalOpen});for(const action of actions){const wordActionName={left:'word-left',right:'word-right',down:'word-down',drop:'word-drop',rotate:'word-down'}[action];if(wordActionName)act(wordActionName);}},{passive:true});
  $('word-canvas')?.addEventListener('touchcancel',()=>wordTouch.cancel(),{passive:true});
  document.addEventListener('keydown',e=>{
    if(modalOpen){
      if(e.key==='Escape'){e.preventDefault();window.gameBack();return;}
      if(e.key==='Tab'){
        const modal=$('modal'),buttons=Array.from(modal.querySelectorAll?.('button:not([disabled])')||[]);
        if(!buttons.length){e.preventDefault();focusModal();return;}
        const index=buttons.indexOf(document.activeElement);
        if(index<0||(e.shiftKey?index===0:index===buttons.length-1)){
          e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus({preventScroll:true});
        }
      }else if($('modal').contains&&!$('modal').contains(e.target))e.preventDefault();
      return;
    }
    const action=CrystalControls.keyboardAction(e,screenName);
    if(action){e.preventDefault();act(action);}
  });
  document.addEventListener('visibilitychange',()=>{
    lastTick=0;
    if(document.hidden){
      audio.stop();touch.cancel();wordTouch.cancel();
      if(screenName==='words')saveWordProgress();
      flushWordWrites(true);flushActive(!activeWriteFailed);
      // An existing consent, warning or tutorial owns the modal; do not replace it.
      if(screenName==='play'&&!modalOpen&&engine?.getState().status==='playing')act('pause');
    }else{syncMusic();}
  });
  window.gameBack=()=>{
    if(backupReading||pendingCampaignImport!==null||pendingWordImport!==null){hideModal();return;}
    if(modalOpen){
      const status=engine?.getState().status;
      if(screenName==='play'&&(status==='won'||status==='lost')){
        // A completed board cannot resume. Keep pending rewards recoverable from home.
        return act(trial?'trial-quests':'home');
      }
      pendingWordImport=null;hideModal();
      if(screenName==='play'&&status==='paused'){engine.start();persistActive();draw();}
    }else if(screenName==='play')act('pause');else act('home');
  };
  function frame(t){
    const dt=Math.max(0,Math.min(200,t-(lastTick||t)));lastTick=document.hidden?0:t;
    if(!document.hidden&&screenName==='play'&&!modalOpen&&engine?.getState().status==='playing'){engine.tick(dt);draw();if(saveDue(lastSavedAt))persistActive();}
    if(!document.hidden&&screenName==='words'&&!modalOpen&&wordStorageReady&&wordGame){const before=wordGame.getState();if(before.status==='playing'){wordGame.tick(dt);finishWordStep(before);}}
    flushWordWrites();flushActive();requestAnimationFrame(frame);
  }refreshLanguage();home();requestAnimationFrame(frame);
  if(store.loadError)showModal(t('modal.saveWarning'),t('modal.saveWarningHint')+locale.backupError(store.loadError,store.state.settings.language),[[t('modal.close'),'home']]);
})();
