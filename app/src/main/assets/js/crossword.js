/* Connected fill-in crossword, cw-v1. FreeDict data: see licenses/freedict-NOTICE.txt. */
(function(root,factory){const hunt=typeof module==='object'&&module.exports?require('./word-search.js'):root.CrystalWordSearch;const data=typeof module==='object'&&module.exports?require('./clue-data-kd05g.js'):root.CrystalClueDataKD05G;const h=typeof module==='object'&&module.exports?require('./clue-data-kd05h.js'):root.CrystalClueDataKD05H;const i=typeof module==='object'&&module.exports?require('./clue-data-kd05i.js'):root.CrystalClueDataKD05I;const j=typeof module==='object'&&module.exports?require('./clue-data-kd05j.js'):root.CrystalClueDataKD05J;const k=typeof module==='object'&&module.exports?require('./clue-data-kd05k.js'):root.CrystalClueDataKD05K;const l=typeof module==='object'&&module.exports?require('./clue-data-kd05l.js'):root.CrystalClueDataKD05L;const m=typeof module==='object'&&module.exports?require('./clue-data-kd05m.js'):root.CrystalClueDataKD05M;const n=typeof module==='object'&&module.exports?require('./clue-data-kd05n.js'):root.CrystalClueDataKD05N;const o=typeof module==='object'&&module.exports?require('./clue-data-kd05o.js'):root.CrystalClueDataKD05O;const p=typeof module==='object'&&module.exports?require('./clue-data-kd05p.js'):root.CrystalClueDataKD05P;const q=typeof module==='object'&&module.exports?require('./clue-data-kd05q.js'):root.CrystalClueDataKD05Q;const r=typeof module==='object'&&module.exports?require('./clue-data-kd05r.js'):root.CrystalClueDataKD05R;const s=typeof module==='object'&&module.exports?require('./clue-data-kd05s.js'):root.CrystalClueDataKD05S;const t=typeof module==='object'&&module.exports?require('./clue-data-kd05t.js'):root.CrystalClueDataKD05T;const api=factory(hunt,data,h,i,j,k,l,m,n,o,p,q,r,s,t);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalCrossword=api;})(globalThis,function(Hunt,Data,H,I,J,K,L,M,N,O,P,Q,R,S,T){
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
// KD-05C source-linked lexical expansion; cw-v1 and cw-v2 frozen.
const EXTRA_KD05C=`ABSURD ABES
BLOCKADE ABLUKA
WEAK ACİZ
HURT ACITMAK
MAN ADAM
ACTRESS AKTRİS
COLONEL ALBAY
TAKE ALMAK
ADMIRAL AMİRAL
ANAEMIA ANEMİ
REALIZE ANLAMAK
NAMELESS ANONİM
ABNORMAL ANORMAL
SPACEMAN ASTRONOT
ASTHMA ASTIM
SMART AÇIKGÖZ
OTHER BAŞKA
BILL BİLET
MOSQUE CAMİ
NOTEBOOK DEFTER
SAY DEMEK
BOTTOM DİP
DUCHESS DÜŞES
MAKE ETMEK
BUT FAKAT
FINE GÜZEL
AUNT HALA
GHOST HORTLAK
IDEOLOGY İDEOLOJİ
HYMN İLAHİ
APPETITE İŞTAH
THIGH KALÇA
ACCIDENT KAZA
MONK KEŞİŞ
KILO KİLO
CRISIS KRİZ
CHROMIUM KROM
HOLY KUTSAL
CINDER KÜL
ANGRY KIZGIN
BUSINESS MESELE
CAPABLE MUKTEDİR
SERIOUS MÜHİM
CLIENT MÜVEKKİL
ABSENT NAMEVCUT
HONOR NAMUS
ABSTRACT NAZARİ
BECOME OLMAK
BOSS PATRON
QUITE PEK
DIET PERHİZ
NYMPH PERİ
NUN RAHİBE
CHARITY SADAKA
GUESS SANMAK
BLOND SARIŞIN
DEAF SAĞIR
CYLINDER SİLİNDİR
BLACK SİYAH
SULTAN SULTAN
THIRST SUSUZLUK
PRECISE TAM
SWEET TATLI
TAILOR TERZİ
THEATRE TİYATRO
BRIGADE TUGAY
AMBITION TUTKU
HOLD TUTMAK
NATIONAL ULUSAL
AIRCRAFT UÇAK
AUTHOR YAZAR
AGE YAŞ
OATH YEMİN
LAND YERYÜZÜ
NEPHEW YEĞEN
ANEW YİNE
ABSENCE YOKLUK
BECAUSE YÜZÜNDEN
ADVERB ZARF
CLEVER ZEKİ
SPECIAL ÖZEL
AUTONOMY ÖZERKLİK
LEARN ÖĞRENMEK
ADVICE ÖĞÜT
DILIGENT ÇALIŞKAN
BAZAAR ÇARŞI
CHEQUE ÇEK
PULL ÇEKMEK
CEMENT ÇİMENTO
CHEW ÇİĞNEMEK
EXIT ÇIKMAK
CITY ŞEHİR
NOW ŞİMDİ
WARM ILIK`.split('\n').map(s=>s.split(' '));
const latestPool=lang=>[...new Set([...expandedPool(lang),...EXTRA_KD05C.map(p=>p[lang==='en'?0:1])])];
const EXTRA_KD05F=`MOTHER ANNE
FRIEND ARKADAŞ
FIRE ATEŞ
CLEAR AÇIK
DADDY BABA
BABY BEBEK
BRAIN BEYİN
BICYCLE BİSİKLET
NOSE BURUN
KIDNEY BÖBREK
ALL BÜTÜN
LEAVE BIRAKMAK
STREET CADDE
ALSO DAHİ
ELBOW DİRSEK
KNEE DİZ
DUKE DÜK
BAKER FIRINCI
BOAT GEMİ
ENERGY GÜÇ
ACCOUNT HESAP
BLOOD KAN
MUSCLE KAS
BONE KEMİK
CRYSTAL KRİSTAL
EAR KULAK
CLOTH KUMAŞ
BRIDGE KÖPRÜ
GIRL KIZ
GUEST MİSAFİR
HOTEL OTEL
BUS OTOBÜS
CAR OTOMOBİL
ARTIST RESSAM
TAXI TAKSİ
TRAIN TREN
WOOL YÜN
JAW ÇENE
HAT ŞAPKA
DRIVER ŞOFÖR`.split('\n').map(s=>s.split(' '));
const kd05fPool=lang=>[...new Set([...latestPool(lang),...EXTRA_KD05F.map(p=>p[lang==='en'?0:1])])];
const kd05gPool=lang=>[...new Set([...kd05fPool(lang),...Data.definitions.filter(r=>r[0]===lang).map(r=>r[4].toLocaleUpperCase(lang))])];
const kd05hPool=lang=>[...new Set([...kd05gPool(lang),...H.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05iPool=lang=>[...new Set([...kd05hPool(lang),...I.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05jPool=lang=>[...new Set([...kd05iPool(lang),...J.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05kPool=lang=>[...new Set([...kd05jPool(lang),...K.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05lPool=lang=>[...new Set([...kd05kPool(lang),...L.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05mPool=lang=>[...new Set([...kd05lPool(lang),...M.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05nPool=lang=>[...new Set([...kd05mPool(lang),...N.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05oPool=lang=>[...new Set([...kd05nPool(lang),...O.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
const kd05pPool=lang=>[...new Set([...kd05oPool(lang),...P.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05qPool=lang=>[...new Set([...kd05pPool(lang),...Q.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05rPool=lang=>[...new Set([...kd05qPool(lang),...R.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05sPool=lang=>[...new Set([...kd05rPool(lang),...S.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
const kd05tPool=lang=>[...new Set([...kd05sPool(lang),...T.definitions.filter(r=>r[0]===lang).map(r=>r[2].normalize('NFC').toLocaleUpperCase(lang))])];
function create(options={}){const version=options.version??VERSION;if(![VERSION,'cw-v2','cw-v3','cw-v4','cw-v5','cw-v6','cw-v7','cw-v8','cw-v9','cw-v10','cw-v11','cw-v12','cw-v13','cw-v14','cw-v15','cw-v16','cw-v17','cw-v18'].includes(version))throw Error('Invalid crossword version');return {...generate(options,(version===VERSION?pool:version==='cw-v2'?expandedPool:version==='cw-v3'?latestPool:version==='cw-v4'?kd05fPool:version==='cw-v5'?kd05gPool:version==='cw-v6'?kd05hPool:version==='cw-v7'?kd05iPool:version==='cw-v8'?kd05jPool:version==='cw-v9'?kd05kPool:version==='cw-v10'?kd05lPool:version==='cw-v11'?kd05mPool:version==='cw-v12'?kd05nPool:version==='cw-v13'?kd05oPool:version==='cw-v14'?kd05pPool:version==='cw-v15'?kd05qPool:version==='cw-v16'?kd05rPool:version==='cw-v17'?kd05sPool:kd05tPool)(options.lang??'tr')),version};}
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
function restore(raw){if(typeof raw!=='string'||raw.length>24000)throw Error('Invalid crossword save');const p=JSON.parse(raw);if(!p||![VERSION,'cw-v2','cw-v3','cw-v4','cw-v5','cw-v6','cw-v7','cw-v8','cw-v9','cw-v10','cw-v11','cw-v12','cw-v13','cw-v14','cw-v15','cw-v16','cw-v17','cw-v18'].includes(p.version)||!p.assignments||typeof p.assignments!=='object'||Array.isArray(p.assignments)||!uint(p.seed))throw Error('Invalid crossword save');let q=create(p);for(const k of ['size','slots','bank'])if(JSON.stringify(q[k])!==JSON.stringify(p[k]))throw Error('Invalid crossword save');for(const [id,word] of Object.entries(p.assignments)){if(String(Number(id))!==id)throw Error('Invalid crossword save');const next=place(q,Number(id),word);if(next===q)throw Error('Invalid crossword assignment');q=next;}return q;}
return {VERSION,difficulties,pool,expandedPool,latestPool,kd05fPool,kd05gPool,kd05hPool,kd05iPool,kd05jPool,kd05kPool,kd05lPool,kd05mPool,kd05nPool,kd05oPool,kd05pPool,kd05qPool,kd05rPool,kd05sPool,kd05tPool,create,generate,letters,place,remove,complete,restore};
});
