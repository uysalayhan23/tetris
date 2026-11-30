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
