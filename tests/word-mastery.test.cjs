const {test}=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');
const Mastery=require('../app/src/main/assets/js/word-mastery.js');

const DAY=24*60*60*1000;
const t0=Date.UTC(2026,11,1,8);

test('SRS is explicitly opt-in, starts after a real completion and is language-independent',()=>{
  const m=Mastery.create();
  assert.equal(m.getSummary('en',t0).total,250);
  assert.equal(m.getSummary('tr',t0).total,250);
  assert.equal(m.study('en','CAT',t0),false,'default-off must not collect learning history');
  assert.equal(m.getSummary('en',t0).learned,0);
  m.setEnabled(true);
  assert.equal(m.study('en','CAT',t0),true);
  assert.equal(m.study('en','CAT',t0+1),false,'replaying a stage must not skip due-date checks');
  assert.equal(m.getDue('en',t0+DAY-1).length,0);
  assert.equal(m.getDue('en',t0+DAY)[0].word,'CAT');
  assert.equal(m.getSummary('tr',t0+DAY).due,0,'Turkish practice is independent');
  assert.equal(m.getSummary('en',t0+DAY).stages[0].learned,1);
  assert.equal(m.getSummary('en',t0+DAY).stages[0].due,1);
});

test('real day gaps grow 1, 3, 7, 14, 30; early reviews, time rewind and repeats never speed up time',()=>{
  const m=Mastery.create();m.setEnabled(true);
  assert.equal(m.study('tr','KELEBEK',t0),true);
  let due=t0+DAY;
  assert.equal(m.review('tr','KELEBEK',due-1),false);
  for(const [level,days] of [[2,3],[3,7],[4,14],[5,30],[5,30]]){
    assert.equal(m.review('tr','KELEBEK',due),true);
    const record=m.toCheckpoint().records.tr.KELEBEK;
    assert.equal(record.level,level);
    assert.equal(record.dueAt,due+days*DAY);
    assert.equal(m.review('tr','KELEBEK',due-DAY),false,'old clock cannot advance a review');
    due+=days*DAY;
  }
  assert.equal(m.getSummary('tr',due).mastered,1);
  assert.equal(m.getSummary('tr',due).due,1);
  m.setEnabled(false);
  assert.equal(m.review('tr','KELEBEK',due),false,'opt-out must immediately stop SRS writes');
  assert.equal(m.toCheckpoint().records.tr.KELEBEK.level,5);
});

test('mastery saves round-trip deterministically without affecting falling-letter, campaign or review records',()=>{
  const m=Mastery.create();m.setEnabled(true);
  for(const language of ['en','tr'])for(const {word} of Words.PACKS[language][0])assert.equal(m.study(language,word,t0),true);
  const saved=JSON.parse(JSON.stringify(m.toCheckpoint()));
  const restored=Mastery.fromCheckpoint(saved);
  assert.deepEqual(restored.toCheckpoint(),saved);
  assert.equal(restored.getDue('en',t0+DAY).length,3);
  assert.equal(restored.getSummary('en',t0+DAY).stages[0].learned,3);
  assert.equal(restored.getSummary('en',t0+DAY).stages[4].learned,0);
  assert.equal(restored.review('en','CAT',t0+DAY),true);
  assert.equal(saved.records.en.CAT.level,1,'a restored schedule may not alias input JSON');
});

test('negative: invalid words, timestamps, forged tiers and malformed SRS records are rejected',()=>{
  const m=Mastery.create();m.setEnabled(true);
  assert.equal(m.study('en','KELEBEK',t0),false);
  assert.equal(m.study('de','CAT',t0),false);
  assert.equal(m.study('en','CAT',-1),false);
  assert.equal(m.study('en','CAT',t0),true);
  assert.equal(m.review('en','DOG',t0+DAY),false);
  const cp=m.toCheckpoint();
  for(const broken of [
    {...cp,version:2},{...cp,enabled:1},
    {...cp,records:{en:{CAT:{level:99,lastAt:t0,dueAt:t0+DAY}},tr:{}}},
    {...cp,records:{en:{ZZZINVALID:cp.records.en.CAT},tr:{}}},
    {...cp,records:{en:{CAT:{...cp.records.en.CAT,dueAt:t0-1}},tr:{}}},
    {...cp,records:{en:{CAT:{...cp.records.en.CAT,lastAt:NaN}},tr:{}}},
    {...cp,records:{en:[],tr:{}}},
  ])assert.throws(()=>Mastery.fromCheckpoint(broken),/mastery/i);
});

test('offline daily learning quests and badges come from verified SRS milestones without campaign rewards',()=>{
  const m=Mastery.create();m.setEnabled(true);
  const first=m.getGarden('en',t0);
  assert.equal(first.quests.length,2);
  assert.equal(first.quests[0].progress,0);
  assert.equal(first.badges.filter(b=>b.unlocked).length,0);
  assert.equal(m.study('en','CAT',t0),true);
  assert.equal(m.study('en','SUN',t0+1000),true);
  const learned=m.getGarden('en',t0+2000);
  assert.equal(learned.quests[0].progress,2);
  assert.equal(learned.quests[0].complete,true);
  assert.equal(learned.badges.find(b=>b.id==='first').unlocked,true);
  assert.equal(learned.badges.find(b=>b.id==='three').unlocked,false);
  assert.equal(m.study('en','DOG',t0+3000),true);
  assert.equal(m.getGarden('en',t0+4000).badges.find(b=>b.id==='three').unlocked,true);
  assert.equal(m.getGarden('tr',t0+4000).quests[0].progress,0,'daily quests are language-specific');
  assert.equal(m.getGarden('en',t0+DAY).quests[0].progress,0,'the following day resets the daily counter');
  assert.equal(m.review('en','CAT',t0+DAY),true);
  assert.equal(m.getGarden('en',t0+DAY).quests[1].progress,1);
  assert.equal(m.getGarden('en',t0+DAY).badges.find(b=>b.id==='firstReview').unlocked,true);
  m.setEnabled(false);
  assert.equal(m.getGarden('en',t0+DAY).quests.some(q=>q.complete),false,'opt-out disables active daily quests');
});

test('daily quests reject invalid time and never claim progress from future or early repetitions',()=>{
  const m=Mastery.create();m.setEnabled(true);
  assert.throws(()=>m.getGarden('en',-1),/invalid/i);
  assert.throws(()=>m.getGarden('de',t0),/invalid/i);
  assert.equal(m.study('en','CAT',t0+DAY),true);
  assert.equal(m.getGarden('en',t0).quests[0].progress,0,'future study cannot be credited in an earlier day');
  assert.equal(m.review('en','CAT',t0+DAY+1),false);
  assert.equal(m.getGarden('en',t0+DAY).quests[1].progress,0,'premature review cannot satisfy a quest');
});

test('offline memory garden announces only the next genuine due word without exposing new locked words',()=>{
  const m=Mastery.create();
  assert.equal(m.getNextReview('en',t0),null,'optional memory must stay silent before opt-in');
  m.setEnabled(true);
  assert.equal(m.getNextReview('en',t0),null,'no lesson completion means no repeat deadline');
  assert.equal(m.study('en','SUN',t0+3600000),true);
  assert.equal(m.study('en','CAT',t0),true);
  assert.deepEqual(m.getNextReview('en',t0+2*3600000),{word:'CAT',stage:1,dueAt:t0+DAY,remainingHours:22});
  assert.equal(m.getNextReview('en',t0+DAY).remainingHours,0);
  assert.equal(m.getNextReview('tr',t0+DAY),null,'independent language starts empty');
  assert.equal(m.review('en','CAT',t0+DAY),true);
  assert.equal(m.getNextReview('en',t0+DAY).word,'SUN','next review must respect real earliest due time');
  m.setEnabled(false);
  assert.equal(m.getNextReview('en',t0+DAY),null,'opt-out suppresses reminders but preserves records');
  assert.throws(()=>m.getNextReview('en',-1),/invalid/i);
  assert.throws(()=>m.getNextReview('xx',t0),/invalid/i);
});
