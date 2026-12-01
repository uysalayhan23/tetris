const test=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');
const Mastery=require('../app/src/main/assets/js/word-mastery.js');
const Backup=require('../app/src/main/assets/js/word-learning-backup.js');

const t0=Date.UTC(2026,11,1,8);
const KEYS=['crystal-word-rain-v1','crystal-word-mastery-v1','crystal-word-review-v1'];
const JOURNAL='crystal-word-import-journal-v1';
const clone=x=>JSON.parse(JSON.stringify(x));
function sample(){
  const progress={version:1,language:'en',unlocked:{en:1,tr:1},sessions:{
    en:Words.create({language:'en',seed:77}).toCheckpoint(),
    tr:Words.create({language:'tr',seed:17}).toCheckpoint()}};
  const memory=Mastery.create();memory.setEnabled(true);
  assert.equal(memory.study('en','CAT',t0),true);
  assert.equal(memory.study('tr','BAL',t0),true);
  const review={version:1,language:'en',word:'CAT',stage:1,
    checkpoint:Words.create({language:'en',stage:1,practiceWord:'CAT',seed:9}).toCheckpoint()};
  return {progress,mastery:memory.toCheckpoint(),review};
}
function storage(initial={}){
  const data=new Map(Object.entries(initial));let failKey=null;
  return {data,getItem:k=>data.get(k)||null,setItem(k,value){if(k===failKey){failKey=null;throw new Error('quota');}data.set(k,String(value));},
    removeItem:k=>data.delete(k),failOnce:k=>{failKey=k;}};
}

test('a genuine Twin Moon Bloom keeps its earned score across v1/v2 Word Rain-SRS archives without a forged bonus field',()=>{
  const game=Words.create({language:'en',stage:1,queue:['T','A','C','C','A','C','C','T','C']});
  const drop=lane=>{while(game.getState().active.x!==lane)assert.equal(game.move(Math.sign(lane-game.getState().active.x)),true);return game.hardDrop();};
  for(const lane of [0,0,1,1,1,2,2])drop(lane);
  drop(1);drop(2);
  const event=drop(0);
  assert.equal(event.forkBonus,75);
  const fixture=sample();
  fixture.progress.sessions.en=game.toCheckpoint();
  assert.equal(Object.hasOwn(fixture.progress.sessions.en.lastEvent,'forkBonus'),false);
  const legacy=JSON.stringify({format:Backup.FORMAT,version:1,learning:fixture});
  const v1=Backup.parse(legacy);
  assert.equal(v1.progress.sessions.en.score,375);
  const v2=Backup.create(v1);
  assert.deepEqual(Backup.parse(v2),v1);
  assert.equal(Backup.parse(v2).progress.sessions.en.lastEvent.orientation,'cross');
  const forged=clone(v1);forged.progress.sessions.en.lastEvent.forkBonus=75;
  assert.throws(()=>Backup.create(forged),/backup/i,'an inserted celebration cannot mint another learning record');
});

test('separate versioned Word Rain backup round-trips lessons, SRS and a real paused review',()=>{
  const original=sample();
  const json=Backup.create(original);
  const data=JSON.parse(json);
  assert.equal(data.format,'crystal-word-learning');assert.equal(data.version,2);
  assert.match(data.integrity,/^fnv1a32:[0-9a-f]{8}$/);
  assert.ok(json.length<Backup.MAX_LENGTH);
  assert.deepEqual(Backup.parse(json),original);
  const copy=Backup.parse(json);
  copy.progress.sessions.en.board[0][0]='C';
  assert.equal(original.progress.sessions.en.board[0][0],null,'backup reader may never alias the live board');
  assert.equal(copy.review.checkpoint.practiceWord,'CAT');
});

test('negative: invalid format, foreign campaign data, extra fields and forged word/SRS/review state are rejected atomically',()=>{
  const fixture=sample(),good=JSON.parse(Backup.create(fixture));
  for(const broken of [
    {...good,format:'crystal-kingdom'},
    {...good,version:3},
    {...good,extra:{coins:9000}},
    {...good,learning:{...good.learning,coins:200}},
    {...good,learning:{...good.learning,progress:{...fixture.progress,unlocked:{en:6,tr:1}}}},
    {...good,learning:{...good.learning,progress:{...fixture.progress,sessions:{en:{...fixture.progress.sessions.en,language:'tr'},tr:null}}}},
    {...good,learning:{...good.learning,progress:{...fixture.progress,sessions:{en:{...fixture.progress.sessions.en,practiceWord:'CAT'},tr:null}}}},
    {...good,learning:{...good.learning,mastery:{...fixture.mastery,records:{en:{CAT:{level:9,lastAt:t0,dueAt:t0}},tr:{}}}}},
    {...good,learning:{...good.learning,review:{...fixture.review,word:'DOG'}}},
    {...good,learning:{...good.learning,review:{...fixture.review,checkpoint:{...fixture.review.checkpoint,status:'won'}}}},
  ])assert.throws(()=>Backup.parse(JSON.stringify(broken)),/backup/i);
  assert.throws(()=>Backup.parse('x'.repeat(Backup.MAX_LENGTH+1)),/backup/i);
  assert.throws(()=>Backup.parse(JSON.stringify({format:'crystal-kingdom',state:{version:1}})),/backup/i);
});

test('v2 integrity rejects silent valid-looking edits while still accepting every supported v1 learning archive',()=>{
  const old=sample();
  const legacy=JSON.stringify({format:'crystal-word-learning',version:1,learning:old});
  assert.deepEqual(Backup.parse(legacy),old,'v1 SAF files created before this update must remain readable');
  const upgraded=JSON.parse(Backup.create(Backup.parse(legacy)));
  assert.equal(upgraded.version,2);
  assert.match(upgraded.integrity,/^fnv1a32:[0-9a-f]{8}$/);
  assert.deepEqual(Backup.parse(JSON.stringify(upgraded)),old);
  const altered=clone(upgraded);altered.learning.progress.language='tr';
  assert.throws(()=>Backup.parse(JSON.stringify(altered)),/backup/i,'a syntactically valid edit must fail integrity');
  for(const invalid of [
    {...upgraded,integrity:'fnv1a32:00000000'},
    {...upgraded,integrity:'none'},
    {...upgraded,integrity:undefined},
    {...upgraded,version:1},
    {...upgraded,version:99}
  ])assert.throws(()=>Backup.parse(JSON.stringify(invalid)),/backup/i);
  assert.equal(Backup.VERSION,2);
});

test('old v2 archives remain byte-canonical without optional relay fields; new relay snapshots migrate safely',()=>{
  const old=sample();
  const previousVersionFile=Backup.create(old);
  assert.equal(JSON.parse(previousVersionFile).version,2);
  assert.equal(Object.hasOwn(old.progress.sessions.en,'weaveRelay'),false);
  assert.deepEqual(Backup.parse(previousVersionFile),old,'previous checksum must remain valid after adding relay support');
  const newLearn=sample(),cp=newLearn.progress.sessions.en;
  cp.wordsSolved=1;cp.bombsEarned=3;cp.bombsUsed=3;cp.weaveRelay='SUN';
  cp.queue=['S','U','N'];cp.active={kind:'letter',value:'S',x:3,y:0};
  newLearn.progress.sessions.en=cp;
  const roundTrip=Backup.parse(Backup.create(newLearn));
  assert.equal(roundTrip.progress.sessions.en.weaveRelay,'SUN','an unfinished relay can survive a v2 SAF export');
  const mismatch=clone(cp);mismatch.weaveRelay='DOG';
  newLearn.progress.sessions.en=mismatch;
  assert.throws(()=>Backup.create(newLearn),/backup/i,'a relay cannot be smuggled into a foreign lesson');
});

test('v1 and v2 offline archives transport a pending Moon Weave Gate without changing older checksums',()=>{
  const old=sample(),unchanged=Backup.create(old);
  assert.equal(Object.hasOwn(old.progress.sessions.en,'weaveBridge'),false);
  assert.deepEqual(Backup.parse(unchanged),old);
  const pending=sample(),cp=pending.progress.sessions.en;
  cp.wordsSolved=2;cp.bombsEarned=3;cp.bombsUsed=3;cp.combo=2;cp.bestCombo=2;
  cp.weaveBridge='DOG';cp.active={kind:'letter',value:'G',x:3,y:0};cp.queue=['O','D'];
  pending.progress.sessions.en=cp;
  const v1=JSON.stringify({format:Backup.FORMAT,version:1,learning:pending});
  assert.equal(Backup.parse(v1).progress.sessions.en.weaveBridge,'DOG');
  const v2=Backup.create(Backup.parse(v1));
  assert.equal(Backup.parse(v2).progress.sessions.en.weaveBridge,'DOG');
  const s=storage({'crystal-kingdom-save-v1':'priceless campaign'});
  assert.equal(Backup.install(s,Backup.parse(v2)),true);
  assert.equal(JSON.parse(s.data.get(KEYS[0])).sessions.en.weaveBridge,'DOG');
  assert.equal(s.data.get('crystal-kingdom-save-v1'),'priceless campaign');
  const tampered=clone(pending);tampered.progress.sessions.en.weaveBridge='SUN';
  assert.throws(()=>Backup.create(tampered),/backup/i);
});

test('oversized previous private learning records cannot strand an unrecoverable import journal',()=>{
  const tooLarge='x'.repeat(Backup.MAX_LENGTH+1);
  const original={'crystal-kingdom-save-v1':'untouched',[KEYS[0]]:tooLarge,[KEYS[1]]:'old mastery'};
  const s=storage(original);
  assert.throws(()=>Backup.install(s,Backup.parse(Backup.create(sample()))),/backup/i);
  assert.equal(s.data.get(KEYS[0]),tooLarge);
  assert.equal(s.data.get(KEYS[1]),'old mastery');
  assert.equal(s.data.has(JOURNAL),false,'reject before writing a journal that cannot be recovered');
  assert.equal(s.data.get('crystal-kingdom-save-v1'),'untouched');
});

test('negative: mastery belonging to an unplayed locked stage cannot be imported',()=>{
  const fixture=sample(),m=Mastery.fromCheckpoint(fixture.mastery);
  assert.equal(m.study('en','GARDEN',t0),true);
  fixture.mastery=m.toCheckpoint();
  assert.throws(()=>Backup.create(fixture),/backup/i);
});

test('confirmed import writes only three optional learning records and never campaign rewards',()=>{
  const fixture=sample(),s=storage({'crystal-kingdom-save-v1':'campaign marker',
    'crystal-kingdom-active-v1':'active campaign marker'});
  assert.equal(Backup.install(s,Backup.parse(Backup.create(fixture))),true);
  assert.equal(s.data.get('crystal-kingdom-save-v1'),'campaign marker');
  assert.equal(s.data.get('crystal-kingdom-active-v1'),'active campaign marker');
  assert.equal(s.data.has(JOURNAL),false);
  assert.equal(JSON.parse(s.data.get(KEYS[0])).sessions.en.language,'en');
  assert.equal(JSON.parse(s.data.get(KEYS[1])).records.tr.BAL.level,1);
  assert.equal(JSON.parse(s.data.get(KEYS[2])).checkpoint.practiceWord,'CAT');
});

test('import storage failure restores all previous slots, and restart recovers interrupted write-ahead journal',()=>{
  const prior={};for(const key of KEYS)prior[key]=`old:${key}`;
  const s=storage({...prior,'crystal-kingdom-save-v1':'untouched'});
  s.failOnce(KEYS[1]);
  assert.throws(()=>Backup.install(s,Backup.parse(Backup.create(sample()))),/backup/i);
  for(const key of KEYS)assert.equal(s.data.get(key),prior[key]);
  assert.equal(s.data.has(JOURNAL),false);
  const journal={version:1,previous:prior};
  s.data.set(JOURNAL,JSON.stringify(journal));s.data.set(KEYS[0],'half-imported-progress');
  assert.equal(Backup.recover(s),true);
  for(const key of KEYS)assert.equal(s.data.get(key),prior[key]);
  assert.equal(s.data.has(JOURNAL),false);
  assert.equal(s.data.get('crystal-kingdom-save-v1'),'untouched');
  assert.equal(Backup.recover(s),false);
});

test('empty and opt-out histories remain private, valid and exportable without campaign data',()=>{
  const p={version:1,language:'tr',unlocked:{en:1,tr:1},sessions:{en:null,tr:null}};
  const fixture={progress:p,mastery:Mastery.create().toCheckpoint(),review:null};
  assert.deepEqual(Backup.parse(Backup.create(fixture)),fixture);
  const s=storage();Backup.install(s,fixture);
  assert.equal(s.data.has(KEYS[2]),false,'no pending review means no leftover private practice');
  assert.equal(JSON.parse(s.data.get(KEYS[1])).enabled,false);
});
