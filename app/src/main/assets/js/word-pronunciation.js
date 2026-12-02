/* Text-first IPA/syllable hints; optional device-local TTS only, no downloads. */
(function(root,factory){const words=typeof module==='object'&&module.exports?require('./word-rain.js'):root.CrystalWordRain;const api=factory(words);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalWordPronunciation=api;})(typeof globalThis!=='undefined'?globalThis:this,function(Words){
  'use strict';
  // Curated reading aids, not a general pronunciation/transliteration algorithm.
  const HINTS={
    en:{CAT:'/kæt/',SUN:'/sʌn/',DOG:'/dɒɡ/',BOOK:'/bʊk/',TREE:'/triː/',MOON:'/muːn/',
      APPLE:'/ˈæp.əl/',WATER:'/ˈwɔː.tə/',LIGHT:'/laɪt/',BREAD:'/bred/',HOUSE:'/haʊs/',
      RIVER:'/ˈrɪv.ə/',GARDEN:'/ˈɡɑː.dən/',FLOWER:'/ˈflaʊ.ə/',ORANGE:'/ˈɒr.ɪndʒ/'},
    tr:{BAL:'BAL',KAR:'KAR',GÜL:'GÜL',ELMA:'EL-MA',KEDİ:'KE-Dİ',MASA:'MA-SA',
      KİTAP:'Kİ-TAP',KALEM:'KA-LEM',GÜNEŞ:'GÜ-NEŞ',DENİZ:'DE-NİZ',BULUT:'BU-LUT',
      YAPRAK:'YAP-RAK',BAHÇE:'BAH-ÇE',YAĞMUR:'YAĞ-MUR',KELEBEK:'KE-LE-BEK'}
  };
  function guide(language,word){return HINTS[language]?.[word]||null;}
  function knownWord(language,word){return Boolean(Words?.EXTENDED_PACKS?.[language]?.some(pack=>pack.some(entry=>entry.word===word)));}
  function speakNative(language,word,bridge){
    if(!knownWord(language,word)||typeof bridge?.speakWord!=='function')return false;
    try{return bridge.speakWord(language,word)===true;}
    catch(_){return false;}
  }
  function voiceStatus(language,bridge){
    if(language!=='tr'&&language!=='en')return 'unavailable';
    if(typeof bridge?.speechStatus!=='function')return 'unsupported';
    try{
      const status=bridge.speechStatus(language);
      return status==='loading'||status==='ready'?status:'unavailable';
    }catch(_){return 'unavailable';}
  }
  function playbackStatus(bridge){
    if(typeof bridge?.speechPlaybackStatus!=='function')return 'unsupported';
    try{
      const result=bridge.speechPlaybackStatus();
      return ['pending','speaking','done'].includes(result)?result:'failed';
    }catch(_){return 'failed';}
  }
  function speakLocal(language,word,synth,Utterance){
    if(!knownWord(language,word)||!synth||typeof synth.getVoices!=='function'||typeof synth.speak!=='function'||typeof Utterance!=='function')return false;
    const voice=synth.getVoices().find(v=>v.localService===true&&typeof v.lang==='string'&&v.lang.toLowerCase().startsWith(language+'-'));
    if(!voice)return false; // Some engines silently fetch remote voices. Never invoke them.
    try{
      const utterance=new Utterance(word.toLocaleLowerCase(language==='tr'?'tr-TR':'en-GB'));
      utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.82;
      synth.cancel?.();synth.speak(utterance);return true;
    }catch(_){return false;}
  }
  return {guide,speakLocal,speakNative,voiceStatus,playbackStatus};
});
