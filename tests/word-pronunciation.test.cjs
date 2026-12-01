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

test('Android offline TTS uses a real native bridge when locally installed, never a network voice',()=>{
  const called=[];
  const native={speakWord:(lang,word)=>{called.push([lang,word]);return true;}};
  assert.equal(Pronunciation.speakNative('en','CAT',native),true);
  assert.deepEqual(called,[['en','CAT']]);
  assert.equal(Pronunciation.speakNative('tr','GÜNEŞ',native),true);
  assert.equal(Pronunciation.speakNative('en','BANANA',native),false,'only verified offline vocabulary may speak');
  assert.equal(Pronunciation.speakNative('en','CAT',null),false);
  assert.equal(Pronunciation.speakNative('en','CAT',{speakWord:()=>{throw Error('unavailable');}}),false);
});

test('Android native bridge declares local-only TextToSpeech, validates short words and shuts down safely',()=>{
  const fs=require('node:fs');const path=require('node:path');
  const file=fs.readFileSync(path.join(__dirname,'../app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt'),'utf8');
  assert.match(file,/import android\.speech\.tts\.TextToSpeech/);
  assert.match(file,/@JavascriptInterface\s+fun speakWord\(language: String, word: String\): Boolean/);
  assert.match(file,/isNetworkConnectionRequired/,'never speak using a network TTS voice');
  assert.match(file,/word\.length\s*>\s*20|word\.length\s*!in\s*2\.\.20/);
  assert.match(file,/speech\?\.shutdown\(\)/,'destroy native TTS cleanly with WebView');
});
