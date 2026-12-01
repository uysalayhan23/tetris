const {test}=require('node:test');
const assert=require('node:assert/strict');
const Words=require('../app/src/main/assets/js/word-rain.js');
const Pronunciation=require('../app/src/main/assets/js/word-pronunciation.js');

test('every one of 30 offline vocabulary entries has a deterministic, accent-preserving text pronunciation aid',()=>{
  for(const lang of ['en','tr'])for(const stage of Words.PACKS[lang])for(const {word} of stage){
    const hint=Pronunciation.guide(lang,word);
    assert.match(hint,/\S/,`missing ${lang} ${word}`);
    assert.doesNotMatch(hint,/https?:|<script|undefined/i);
  }
  assert.match(Pronunciation.guide('en','CAT'),/kæt/);
  assert.match(Pronunciation.guide('tr','KELEBEK'),/KE-LE-BEK/);
  assert.match(Pronunciation.guide('tr','GÜNEŞ'),/GÜ-NEŞ/);
  assert.equal(Pronunciation.guide('en','BANANA'),null,'unverified free-form words cannot invent pronunciation');
});

test('offline optional speech chooses only a verified local native voice, otherwise falls back to accessible written guidance',()=>{
  const synth={getVoices:()=>[
    {name:'Remote English',lang:'en-US',localService:false},
    {name:'Local Turkish',lang:'tr-TR',localService:true},
    {name:'Local English',lang:'en-GB',localService:true}
  ],speak:utterance=>{synth.last=utterance;},cancel:()=>{synth.cancelled=true;}};
  class Utterance{constructor(text){this.text=text;}}
  assert.equal(Pronunciation.speakLocal('en','CAT',synth,Utterance),true);
  assert.equal(synth.last.voice.name,'Local English');
  assert.equal(synth.last.lang,'en-GB');
  assert.equal(synth.last.text,'cat');
  assert.equal(Pronunciation.speakLocal('tr','GÜNEŞ',synth,Utterance),true);
  assert.equal(synth.last.voice.name,'Local Turkish');
  assert.equal(Pronunciation.speakLocal('en','CAT',{getVoices:()=>[{lang:'en-US',localService:false}],speak:()=>assert.fail('network voice used')},Utterance),false);
  assert.equal(Pronunciation.speakLocal('en','CAT',null,null),false);
  assert.equal(Pronunciation.speakLocal('en','BANANA',synth,Utterance),false);
});
