const {test}=require('node:test');
const assert=require('node:assert/strict');
const I18n=require('../app/src/main/assets/js/i18n.js');
const MoonTrials=require('../app/src/main/assets/js/moon-trials.js');
const {LEVELS}=require('../app/src/main/assets/js/progression.js');

test('TR/EN interface dictionaries have parity and safe fallback for invalid language',()=>{
  const keys=Object.keys(I18n.dictionaries.tr);
  assert.ok(keys.length>=35,'core six-screen interface should be translated');
  assert.deepEqual(Object.keys(I18n.dictionaries.en).sort(),keys.sort());
  for(const key of keys)assert.ok(I18n.t(key,'en').trim(),`missing ${key}`);
  assert.equal(I18n.t('home.continue','en'),'CONTINUE ADVENTURE');
  assert.equal(I18n.t('home.continue','other'),I18n.t('home.continue','tr'));
  assert.equal(I18n.t('__unknown__','en'),'__unknown__');
});
test('Word Rain is fully bilingual, with named bomb, clue, letter, and accessible control guidance',()=>{
  for(const key of ['words.title','words.home','words.eyebrow','words.subtitle','words.english','words.turkish','words.clue','words.next','words.progress','words.score','words.hint','words.hidden','words.bomb','words.bombReady','words.bombUsed','words.found','words.finished','words.lost','words.restart','words.nextStage','words.left','words.right','words.down','words.drop','words.board','words.column','words.practice','words.combo','words.reviewDue','words.reviewing','words.bombNote','words.foundCombo','words.bombRow','words.bombColumn','words.bombSwitch','words.bombColumnUsed','words.masteryToggleOn','words.masteryToggleOff','words.masteryStatus','words.masteryStage','words.masteryEntry','words.reviewStart','words.reviewReturn','words.pronounce','words.pronHint','words.pronLocal']){
    assert.notEqual(I18n.t(key,'tr'),key);
    assert.notEqual(I18n.t(key,'en'),key);
    assert.ok(I18n.t(key,'en').trim());
  }
  assert.match(I18n.t('words.bombReady','tr'),/bomba|bombası/i);
  assert.match(I18n.t('words.bombReady','en'),/bomb/i);
  assert.match(I18n.t('words.found','en',{word:'CAT',meaning:'cat'}),/CAT.*cat/);
  assert.match(I18n.t('words.foundCombo','tr',{word:'KEDİ',meaning:'CAT',combo:2,bonus:50}),/50/);
  assert.match(I18n.t('words.reviewDue','en',{n:1}),/1.*review/i);
  assert.match(I18n.t('words.bombColumnUsed','tr',{n:2}),/sütun/i);
  assert.match(I18n.t('words.masteryStatus','en',{learned:2,total:15,mastered:1,due:1}),/2.*15.*1/i);
});
test('Moon Trace announces the predicted blast lane in Turkish and English without revealing a word',()=>{
  const cases=[
    ['words.bombPreviewRow',{n:11,count:2},/11.*satır.*2.*harf/i,/row.*11.*2.*letter/i],
    ['words.bombPreviewColumn',{n:4,count:1},/4.*sütun.*1.*harf/i,/column.*4.*1.*letter/i],
    ['words.bombPreviewCross',{row:11,column:4,count:7},/11.*satır.*4.*sütun.*7.*harf/i,/row.*11.*column.*4.*7.*letter/i]
  ];
  for(const [key,args,tr,en] of cases){
    assert.match(I18n.t(key,'tr',args),tr);
    assert.match(I18n.t(key,'en',args),en);
    assert.doesNotMatch(I18n.t(key,'en',args),/CAT|SUN|DOG/,'blast guidance must not leak the hidden answer');
  }
});
test('Moon Lantern explains each optional hint step in both languages without giving an answer',()=>{
  for(const [key,tr,en] of [
    ['words.hintOff',/[İi]lk harf/,/first letter/i],
    ['words.hintOne',/ilk harf/i,/first letter/i],
    ['words.hintTwo',/ilk.*son/i,/first.*last/i],
    ['words.hintThree',/tam.*gizle/i,/full.*hide/i]
  ]){
    assert.match(I18n.t(key,'tr'),tr);
    assert.match(I18n.t(key,'en'),en);
    assert.doesNotMatch(I18n.t(key,'en'),/CAT|DOG|SUN/,'screen-reader hints must not leak any target');
  }
});
test('Moon Bloom forecasts only the real horizontal or vertical move in TR/EN without spoiling the answer',()=>{
  for(const [key,tr,en] of [
    ['words.bloomHorizontal',/yatay.*bırak/i,/horizontal.*drop/i],
    ['words.bloomVertical',/dikey.*bırak/i,/vertical.*drop/i]
  ]){
    assert.match(I18n.t(key,'tr'),tr);
    assert.match(I18n.t(key,'en'),en);
    assert.doesNotMatch(I18n.t(key,'en'),/CAT|SUN|BAL/,'a safe forecast does not expose the target word');
  }
});
test('Twin Moon Bloom names both perpendicular rays and the single earned reward in both languages',()=>{
  for(const lang of ['tr','en']){
    const forecast=I18n.t('words.bloomCross',lang);
    assert.match(forecast,lang==='tr'?/yatay.*dikey/i:/horizontal.*vertical/i);
    assert.doesNotMatch(forecast,/CAT|BAL|SUN/,'the pending cross forecast must not reveal a word');
    const win=I18n.t('words.foundFork',lang,{word:'CAT',meaning:'KEDİ',fork:75,points:375});
    assert.match(win,/CAT.*75.*375/,'an earned twin bloom names the honest reward and final score');
  }
});
test('Moon Word Bridge speaks earned partial progress in two languages without revealing the hidden word',()=>{
  for(const [key,tr,en] of [
    ['words.bridgeHorizontal',/yatay.*2.*3/i,/horizontal.*2.*3/i],
    ['words.bridgeVertical',/dikey.*2.*3/i,/vertical.*2.*3/i]
  ]){
    assert.match(I18n.t(key,'tr',{n:2,total:3}),tr);
    assert.match(I18n.t(key,'en',{n:2,total:3}),en);
    assert.doesNotMatch(I18n.t(key,'en',{n:2,total:3}),/CAT|BAL|GÜL|APPLE/,'a partial route must not reveal the solution');
  }
});

test('Twin Moon Bridge announces both real axes and fractional progress without a secret answer',()=>{
  const tr=I18n.t('words.bridgeCross','tr',{n:2,total:3});
  const en=I18n.t('words.bridgeCross','en',{n:2,total:3});
  assert.match(tr,/yatay.*dikey.*2.*3/i);
  assert.match(en,/horizontal.*vertical.*2.*3/i);
  for(const value of [tr,en])assert.doesNotMatch(value,/CAT|BAL|GÜL|APPLE/,'optical bridges must never leak a target');
});
test('Moon Sequence and real Android playback feedback teach in both languages without leaking target spelling',()=>{
  for(const lang of ['tr','en']){
    const complete=I18n.t('words.sequenceComplete',lang,{column:3});
    const extend=I18n.t('words.sequenceExtend',lang,{column:4,n:4,total:5});
    assert.match(complete,lang==='tr'?/sıradaki.*3.*sütun/i:/next.*3/i);
    assert.match(extend,lang==='tr'?/4.*sütun.*4.*5/i:/next.*4\/5.*column 4/i);
    for(const phrase of [complete,extend])assert.doesNotMatch(phrase,/CAT|KİTAP|APPLE|BAL/i,'the optional forecast cannot publish the answer');
    for(const key of ['words.pronQueued','words.pronPlayed','words.pronFailed','words.pronPending']){
      const status=I18n.t(key,lang,{guide:'/kæt/'});
      assert.match(status,/kæt/,'every device status must preserve the offline reading aid');
    }
  }
});
test('Twin Moon Route explains both directions and columns in Turkish and English without leaking a word',()=>{
  for(const lang of ['tr','en']){
    const message=I18n.t('words.sequenceChoices',lang,{
      first:2,second:1,n:3,total:3,
      firstAxis:I18n.t('words.axisVertical',lang),secondAxis:I18n.t('words.axisHorizontal',lang)
    });
    assert.match(message,/2.*1/,'both playable lanes must be named');
    assert.match(message,lang==='tr'?/yatay.*dikey|dikey.*yatay/i:/horizontal.*vertical|vertical.*horizontal/i);
    assert.match(message,/3.*3/,'actual word length is an honest clue');
    assert.doesNotMatch(message,/CAT|BAL|APPLE|KİTAP/,'route hint may not spell out the target');
  }
});
test('Moon Constellation names three-step word learning in both languages and never spells the secret',()=>{
  for(const lang of ['tr','en']){
    for(const key of ['words.chainComplete','words.chainExtend']){
      const hint=I18n.t(key,lang,{second:4,third:5,n:5,total:5});
      assert.match(hint,/4.*5/,'ordered second and third columns need spoken numbers');
      assert.match(hint,/5.*5/,'the genuine scoreless target fraction must remain legible');
      assert.match(hint,lang==='tr'?/sonra|ardından/i:/then|after/i);
      assert.doesNotMatch(hint,/APPLE|KİTAP|CAT|BAL/,'optical advice is not the word answer');
    }
  }
});
test('Moon Constellation Fork describes two ordered next+last columns and axes in TR/EN without leaking BOOK or ELMA',()=>{
  for(const lang of ['tr','en']){
    const message=I18n.t('words.chainChoices',lang,{
      firstNext:3,firstLast:3,secondNext:2,secondLast:1,n:4,total:4,
      firstAxis:I18n.t('words.axisVertical',lang),secondAxis:I18n.t('words.axisHorizontal',lang)
    });
    assert.match(message,/3.*3.*2.*1/,'both branches and their ordered landing columns must be announced');
    assert.match(message,lang==='tr'?/dikey.*yatay/i:/vertical.*horizontal/i);
    assert.match(message,/4.*4/,'the target length is disclosed but not the answer');
    assert.doesNotMatch(message,/BOOK|ELMA|CAT|BAL|APPLE/,'never publish the hidden target');
  }
});
test('long six-letter fork explains 5/6 unfinished learning without a false success in TR/EN',()=>{
  for(const lang of ['tr','en']){
    const message=I18n.t('words.chainChoicesExtend',lang,{
      firstNext:4,firstLast:4,secondNext:3,secondLast:2,n:5,total:6,
      firstAxis:I18n.t('words.axisVertical',lang),secondAxis:I18n.t('words.axisHorizontal',lang)
    });
    assert.match(message,/4.*4.*3.*2/);
    assert.match(message,/5.*6/);
    assert.match(message,lang==='tr'?/henüz.*bitmedi|eksik/i:/unfinished|not yet complete/i);
    assert.doesNotMatch(message,/YAĞMUR|GARDEN|KİTAP|APPLE/);
  }
});
test('all 100 saved level identities retain their stable numeric IDs while goals translate',()=>{
  for(const level of LEVELS){
    const goal=I18n.goal(level,'en');
    assert.match(goal,new RegExp(String(level.objective.target)));
    assert.notEqual(goal,level.objective.label);
    assert.match(I18n.levelName(level,'en'),/\S/);
  }
  assert.equal(I18n.levelName(LEVELS[0],'en'),'Level 1');
  assert.equal(I18n.levelName(LEVELS[99],'tr'),LEVELS[99].name);
  assert.equal(I18n.regionName('crystal-forest','en'),'Crystal Forest');
  assert.equal(I18n.regionName('nonexistent','en'),'nonexistent');
  assert.match(I18n.tutorial(LEVELS[75],'en'),/chain/i);
});
test('live DOM texts, screen-reader labels and language metadata toggle in both directions',()=>{
  const values=['BÜYÜLÜ BİR BULMACA MACERASI','Bölümler','Kaydırarak da oynayabilirsin · Duraklatmak için Ⅱ'];
  const nodes=values.map(nodeValue=>({nodeValue}));
  const aria={value:'Duraklat',getAttribute(){return this.value;},setAttribute(_,value){this.value=value;}};
  const doc={body:{},documentElement:{lang:'tr'},
    createTreeWalker:()=>{let index=0;return {nextNode:()=>nodes[index++]||null};},
    querySelectorAll:()=>[aria]};
  I18n.apply(doc,'en');
  assert.equal(nodes[0].nodeValue,'A MAGICAL PUZZLE ADVENTURE');
  assert.equal(nodes[1].nodeValue,'Levels');
  assert.match(nodes[2].nodeValue,/Moon-Slide/);
  assert.equal(aria.value,'Pause');
  assert.equal(doc.documentElement.lang,'en');
  I18n.apply(doc,'tr');
  assert.equal(nodes[0].nodeValue,values[0]);
  assert.equal(nodes[1].nodeValue,values[1]);
  assert.match(nodes[2].nodeValue,/Ay Kayışı/);
  assert.equal(aria.value,'Duraklat');
  assert.equal(doc.documentElement.lang,'tr');
});
test('late combo retry coaching is bilingual and does not change actual campaign goals',()=>{
  const difficult=LEVELS[43]; // 44: an observed novice-bot trouble spot.
  const before=JSON.stringify(difficult.objective);
  assert.match(I18n.coach(difficult,'tr'),/ardışık|peş peşe/i);
  assert.match(I18n.coach(difficult,'en'),/consecutive|back.to.back/i);
  assert.match(I18n.coach(LEVELS[0],'tr'),/Ay Kayışı/);
  assert.match(I18n.coach(difficult,'en',true),/seal|temple/i);
  assert.equal(JSON.stringify(difficult.objective),before);
});
test('English backup errors are understandable without changing legacy Turkish save validation',()=>{
  assert.match(I18n.backupError('Geçersiz yedek dosyası.','en'),/invalid|backup/i);
  assert.match(I18n.backupError('Bozuk bölüm kaydı.','en'),/corrupt|damaged/i);
  assert.equal(I18n.backupError('Bozuk bölüm kaydı.','tr'),'Bozuk bölüm kaydı.');
  assert.match(I18n.backupError('Unexpected token','en'),/backup|file/i);
});
test('Moon Prism trial and both objective labels have TR/EN voice-friendly names',()=>{
  for(const lang of ['tr','en']){
    assert.match(I18n.t('trial.moonBridge',lang),lang==='tr'?/Ay|Prizma/i:/moon|prism/i);
    assert.match(I18n.t('trial.prismSeal',lang),lang==='tr'?/Prizma/i:/prism/i);
    assert.match(I18n.t('trial.canvas',lang),lang==='tr'?/Ay Tapınağı/i:/Moon Temple/i);
  }
});
test('Moon Lantern objective has clear bilingual status and an actionable directional hint',()=>{
  const objective=MoonTrials.make('lantern-turn').objectives;
  const entries=MoonTrials.progress({prismsLit:1,lanternsLit:0,locksOpened:0},objective);
  assert.equal(I18n.trialProgress(entries,'en'),'Prism 1/1 · Lantern 0/1 · Lock 0/1');
  assert.equal(I18n.trialProgress(entries,'tr'),'Prizma 1/1 · Fener 0/1 · Kilit 0/1');
  assert.match(I18n.coach(null,'tr','lantern-turn'),/fener|yön|köşe/i);
  assert.match(I18n.coach(null,'en','lantern-turn'),/lantern|corner|turn/i);
  assert.equal(I18n.trialProgress([], 'en'),'');
});

test('four-seal Lantern Garden has bilingual directional coaching and readable goals',()=>{
  assert.match(I18n.t('trial.lanternBloom','tr'),/Fener|Bahçe/i);
  assert.match(I18n.t('trial.lanternBloom','en'),/Lantern|Garden/i);
  assert.match(I18n.coach(null,'tr','lantern-bloom'),/filiz|zincir/i);
  assert.match(I18n.coach(null,'en','lantern-bloom'),/sprout|chain/i);
  const progress=MoonTrials.progress({prismsLit:1,lanternsLit:1,bloomsGrown:2,locksOpened:1},MoonTrials.make('lantern-bloom').objectives);
  assert.match(I18n.trialProgress(progress,'en'),/Sprout 2\/2/);
});

test('Moon Mirror Echo announces all four seals and reflection order in Turkish and English',()=>{
  const trial=MoonTrials.make('mirror-echo');
  assert.equal(I18n.t('trial.mirrorEcho','tr'),'Ay Aynası Yankısı');
  assert.equal(I18n.t('trial.mirrorEcho','en'),'Moon Mirror Echo');
  const entries=MoonTrials.progress({prismsLit:1,mirrorsLit:1,bloomsGrown:0,locksOpened:0},trial.objectives);
  assert.equal(I18n.trialProgress(entries,'tr'),'Prizma 1/1 · Ayna 1/2 · Filiz 0/2 · Kilit 0/1');
  assert.equal(I18n.trialProgress(entries,'en'),'Prism 1/1 · Mirror 1/2 · Sprout 0/2 · Lock 0/1');
  assert.match(I18n.coach(null,'tr','mirror-echo'),/iki.*ayna|ayna.*iki/i);
  assert.match(I18n.coach(null,'en','mirror-echo'),/two.*mirror|mirror.*twice/i);
});

test('Moon Well speaks all four seals and explains two orthogonal beams in TR/EN',()=>{
  const trial=MoonTrials.make('moon-well');
  assert.equal(I18n.t('trial.moonWell','tr'),'Ay Işık Kuyusu');
  assert.equal(I18n.t('trial.moonWell','en'),'Moonlight Well');
  const entries=MoonTrials.progress({prismsLit:1,mirrorsLit:0,wellsCharged:0,locksOpened:0},trial.objectives);
  assert.equal(I18n.trialProgress(entries,'tr'),'Prizma 1/1 · Ayna 0/1 · Kuyu 0/1 · Kilit 0/1');
  assert.equal(I18n.trialProgress(entries,'en'),'Prism 1/1 · Mirror 0/1 · Well 0/1 · Lock 0/1');
  assert.match(I18n.coach(null,'tr','moon-well'),/yatay.*dikey|dikey.*yatay/i);
  assert.match(I18n.coach(null,'en','moon-well'),/horizontal.*vertical|vertical.*horizontal/i);
});

test('Moon Spring Chain has five independent spoken seals and an actionable dark-gate hint',()=>{
  const trial=MoonTrials.make('well-spring');
  assert.equal(I18n.t(trial.titleKey,'tr'),'Ay Kaynağı Zinciri');
  assert.equal(I18n.t(trial.titleKey,'en'),'Moon Spring Chain');
  const entries=MoonTrials.progress({prismsLit:1,mirrorsLit:1,wellsCharged:0,bloomsGrown:0,locksOpened:0},trial.objectives);
  assert.equal(I18n.trialProgress(entries,'tr'),'Prizma 1/1 · Ayna 1/1 · Kuyu 0/1 · Filiz 0/2 · Kilit 0/1');
  assert.equal(I18n.trialProgress(entries,'en'),'Prism 1/1 · Mirror 1/1 · Well 0/1 · Sprout 0/2 · Lock 0/1');
  assert.match(I18n.coach(null,'tr',trial.id),/karanlık.*kuyu.*ışığı|iki yönden/i);
  assert.match(I18n.coach(null,'en',trial.id),/dark well.*blocks|crossing beams/i);
  for(const language of ['tr','en']){
    assert.match(I18n.t('trial.archive',language),/\S/);
    assert.match(I18n.t('trial.wellGateCanvas',language),language==='tr'?/kuyu.*ışın/i:/well.*beam/i);
  }
});

test('Twin Moon Wells names two ordered optical gates in both languages without hiding five seals',()=>{
  const trial=MoonTrials.make('twin-well');
  assert.equal(I18n.t(trial.titleKey,'tr'),'Ay İkiz Kuyuları');
  assert.equal(I18n.t(trial.titleKey,'en'),'Twin Moon Wells');
  const seals=MoonTrials.progress({prismsLit:1,mirrorsLit:1,wellsCharged:1,bloomsGrown:1,locksOpened:0},trial.objectives);
  assert.equal(I18n.trialProgress(seals,'tr'),'Prizma 1/1 · Ayna 1/1 · Kuyu 1/2 · Filiz 1/2 · Kilit 0/1');
  assert.equal(I18n.trialProgress(seals,'en'),'Prism 1/1 · Mirror 1/1 · Well 1/2 · Sprout 1/2 · Lock 0/1');
  assert.match(I18n.coach(null,'tr',trial.id),/alt.*kuyu.*üst.*kuyu/i);
  assert.match(I18n.coach(null,'en',trial.id),/lower.*well.*upper.*well/i);
  assert.match(I18n.t('trial.twinWellCanvas','tr'),/iki.*kuyu.*sırayla/i);
  assert.match(I18n.t('trial.twinWellCanvas','en'),/two.*well.*sequence/i);
});

test('Frost Lantern Relay speaks six distinct seals and explains the ice-blocked lantern branch',()=>{
  const trial=MoonTrials.make('frost-relay');
  assert.equal(I18n.t(trial.titleKey,'tr'),'Ay Donuk Fener Rölesi');
  assert.equal(I18n.t(trial.titleKey,'en'),'Frost Lantern Relay');
  const seals=MoonTrials.progress({prismsLit:1,mirrorsLit:1,lanternsLit:1,wellsCharged:1,bloomsGrown:1,locksOpened:0},trial.objectives);
  assert.equal(I18n.trialProgress(seals,'tr'),'Prizma 1/1 · Ayna 1/1 · Fener 1/1 · Kuyu 1/2 · Filiz 1/2 · Kilit 0/1');
  assert.equal(I18n.trialProgress(seals,'en'),'Prism 1/1 · Mirror 1/1 · Lantern 1/1 · Well 1/2 · Sprout 1/2 · Lock 0/1');
  assert.match(I18n.coach(null,'tr',trial.id),/fener.*buz.*üst.*kuyu/i);
  assert.match(I18n.coach(null,'en',trial.id),/lantern.*ice.*upper.*well/i);
  assert.match(I18n.t('trial.frostRelayCanvas','tr'),/buz.*fener.*kuyu/i);
  assert.match(I18n.t('trial.frostRelayCanvas','en'),/ice.*lantern.*well/i);
});

test('four difficult combo stages expose the current chain; level 91 retains its long-lines goal',()=>{
  for(const id of [44,58,79,86]){
    const stage=LEVELS[id-1];
    assert.equal(stage.objective.type,'combo');
    assert.match(I18n.coach(stage,'tr'),/seri|peş peşe|ardışık/i);
    assert.match(I18n.coach(stage,'en'),/streak|consecutive|back.to.back/i);
  }
  assert.equal(LEVELS[90].objective.type,'lines');
  assert.match(I18n.coach(LEVELS[90],'tr'),/satır/i);
  assert.match(I18n.coach(LEVELS[90],'en'),/lines/i);
  assert.equal(I18n.comboStatus({maxCombo:1,combo:-1},2,'tr'),'En iyi combo 1/2 · Seri 0 satır');
  assert.equal(I18n.comboStatus({maxCombo:1,combo:1},2,'en'),'Best combo 1/2 · Clear streak 2 rows');
  assert.equal(I18n.comboStatus({maxCombo:2,combo:2},2,'tr'),'En iyi combo 2/2 · Seri 3 satır');
});

test('level 91 long-run HUD exposes remaining rows and tower risk in both languages',()=>{
  const stage=LEVELS[90];
  assert.equal(stage.objective.type,'lines');assert.equal(stage.objective.target,12);
  const board=Array.from({length:20},()=>Array(10).fill(null));
  board[6][4]='O'; // a narrow but dangerously tall 14-cell pile
  assert.equal(I18n.linesStatus({lines:4,board},12,'tr'),'Satır 4/12 · Kalan 8 · Kule 14/20 · Dikkat');
  assert.equal(I18n.linesStatus({lines:4,board},12,'en'),'Lines 4/12 · Remaining 8 · Stack 14/20 · Caution');
  board[6][4]=null;board[17][2]='O';
  assert.equal(I18n.linesStatus({lines:11,board},12,'tr'),'Satır 11/12 · Kalan 1 · Kule 3/20');
  assert.equal(I18n.linesStatus({lines:11,board},12,'en'),'Lines 11/12 · Remaining 1 · Stack 3/20');
});
