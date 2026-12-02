/* Source-linked geography clues. Source and license: licenses/countries-NOTICE.txt. */
(function(root,factory){const cross=typeof module==='object'&&module.exports?require('./crossword.js'):root.CrystalCrossword;const api=factory(cross);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalClueCrossword=api;})(globalThis,function(C){
'use strict';
const VERSION='clue-geo-v1',difficulties=C.difficulties;
const SOURCE='countries:e95ddc067e6cac2210c6e301397b5a5843e53657';
// ISO alpha-2 | English country | Turkish country | capital (same spelling in both languages).
const ROWS=`AF|Afghanistan|Afganistan|Kabul
AO|Angola|Angola|Luanda
AU|Australia|Avustralya|Canberra
BI|Burundi|Burundi|Gitega
BD|Bangladesh|Bangladeş|Dhaka
BH|Bahrain|Bahreyn|Manama
BS|Bahamas|Bahamalar|Nassau
BY|Belarus|Belarus|Minsk
BZ|Belize|Belize|Belmopan
BT|Bhutan|Butan|Thimphu
BW|Botswana|Botsvana|Gaborone
CF|Central African Republic|Orta Afrika Cumhuriyeti|Bangui
CA|Canada|Kanada|Ottawa
CH|Switzerland|İsviçre|Bern
CL|Chile|Şili|Santiago
CD|DR Congo|Kongo Demokratik Cumhuriyeti|Kinshasa
KM|Comoros|Komorlar|Moroni
CV|Cape Verde|Yeşil Burun|Praia
CU|Cuba|Küba|Havana
DE|Germany|Almanya|Berlin
DM|Dominica|Dominika|Roseau
ER|Eritrea|Eritre|Asmara
ES|Spain|İspanya|Madrid
EE|Estonia|Estonya|Tallinn
FI|Finland|Finlandiya|Helsinki
FJ|Fiji|Fiji|Suva
FR|France|Fransa|Paris
FM|Micronesia|Mikronezya|Palikir
GH|Ghana|Gana|Accra
GN|Guinea|Gine|Conakry
GM|Gambia|Gambiya|Banjul
GW|Guinea-Bissau|Gine-Bissau|Bissau
HR|Croatia|Hırvatistan|Zagreb
HU|Hungary|Macaristan|Budapest
IE|Ireland|İrlanda|Dublin
JM|Jamaica|Jamaika|Kingston
JO|Jordan|Ürdün|Amman
JP|Japan|Japonya|Tokyo
KZ|Kazakhstan|Kazakistan|Astana
KE|Kenya|Kenya|Nairobi
KG|Kyrgyzstan|Kırgızistan|Bishkek
KR|South Korea|Güney Kore|Seoul
LR|Liberia|Liberya|Monrovia
LC|Saint Lucia|Saint Lucia|Castries
LI|Liechtenstein|Lihtenştayn|Vaduz
LS|Lesotho|Lesotho|Maseru
LT|Lithuania|Litvanya|Vilnius
LV|Latvia|Letonya|Riga
MA|Morocco|Fas|Rabat
MH|Marshall Islands|Marshall Adaları|Majuro
ML|Mali|Mali|Bamako
MT|Malta|Malta|Valletta
MZ|Mozambique|Mozambik|Maputo
MW|Malawi|Malavi|Lilongwe
NE|Niger|Nijer|Niamey
NG|Nigeria|Nijerya|Abuja
NI|Nicaragua|Nikaragua|Managua
NO|Norway|Norveç|Oslo
PE|Peru|Peru|Lima
PH|Philippines|Filipinler|Manila
QA|Qatar|Katar|Doha
RW|Rwanda|Ruanda|Kigali
SN|Senegal|Senegal|Dakar
SB|Solomon Islands|Solomon Adaları|Honiara
SL|Sierra Leone|Sierra Leone|Freetown
SS|South Sudan|Güney Sudan|Juba
SC|Seychelles|Seyşeller|Victoria
TH|Thailand|Tayland|Bangkok
TL|Timor-Leste|Doğu Timor|Dili
TR|Türkiye|Türkiye|Ankara
TV|Tuvalu|Tuvalu|Funafuti
TZ|Tanzania|Tanzanya|Dodoma
UG|Uganda|Uganda|Kampala
VE|Venezuela|Venezuela|Caracas
VN|Vietnam|Vietnam|Hanoi
WS|Samoa|Bağımsız Samoa Devleti|Apia
ZM|Zambia|Zambiya|Lusaka
ZW|Zimbabwe|Zimbabve|Harare`.split('\n').map(s=>s.split('|'));
// Omit selected uncertain Turkish exonyms; remaining capitals retain upstream Latin spelling.
const trExcluded=new Set(['BD','CD','GN','KG','KR','LC','SC','SS','WS','CV']);
const alphabet={tr:/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,8}$/u,en:/^[A-Z]{3,8}$/};
const single={tr:/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]$/u,en:/^[A-Z]$/};
const validLang=l=>l==='tr'||l==='en';
function catalog(lang){if(!validLang(lang))throw Error('Invalid language');const out=new Map(),upper=s=>s.toLocaleUpperCase(lang);
 for(const [code,en,tr,capital] of ROWS){if(lang==='tr'&&trExcluded.has(code))continue;const country=lang==='tr'?tr:en;
  const add=(answer,clue,direction)=>{answer=upper(answer);if(alphabet[lang].test(answer)&&!upper(clue).includes(answer)&&!out.has(answer))out.set(answer,Object.freeze({answer,clue,sourceId:SOURCE+':'+code+':'+direction}));};
  // Prompts are authored, country/capital facts are from pinned source.
  add(capital,lang==='tr'?country+' — başkent?':'Capital of '+country+'?','capital');
  add(country,lang==='tr'?capital+' hangi ülkenin başkentidir?':'Which country has '+capital+' as its capital?','country');
 }return [...out.values()];}
const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
function create({lang='tr',difficulty='easy',seed=1}={}){if(!validLang(lang)||!difficulties.includes(difficulty)||!uint(seed))throw Error('Invalid clue crossword options');const entries=catalog(lang),byWord=new Map(entries.map(e=>[e.answer,e]));const base=C.generate({lang,difficulty,seed},entries.map(e=>e.answer));return {version:VERSION,lang,difficulty,seed,size:base.size,slots:base.slots.map(s=>({...s,clue:byWord.get(s.word).clue,sourceId:byWord.get(s.word).sourceId})),entries:{},hints:[]};}
function solution(p){const out={};for(const s of p.slots)s.cells.forEach((c,i)=>out[c]=s.word[i]);return out;}
function enter(p,cell,value){if(!Number.isInteger(cell)||!Object.prototype.hasOwnProperty.call(solution(p),cell)||p.hints.includes(cell)||typeof value!=='string'||[...value].length>1)return p;const letter=value.normalize('NFC').toLocaleUpperCase(p.lang);if(letter!==''&&!single[p.lang].test(letter))return p;const entries={...p.entries};if(letter==='')delete entries[cell];else entries[cell]=letter;if(JSON.stringify(entries)===JSON.stringify(p.entries))return p;return {...p,entries};}
function hint(p,cell){const answer=solution(p)[cell];if(!Number.isInteger(cell)||!answer||p.hints.includes(cell))return p;return {...p,entries:{...p.entries,[cell]:answer},hints:p.hints.concat(cell)};}
const progress=p=>p.slots.filter(s=>s.cells.every((c,i)=>p.entries[c]===s.word[i])).length;
const complete=p=>progress(p)===p.slots.length;
function restore(raw){if(typeof raw!=='string'||raw.length>32000)throw Error('Invalid clue crossword save');const p=JSON.parse(raw);if(!p||p.version!==VERSION||!p.entries||typeof p.entries!=='object'||Array.isArray(p.entries)||!Array.isArray(p.hints)||new Set(p.hints).size!==p.hints.length||!uint(p.seed))throw Error('Invalid clue crossword save');const q=create(p);if(q.size!==p.size||JSON.stringify(q.slots)!==JSON.stringify(p.slots))throw Error('Invalid clue crossword save');const sol=solution(q);for(const [k,v] of Object.entries(p.entries)){if(!Object.prototype.hasOwnProperty.call(sol,k)||typeof v!=='string'||!single[q.lang].test(v))throw Error('Invalid clue crossword letter');}if(p.hints.some(c=>!Number.isInteger(c)||!sol[c]||p.entries[c]!==sol[c]))throw Error('Invalid clue crossword hint');return {...q,entries:{...p.entries},hints:p.hints.slice()};}
return {VERSION,difficulties,catalog,create,enter,hint,solution,progress,complete,restore};
});
