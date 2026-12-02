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
  assert.equal(Pronunciation.speakLocal('en','ZZZINVALID',synth,Utterance),false);
});

test('Android offline TTS uses a real native bridge when locally installed, never a network voice',()=>{
  const called=[];
  const native={speakWord:(lang,word)=>{called.push([lang,word]);return true;}};
  assert.equal(Pronunciation.speakNative('en','CAT',native),true);
  assert.deepEqual(called,[['en','CAT']]);
  assert.equal(Pronunciation.speakNative('tr','GÜNEŞ',native),true);
  assert.equal(Pronunciation.speakNative('en','ZZZINVALID',native),false,'only verified offline vocabulary may speak');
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

test('local TTS preparation and absent installed voices have distinct, fail-closed offline statuses',()=>{
  const Pron=Pronunciation;
  assert.equal(Pron.voiceStatus('en',{speechStatus:()=> 'loading'}),'loading');
  assert.equal(Pron.voiceStatus('tr',{speechStatus:()=> 'ready'}),'ready');
  assert.equal(Pron.voiceStatus('tr',{speechStatus:()=> 'unavailable'}),'unavailable');
  assert.equal(Pron.voiceStatus('en',{speechStatus:()=> 'remote'}),'unavailable','never trust an unknown Android status');
  assert.equal(Pron.voiceStatus('en',{speechStatus:()=>{throw Error('disconnected');}}),'unavailable');
  assert.equal(Pron.voiceStatus('en',{}),'unsupported');
  assert.equal(Pron.voiceStatus('xx',{speechStatus:()=> 'ready'}),'unavailable');
  const fs=require('node:fs'),path=require('node:path');
  const native=fs.readFileSync(path.join(__dirname,'../app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt'),'utf8');
  assert.match(native,/@JavascriptInterface\s+fun speechStatus\(language: String\): String/,'a real Android bridge must describe its installed voice state');
  assert.match(native,/isNetworkConnectionRequired/,'native readiness must remain device-only');
  assert.match(native,/isLanguageAvailable\(it\.locale\)/,'English US offline voices should still work on devices without a UK voice');
  assert.match(native,/TextToSpeech\.SUCCESS/,'native speech must check whether speak was accepted');
});

test('Android playback completion and failure are separate from accepted speech requests',()=>{
  assert.equal(Pronunciation.playbackStatus({speechPlaybackStatus:()=> 'pending'}),'pending');
  assert.equal(Pronunciation.playbackStatus({speechPlaybackStatus:()=> 'speaking'}),'speaking');
  assert.equal(Pronunciation.playbackStatus({speechPlaybackStatus:()=> 'done'}),'done');
  assert.equal(Pronunciation.playbackStatus({speechPlaybackStatus:()=> 'failed'}),'failed');
  assert.equal(Pronunciation.playbackStatus({speechPlaybackStatus:()=> 'unknown'}),'failed','never announce success for an unrecognized native response');
  assert.equal(Pronunciation.playbackStatus({speechPlaybackStatus:()=>{throw Error('engine died');}}),'failed');
  assert.equal(Pronunciation.playbackStatus({}),'unsupported');
  const fs=require('node:fs'),path=require('node:path');
  const native=fs.readFileSync(path.join(__dirname,'../app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt'),'utf8');
  assert.match(native,/UtteranceProgressListener/,'native audio output must report asynchronous progress');
  assert.match(native,/@JavascriptInterface\s+fun speechPlaybackStatus\(\): String/);
  assert.match(native,/override fun onError\(/,'audio callback failure must not silently claim sound');
});

test('native TR/EN speech terminal status cannot be undone by reordered Android callbacks',()=>{
  const fs=require('node:fs'),path=require('node:path');
  const native=fs.readFileSync(path.join(__dirname,'../app/src/main/java/com/uysalayhan/kristalkralligi/MainActivity.kt'),'utf8');
  assert.match(native,/utteranceId == speechRequestId && speechPlayback == "pending"/,
    'an onStart callback arriving after completion must not erase the terminal status');
  assert.match(native,/utteranceId == speechRequestId && speechPlayback != "failed"/,
    'onDone arriving after a failure must never falsely report a played word');
  assert.match(native,/@Volatile private var speechPlayback/,'JavaScript polls the asynchronous terminal state');
  assert.match(native,/!it\.isNetworkConnectionRequired/,'terminal-state improvements must not enable cloud voices');
});


test('extended catalog supports real local TTS without inventing IPA',()=>{
  assert.equal(Pronunciation.guide('en','BANANA'),null);
  const calls=[];const native={speakWord:(lang,word)=>{calls.push([lang,word]);return true;}};
  assert.equal(Pronunciation.speakNative('en','BANANA',native),true);
  assert.equal(Pronunciation.speakNative('tr','MUZ',native),true);
  assert.deepEqual(calls,[['en','BANANA'],['tr','MUZ']]);
  assert.equal(Pronunciation.speakNative('en','ZZZINVALID',native),false);
  class U{constructor(text){this.text=text;}}
  assert.equal(Pronunciation.speakLocal('en','BANANA',{getVoices:()=>[{lang:'en-US',localService:false}],speak:()=>assert.fail('remote voice')},U),false);
});
