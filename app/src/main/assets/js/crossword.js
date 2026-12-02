/* Connected fill-in crossword, cw-v1. FreeDict data: see licenses/freedict-NOTICE.txt. */
(function(root,factory){const hunt=typeof module==='object'&&module.exports?require('./word-search.js'):root.CrystalWordSearch;const api=factory(hunt);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalCrossword=api;})(globalThis,function(Hunt){
'use strict';
const VERSION='cw-v1',difficulties=Object.freeze(['easy','medium','hard','expert']);
const PAIRS=`CIRCUS SİRK
WORM SOLUCAN
BREATHE SOLUMAK
NEXT SONRA
ASK SORMAK
SURNAME SOYADI
COLD SOĞUK
TELL SÖYLEMEK
WORD SÖZCÜK
PHEASANT SÜLÜN
HOT SICAK
CALENDAR TAKVİM
CEILING TAVAN
CARRY TAŞIMAK
AGAIN TEKRAR
SWEAT TER
THANKS TEŞEKKÜR
COLLECT TOPLAMAK
BRONZE TUNÇ
SALTY TUZLU
CEREMONY TÖREN
HORIZON UFUK
HOPE UMUT
FORGET UNUTMAK
SLEEP UYUMAK
DISTANT UZAK
FLY UÇMAK
BARREL VARİL
ARRIVAL VARIŞ
GIVE VERMEK
COMMA VİRGÜL
VOLCANO VOLKAN
SOON YAKINDA
ALONE YALNIZ
YACHT YAT
WRITE YAZMAK
LIVE YAŞAMAK
OIL YAĞ
NEW YENİ
GREEN YEŞİL
SEND YOLLAMAK
CLOVER YONCA
WALK YÜRÜMEK
SWIM YÜZMEK
ANNUAL YILLIK
ELEGANT ZARİF
CHAIN ZİNCİR
ZOOLOGY ZOOLOJİ
GIRAFFE ZÜRAFA
APRON ÖNLÜK`.split('\n').map(s=>s.split(' '));
const pool=lang=>{if(!['tr','en'].includes(lang))throw Error('Invalid language');return [...new Set([...Hunt.pool(lang,'all').slice(0,400),...PAIRS.map(p=>p[lang==='en'?0:1])])];};
// Source-linked FreeDict lexical extension, GPL-2.0-or-later. cw-v1 stays frozen.
const EXTRA=`MONUMENT ABİDE
SISTER ABLA
STRANGE ACAYİP
HASTE ACELE
NOVICE ACEMİ
AGENT ACENTE
URGENT ACİL
BITTER ACI
ACTOR AKTÖR
IRONY ALAY
ALMANAC ALMANAK
AMATEUR AMATÖR
AMMONIA AMONYAK
ANATOMY ANATOMİ
SEEK ARAMAK
BETWEEN ARASINDA
CENTURY ASIR
THROW ATMAK
BENEFIT AVANTAJ
OPEN AÇMAK
CLEARLY AÇIKÇA
SYMMETRY SİMETRİ
BANK BANKA
BATHROOM BANYO
BEGIN BAŞLAMAK
PETROL BENZİN
HORSE BEYGİR
LIKE BEĞENMEK
KNOW BİLMEK
BROTHER BİRADER
BOXER BOKSÖR
MAIZE DARI
SMITH DEMİRCİ
LEATHER DERİ
DIPLOMAT DİPLOMAT
LOAF EKMEK
CLOTHES ELBİSE
IVORY FİLDİŞİ
ANECDOTE FIKRA
BELLY GÖBEK
SEE GÖRMEK
CAVIAR HAVYAR
ROOSTER HOROZ
NICE HOŞ
CUCUMBER HIYAR
TWO İKİ
CLOSE KAPAMAK
BUTCHER KASAP
CUT KESMEK
DIRTY KİRLİ
FORCE KUVVET
BLUE MAVİ
NORMAL NORMAL
FLEA PİRE
BANDAGE SARGI
IVY SARMAŞIK
SELL SATMAK
COUNT SAYMAK
LOVE SEVMEK
CHOOSE SEÇMEK`.split('\n').map(s=>s.split(' '));
const expandedPool=lang=>[...new Set([...pool(lang),...EXTRA.map(p=>p[lang==='en'?0:1])])];
const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
function create(options={}){const version=options.version??VERSION;if(![VERSION,'cw-v2'].includes(version))throw Error('Invalid crossword version');return {...generate(options,(version===VERSION?pool:expandedPool)(options.lang??'tr')),version};}
function generate({lang='tr',difficulty='easy',seed=1}={},dictionary){
 if(!uint(seed)||!difficulties.includes(difficulty))throw Error('Invalid crossword options');
 const tier=difficulties.indexOf(difficulty),size=[9,11,13,15][tier],count=[5,7,9,11][tier];let rng=seed;
 const rand=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n);};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
 for(let attempt=0;attempt<16;attempt++){
  const grid=Array(size*size).fill(null),slots=[],used=new Set();
  const words=shuffle(dictionary.slice()),within=(r,c)=>r>=0&&c>=0&&r<size&&c<size,at=(r,c)=>within(r,c)?grid[r*size+c]:null;
  function candidate(word,r,c,dir){const dr=dir==='d'?1:0,dc=1-dr,cells=[];let crosses=0;if(!within(r,c)||!within(r+dr*(word.length-1),c+dc*(word.length-1))||at(r-dr,c-dc)||at(r+dr*word.length,c+dc*word.length))return null;
   for(let i=0;i<word.length;i++){const y=r+dr*i,x=c+dc*i,old=at(y,x);if(old){if(old.letter!==word[i]||old.dirs.includes(dir))return null;crosses++;}else if(at(y-dc,x-dr)||at(y+dc,x+dr))return null;cells.push(y*size+x);}
   return crosses?{word,dir,cells,crosses}:null;
  }
  function add(s){const {word,dir,cells}=s;cells.forEach((c,i)=>{if(!grid[c])grid[c]={letter:word[i],dirs:[]};grid[c].dirs.push(dir);});slots.push({id:slots.length,dir,cells,word});used.add(word);}
  const first=words[0],start=Math.floor(size/2)*size+Math.floor((size-first.length)/2);add({word:first,dir:'a',cells:Array.from({length:first.length},(_,i)=>start+i)});
  while(slots.length<count){let best=null;for(const word of words){if(used.has(word))continue;for(let c=0;c<grid.length;c++){const old=grid[c];if(!old||old.dirs.length!==1)continue;const dir=old.dirs[0]==='a'?'d':'a';for(let i=0;i<word.length;i++)if(word[i]===old.letter){const opt=candidate(word,Math.floor(c/size)-(dir==='d'?i:0),c%size-(dir==='a'?i:0),dir);if(opt&&(!best||opt.crosses>best.crosses))best=opt;}}if(best&&best.crosses>=2)break;}if(!best)break;add(best);}
  if(slots.length===count)return {version:VERSION,lang,difficulty,seed,size,slots,bank:slots.map(s=>s.word).sort(),assignments:{}};
 }
 throw Error('Unable to generate complete crossword');
}
function letters(p){const cells={};for(const s of p.slots){const word=p.assignments[s.id];if(word)s.cells.forEach((c,i)=>cells[c]=word[i]);}return cells;}
function remove(p,id){if(!Object.prototype.hasOwnProperty.call(p.assignments,id))return p;const assignments={...p.assignments};delete assignments[id];return {...p,assignments};}
function place(p,id,word){const s=p.slots.find(s=>s.id===id);if(!s||typeof word!=='string'||!p.bank.includes(word)||word.length!==s.cells.length||p.assignments[id]===word)return p;const q=remove(p,id);if(Object.values(q.assignments).includes(word))return p;const cells=letters(q);if(s.cells.some((c,i)=>cells[c]!==undefined&&cells[c]!==word[i]))return p;return {...q,assignments:{...q.assignments,[id]:word}};}
const complete=p=>p.slots.length===Object.keys(p.assignments).length;
function restore(raw){if(typeof raw!=='string'||raw.length>24000)throw Error('Invalid crossword save');const p=JSON.parse(raw);if(!p||![VERSION,'cw-v2'].includes(p.version)||!p.assignments||typeof p.assignments!=='object'||Array.isArray(p.assignments)||!uint(p.seed))throw Error('Invalid crossword save');let q=create(p);for(const k of ['size','slots','bank'])if(JSON.stringify(q[k])!==JSON.stringify(p[k]))throw Error('Invalid crossword save');for(const [id,word] of Object.entries(p.assignments)){if(String(Number(id))!==id)throw Error('Invalid crossword save');const next=place(q,Number(id),word);if(next===q)throw Error('Invalid crossword assignment');q=next;}return q;}
return {VERSION,difficulties,pool,expandedPool,create,generate,letters,place,remove,complete,restore};
});
