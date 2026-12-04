/* Source-linked geography clues. Source and license: licenses/countries-NOTICE.txt. */
(function(root,factory){const cross=typeof module==='object'&&module.exports?require('./crossword.js'):root.CrystalCrossword;const data=typeof module==='object'&&module.exports?require('./clue-data-kd05c.js'):root.CrystalClueDataKD05C;const visual=typeof module==='object'&&module.exports?require('./clue-visual-kd05d.js'):root.CrystalVisualKD05D;const access=typeof module==='object'&&module.exports?require('./clue-access-kd05e.js'):root.CrystalClueAccessKD05E;const next=typeof module==='object'&&module.exports?require('./clue-data-kd05f.js'):root.CrystalClueDataKD05F;const g=typeof module==='object'&&module.exports?require('./clue-data-kd05g.js'):root.CrystalClueDataKD05G;const h=typeof module==='object'&&module.exports?require('./clue-data-kd05h.js'):root.CrystalClueDataKD05H;const i=typeof module==='object'&&module.exports?require('./clue-data-kd05i.js'):root.CrystalClueDataKD05I;const j=typeof module==='object'&&module.exports?require('./clue-data-kd05j.js'):root.CrystalClueDataKD05J;const k=typeof module==='object'&&module.exports?require('./clue-data-kd05k.js'):root.CrystalClueDataKD05K;const l=typeof module==='object'&&module.exports?require('./clue-data-kd05l.js'):root.CrystalClueDataKD05L;const m=typeof module==='object'&&module.exports?require('./clue-data-kd05m.js'):root.CrystalClueDataKD05M;const n=typeof module==='object'&&module.exports?require('./clue-data-kd05n.js'):root.CrystalClueDataKD05N;const o=typeof module==='object'&&module.exports?require('./clue-data-kd05o.js'):root.CrystalClueDataKD05O;const p=typeof module==='object'&&module.exports?require('./clue-data-kd05p.js'):root.CrystalClueDataKD05P;const q=typeof module==='object'&&module.exports?require('./clue-data-kd05q.js'):root.CrystalClueDataKD05Q;const r=typeof module==='object'&&module.exports?require('./clue-data-kd05r.js'):root.CrystalClueDataKD05R;const s=typeof module==='object'&&module.exports?require('./clue-data-kd05s.js'):root.CrystalClueDataKD05S;const t=typeof module==='object'&&module.exports?require('./clue-data-kd05t.js'):root.CrystalClueDataKD05T;const recovery=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-a.js'):root.CrystalRecoveryA;const recoveryB=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-b.js'):root.CrystalRecoveryB;const recoveryC=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-c.js'):root.CrystalRecoveryC;const recoveryD=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-d.js'):root.CrystalRecoveryD;const recoveryE=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-e.js'):root.CrystalRecoveryE;const recoveryF=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-f.js'):root.CrystalRecoveryF;const recoveryG=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-g.js'):root.CrystalRecoveryG;const recoveryH=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-h.js'):root.CrystalRecoveryH;const recoveryI=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-i.js'):root.CrystalRecoveryI;const recoveryJ=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-j.js'):root.CrystalRecoveryJ;const recoveryK=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-k.js'):root.CrystalRecoveryK;const recoveryL=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-l.js'):root.CrystalRecoveryL;const recoveryM=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-m.js'):root.CrystalRecoveryM;const recoveryN=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-n.js'):root.CrystalRecoveryN;const recoveryO=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-o.js'):root.CrystalRecoveryO;const recoveryP=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-p.js'):root.CrystalRecoveryP;const recoveryQ=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-q.js'):root.CrystalRecoveryQ;const recoveryR=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-r.js'):root.CrystalRecoveryR;const recoveryS=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-s.js'):root.CrystalRecoveryS;const recoveryT=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-t.js'):root.CrystalRecoveryT;const recoveryU=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-u.js'):root.CrystalRecoveryU;const recoveryV=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-v.js'):root.CrystalRecoveryV;const recoveryW=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-w.js'):root.CrystalRecoveryW;const recoveryX=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-x.js'):root.CrystalRecoveryX;const recoveryY=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-y.js'):root.CrystalRecoveryY;const recoveryZ=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-z.js'):root.CrystalRecoveryZ;const recoveryAA=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-aa.js'):root.CrystalRecoveryAA;const recoveryAB=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-ab.js'):root.CrystalRecoveryAB;const recoveryAC=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-ac.js'):root.CrystalRecoveryAC;const recoveryAD=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-ad.js'):root.CrystalRecoveryAD;const recoveryAE=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-ae.js'):root.CrystalRecoveryAE;const recoveryAF=typeof module==='object'&&module.exports?require('./clue-data-v1-recovery-af.js'):root.CrystalRecoveryAF;const api=factory(cross,data,visual,access,next,g,h,i,j,k,l,m,n,o,p,q,r,s,t,recovery,recoveryB,recoveryC,recoveryD,recoveryE,recoveryF,recoveryG,recoveryH,recoveryI,recoveryJ,recoveryK,recoveryL,recoveryM,recoveryN,recoveryO,recoveryP,recoveryQ,recoveryR,recoveryS,recoveryT,recoveryU,recoveryV,recoveryW,recoveryX,recoveryY,recoveryZ,recoveryAA,recoveryAB,recoveryAC,recoveryAD,recoveryAE,recoveryAF);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalClueCrossword=api;})(globalThis,function(C,Data,Visual,Access,Next,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,Recovery,RecoveryB,RecoveryC,RecoveryD,RecoveryE,RecoveryF,RecoveryG,RecoveryH,RecoveryI,RecoveryJ,RecoveryK,RecoveryL,RecoveryM,RecoveryN,RecoveryO,RecoveryP,RecoveryQ,RecoveryR,RecoveryS,RecoveryT,RecoveryU,RecoveryV,RecoveryW,RecoveryX,RecoveryY,RecoveryZ,RecoveryAA,RecoveryAB,RecoveryAC,RecoveryAD,RecoveryAE,RecoveryAF){
'use strict';
const VERSION='clue-geo-v1',difficulties=C.difficulties;
const MIXED_PHONE_CATEGORY='mixed-phone-v1',MIXED_PHONE_VERSION='clue-mixed-phone-v1';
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
function geography(lang){if(!validLang(lang))throw Error('Invalid language');const out=new Map(),upper=s=>s.toLocaleUpperCase(lang);
 for(const [code,en,tr,capital] of ROWS){if(lang==='tr'&&trExcluded.has(code))continue;const country=lang==='tr'?tr:en;
  const add=(answer,clue,direction)=>{answer=upper(answer);if(alphabet[lang].test(answer)&&!upper(clue).includes(answer)&&!out.has(answer))out.set(answer,Object.freeze({answer,clue,sourceId:SOURCE+':'+code+':'+direction}));};
  // Prompts are authored, country/capital facts are from pinned source.
  add(capital,lang==='tr'?country+' — başkent?':'Capital of '+country+'?','capital');
  add(country,lang==='tr'?capital+' hangi ülkenin başkentidir?':'Which country has '+capital+' as its capital?','country');
 }return [...out.values()];}
// Source-linked elemental facts, CC BY-SA 3.0; see licenses/science-NOTICE.txt.
const CONTENT_VERSION='clue-content-v1',NEXT_VERSION='clue-content-v2',newCategories=Object.freeze(['languages','world','technology','mixed-v2']),VISUAL_VERSION='clue-content-v3',visualCategories=Object.freeze(['nature','visual','mixed-v3']),ACCESS_VERSION='clue-content-v4',accessCategories=Object.freeze(['associations','culture-visual','science-history','mixed-v4']),DEFINITION_VERSION='clue-content-v5',definitionCategories=Object.freeze(['animal-definitions','mixed-v5']),G_VERSION='clue-content-v6',gCategories=Object.freeze(['sport-definitions','art-definitions','mixed-v6']),H_VERSION='clue-content-v7',hCategories=Object.freeze(['general-history','object-definitions','mixed-v7']),I_VERSION='clue-content-v8',iCategories=Object.freeze(['everyday-definitions','mixed-v8']),J_VERSION='clue-content-v9',jCategories=Object.freeze(['science-definitions','mixed-v9']),K_VERSION='clue-content-v10',kCategories=Object.freeze(['life-learning-definitions','mixed-v10']),L_VERSION='clue-content-v11',lCategories=Object.freeze(['society-culture-definitions','mixed-v11']),M_VERSION='clue-content-v12',mCategories=Object.freeze(['knowledge-nature-definitions','mixed-v12']),N_VERSION='clue-content-v13',nCategories=Object.freeze(['life-landscape-definitions','mixed-v13']),O_VERSION='clue-content-v14',oCategories=Object.freeze(['culture-earth-definitions','mixed-v14']),P_VERSION='clue-content-v15',pCategories=Object.freeze(['learning-landscape-definitions','mixed-v15']),Q_VERSION='clue-content-v16',qCategories=Object.freeze(['culture-objects-definitions','mixed-v16']),R_VERSION='clue-content-v17',rCategories=Object.freeze(['knowledge-objects-definitions','mixed-v17']),S_VERSION='clue-content-v18',sCategories=Object.freeze(['language-shapes-definitions','mixed-v18']),T_VERSION='clue-content-v19',tCategories=Object.freeze(['family-object-definitions','mixed-v19']),RECOVERY_VERSION='clue-recovery-a-v1',RECOVERY_CATEGORY='v1-recovery-preview-a',RECOVERY_B_VERSION='clue-recovery-b-v1',RECOVERY_B_CATEGORY='v1-recovery-preview-b',RECOVERY_C_VERSION='clue-recovery-c-v1',RECOVERY_C_CATEGORY='v1-recovery-preview-c',RECOVERY_D_VERSION='clue-recovery-d-v1',RECOVERY_D_CATEGORY='v1-recovery-preview-d',RECOVERY_E_VERSION='clue-recovery-e-v1',RECOVERY_E_CATEGORY='v1-recovery-preview-e',RECOVERY_F_VERSION='clue-recovery-f-v1',RECOVERY_F_CATEGORY='v1-recovery-preview-f',RECOVERY_G_VERSION='clue-recovery-g-v1',RECOVERY_G_CATEGORY='v1-recovery-preview-g',RECOVERY_H_VERSION='clue-recovery-h-v1',RECOVERY_H_CATEGORY='v1-recovery-preview-h',RECOVERY_I_VERSION='clue-recovery-i-v1',RECOVERY_I_CATEGORY='v1-recovery-preview-i',RECOVERY_J_VERSION='clue-recovery-j-v1',RECOVERY_J_CATEGORY='v1-recovery-preview-j',RECOVERY_K_VERSION='clue-recovery-k-v1',RECOVERY_K_CATEGORY='v1-recovery-preview-k',RECOVERY_L_VERSION='clue-recovery-l-v1',RECOVERY_L_CATEGORY='v1-recovery-preview-l',RECOVERY_M_VERSION='clue-recovery-m-v1',RECOVERY_M_CATEGORY='v1-recovery-preview-m',RECOVERY_N_VERSION='clue-recovery-n-v1',RECOVERY_N_CATEGORY='v1-recovery-preview-n',RECOVERY_O_VERSION='clue-recovery-o-v1',RECOVERY_O_CATEGORY='v1-recovery-preview-o',RECOVERY_P_VERSION='clue-recovery-p-v1',RECOVERY_P_CATEGORY='v1-recovery-preview-p',RECOVERY_Q_VERSION='clue-recovery-q-v1',RECOVERY_Q_CATEGORY='v1-recovery-preview-q',RECOVERY_R_VERSION='clue-recovery-r-v1',RECOVERY_R_CATEGORY='v1-recovery-preview-r',RECOVERY_S_VERSION='clue-recovery-s-v1',RECOVERY_S_CATEGORY='v1-recovery-preview-s',RECOVERY_T_VERSION='clue-recovery-t-v1',RECOVERY_T_CATEGORY='v1-recovery-preview-t',RECOVERY_U_VERSION='clue-recovery-u-v1',RECOVERY_U_CATEGORY='v1-recovery-preview-u',RECOVERY_V_VERSION='clue-recovery-v-v1',RECOVERY_V_CATEGORY='v1-recovery-preview-v',RECOVERY_W_VERSION='clue-recovery-w-v1',RECOVERY_W_CATEGORY='v1-recovery-preview-w',RECOVERY_X_VERSION='clue-recovery-x-v1',RECOVERY_X_CATEGORY='v1-recovery-preview-x',RECOVERY_Y_VERSION='clue-recovery-y-v1',RECOVERY_Y_CATEGORY='v1-recovery-preview-y',RECOVERY_Z_VERSION='clue-recovery-z-v1',RECOVERY_Z_CATEGORY='v1-recovery-preview-z',RECOVERY_AA_VERSION='clue-recovery-aa-v1',RECOVERY_AA_CATEGORY='v1-recovery-preview-aa',RECOVERY_AB_VERSION='clue-recovery-ab-v1',RECOVERY_AB_CATEGORY='v1-recovery-preview-ab',RECOVERY_AC_VERSION='clue-recovery-ac-v1',RECOVERY_AC_CATEGORY='v1-recovery-preview-ac',RECOVERY_AD_VERSION='clue-recovery-ad-v1',RECOVERY_AD_CATEGORY='v1-recovery-preview-ad',RECOVERY_AE_VERSION='clue-recovery-ae-v1',RECOVERY_AE_CATEGORY='v1-recovery-preview-ae',RECOVERY_AF_VERSION='clue-recovery-af-v1',RECOVERY_AF_CATEGORY='v1-recovery-preview-af',categories=Object.freeze(['geo','science','mixed',...newCategories,...visualCategories,...accessCategories,...definitionCategories,...gCategories,...hCategories,...iCategories,...jCategories,...kCategories,...lCategories,...mCategories,...nCategories,...oCategories,...pCategories,...qCategories,...rCategories,...sCategories,...tCategories,RECOVERY_CATEGORY,RECOVERY_B_CATEGORY,RECOVERY_C_CATEGORY,RECOVERY_D_CATEGORY,RECOVERY_E_CATEGORY,RECOVERY_F_CATEGORY,RECOVERY_G_CATEGORY,RECOVERY_H_CATEGORY,RECOVERY_I_CATEGORY,RECOVERY_J_CATEGORY,RECOVERY_K_CATEGORY,RECOVERY_L_CATEGORY,RECOVERY_M_CATEGORY,RECOVERY_N_CATEGORY,RECOVERY_O_CATEGORY,RECOVERY_P_CATEGORY,RECOVERY_Q_CATEGORY,RECOVERY_R_CATEGORY,RECOVERY_S_CATEGORY,RECOVERY_T_CATEGORY,RECOVERY_U_CATEGORY,RECOVERY_V_CATEGORY,RECOVERY_W_CATEGORY,RECOVERY_X_CATEGORY,RECOVERY_Y_CATEGORY,RECOVERY_Z_CATEGORY,RECOVERY_AA_CATEGORY,RECOVERY_AB_CATEGORY,RECOVERY_AC_CATEGORY,RECOVERY_AD_CATEGORY,RECOVERY_AE_CATEGORY,RECOVERY_AF_CATEGORY,MIXED_PHONE_CATEGORY]);
const ELEMENTS=`1|H|Hydrogen|Hidrojen
2|He|Helium|Helyum
3|Li|Lithium|Lityum
4|Be|Beryllium|Berilyum
5|B|Boron|Bor
6|C|Carbon|Karbon
7|N|Nitrogen|Azot
8|O|Oxygen|Oksijen
9|F|Fluorine|Flor
10|Ne|Neon|Neon
11|Na|Sodium|Sodyum
12|Mg|Magnesium|Magnezyum
13|Al|Aluminium|Alüminyum
14|Si|Silicon|Silisyum
15|P|Phosphorus|Fosfor
16|S|Sulfur|Kükürt
17|Cl|Chlorine|Klor
18|Ar|Argon|Argon
19|K|Potassium|Potasyum
20|Ca|Calcium|Kalsiyum
21|Sc|Scandium|Skandiyum
22|Ti|Titanium|Titanyum
23|V|Vanadium|Vanadyum
24|Cr|Chromium|Krom
25|Mn|Manganese|Mangan
26|Fe|Iron|Demir
27|Co|Cobalt|Kobalt
28|Ni|Nickel|Nikel
29|Cu|Copper|Bakır
30|Zn|Zinc|Çinko
31|Ga|Gallium|Galyum
32|Ge|Germanium|Germanyum
33|As|Arsenic|Arsenik
34|Se|Selenium|Selenyum
35|Br|Bromine|Brom
36|Kr|Krypton|Kripton
37|Rb|Rubidium|Rubidyum
38|Sr|Strontium|Stronsiyum
39|Y|Yttrium|İtriyum
40|Zr|Zirconium|Zirkonyum
41|Nb|Niobium|Niyobyum
42|Mo|Molybdenum|Molibden
43|Tc|Technetium|Teknesyum
44|Ru|Ruthenium|Rutenyum
45|Rh|Rhodium|Rodyum
46|Pd|Palladium|Paladyum
47|Ag|Silver|Gümüş
48|Cd|Cadmium|Kadmiyum
49|In|Indium|İndiyum
50|Sn|Tin|Kalay
51|Sb|Antimony|Antimon
52|Te|Tellurium|Tellür
53|I|Iodine|İyot
54|Xe|Xenon|Ksenon
55|Cs|Cesium|Sezyum
56|Ba|Barium|Baryum
57|La|Lanthanum|Lantan
58|Ce|Cerium|Seryum
62|Sm|Samarium|Samaryum
65|Tb|Terbium|Terbiyum
67|Ho|Holmium|Holmiyum
68|Er|Erbium|Erbiyum
69|Tm|Thulium|Tulyum
70|Yb|Ytterbium|İterbiyum
71|Lu|Lutetium|Lütesyum
72|Hf|Hafnium|Hafniyum
73|Ta|Tantalum|Tantal
74|W|Tungsten|Tungsten
75|Re|Rhenium|Renyum
76|Os|Osmium|Osmiyum
77|Ir|Iridium|İridyum
78|Pt|Platinum|Platin
79|Au|Gold|Altın
80|Hg|Mercury|Cıva
81|Tl|Thallium|Talyum
82|Pb|Lead|Kurşun
83|Bi|Bismuth|Bizmut
84|Po|Polonium|Polonyum
85|At|Astatine|Astatin
86|Rn|Radon|Radon
88|Ra|Radium|Radyum
89|Ac|Actinium|Aktinyum
90|Th|Thorium|Toryum
92|U|Uranium|Uranyum
94|Pu|Plutonium|Plütonyum
96|Cm|Curium|Küryum
100|Fm|Fermium|Fermiyum
102|No|Nobelium|Nobelyum
105|Db|Dubnium|Dubnyum
107|Bh|Bohrium|Bohriyum
108|Hs|Hassium|Hassiyum
113|Nh|Nihonium|Nihonyum
114|Fl|Flerovium|Flerovyum
115|Mc|Moscovium|Moskovyum`.split('\n').map(row=>row.split('|'));
function sourceCatalog(lang,category){
 const seen=new Map(),upper=s=>s.toLocaleUpperCase(lang);
 const add=(name,clue,sourceId)=>{const answer=upper(name);if(alphabet[lang].test(answer)&&!upper(clue).includes(answer)&&!seen.has(answer))seen.set(answer,Object.freeze({answer,clue,sourceId}));};
 if(category==='languages'||category==='world'){const kind=category==='languages'?'languages':'territories';for(const [code,name] of Data[lang][kind]){const clue=lang==='tr'?(kind==='languages'?'CLDR dil adı, kod: ':'CLDR bölge adı, kod: ')+code+'?':(kind==='languages'?'CLDR language name, code: ':'CLDR territory name, code: ')+code+'?';add(name,clue,'cldr47:'+lang+':'+kind+':'+code);}}
 if(category==='technology')for(const [name,ext] of Data.technology){add(name,lang==='tr'?'GitHub Linguist kaydında '+ext+' uzantılı dil/biçim?':'Language/format with '+ext+' extension in GitHub Linguist?','linguist:61664453ad1c0282b5ba7850b485f698a83e4c32:'+ext);}
 return [...seen.values()];
}
function visualCatalog(lang,category){
 const seen=new Map(),tr=lang==='tr',idx=tr?3:2;
 for(const row of Visual){const [topic,emoji]=row;if(category==='nature'&&topic!=='nature'||category==='culture-visual'&&!['sports','arts'].includes(topic))continue;const answer=row[idx].toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||seen.has(answer))continue;const clue=(tr?'CLDR kısa adı: ':'CLDR short name: ')+emoji+' · '+(tr?answer.length+' harf':answer.length+' letters');seen.set(answer,Object.freeze({answer,clue,sourceId:'cldr47:annotation:'+lang+':'+[...emoji].map(x=>x.codePointAt(0).toString(16)).join('-')}));}
 return [...seen.values()];
}
function annotationId(lang,emoji){return 'cldr47:annotation:'+lang+':'+[...emoji].map(x=>x.codePointAt(0).toString(16)).join('-');}
function associations(lang){
 const tr=lang==='tr',idx=tr?3:1,seen=new Map(),clues=new Set();
 for(const row of Access.visual){const answer=row[idx].toLocaleUpperCase(lang),tags=row[idx+1];if(!alphabet[lang].test(answer)||!tags||seen.has(answer))continue;const clue='CLDR · '+tags+' · '+answer.length;if(clue.toLocaleUpperCase(lang).includes(answer)||clues.has(clue))continue;clues.add(clue);seen.set(answer,Object.freeze({answer,clue,sourceId:annotationId(lang,row[0]).replace(':annotation:',':keywords:')}));}
 return [...seen.values()];
}
function expandedAssociations(lang){const tr=lang==='tr',idx=tr?3:1;return Next.visual.map(row=>({answer:row[idx].toLocaleUpperCase(lang),clue:'CLDR · '+row[idx+1]+' · '+row[idx].length,sourceId:annotationId(lang,row[0]).replace(':annotation:',':keywords:')})).filter(e=>alphabet[lang].test(e.answer)&&!e.clue.toLocaleUpperCase(lang).includes(e.answer));}
function availableCategories(lang){if(!validLang(lang))throw Error('Invalid language');return categories.filter(c=>(lang==='en'&&c!==RECOVERY_Y_CATEGORY&&c!==RECOVERY_Z_CATEGORY&&c!==RECOVERY_AA_CATEGORY&&c!==RECOVERY_AB_CATEGORY&&c!==RECOVERY_AC_CATEGORY&&c!==RECOVERY_AD_CATEGORY&&c!==RECOVERY_AE_CATEGORY&&c!==RECOVERY_AF_CATEGORY)||(lang==='tr'&&c!=='animal-definitions'&&c!==RECOVERY_T_CATEGORY&&c!==RECOVERY_U_CATEGORY&&c!==RECOVERY_V_CATEGORY&&c!==RECOVERY_W_CATEGORY&&c!==RECOVERY_X_CATEGORY));}
function definitions(lang){if(lang!=='en')throw Error('Definition pack is English only');return Next.definitions.map(([id,word,clue])=>Object.freeze({answer:word.toUpperCase(),clue,sourceId:'oewn:d8cb28bd753726e17f55de23276359654af993fc:'+id}));}
function gDefinitions(lang,topic){
 const sources={spor:'7eeb91a4a8db3dccadfdb1182c716499d16f2505',bilim:'d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf',aile:'a7290489899ee0aad11415b0000bef31bc127e03',act:'05a7809a0598b6a5c0c118c8f06b2e62c54fcb56',artifact:'493ec752ee834eac68903128aa613db6bce7710b'};
 return G.definitions.filter(r=>r[0]===lang&&(!topic||r[1]===topic)).map(([l,t,p,id,w,clue])=>({answer:w.toLocaleUpperCase(lang),clue,sourceId:(lang==='tr'?'kenet:':'oewn:')+sources[p]+':'+id})).filter(e=>alphabet[lang].test(e.answer)&&!e.clue.toLocaleUpperCase(lang).includes(e.answer));
}
function gAlternatives(lang){const idx=lang==='tr'?3:1;return G.visual.map(row=>({answer:row[idx].toLocaleUpperCase(lang),clue:'CLDR · '+row[idx+1]+' · '+row[idx].length,sourceId:annotationId(lang,row[0]).replace(':annotation:',':keywords:')})).filter(e=>alphabet[lang].test(e.answer)&&!e.clue.toLocaleUpperCase(lang).includes(e.answer));}
function iAlternatives(lang){
 const seen=new Set(),out=[];
 for(const [l,emoji,word,tags] of I.visual){if(l!==lang)continue;const answer=word.toLocaleUpperCase(lang),clue='CLDR · '+tags+' · '+word.length;if(!alphabet[lang].test(answer)||!tags||clue.toLocaleUpperCase(lang).includes(answer)||seen.has(clue))continue;seen.add(clue);out.push({answer,clue,sourceId:annotationId(lang,emoji)});}
 return out;
}
function jAlternatives(lang){return J.visual.filter(r=>r[0]===lang).map(([l,emoji,word,description])=>({answer:word.toLocaleUpperCase(lang),clue:description+' · '+word.length,sourceId:annotationId(lang,emoji)})).filter(e=>alphabet[lang].test(e.answer)&&!e.clue.toLocaleUpperCase(lang).includes(e.answer));}
function textAlternative(lang,slot){
 if(!validLang(lang)||typeof slot?.sourceId!=='string'||!slot.sourceId.startsWith('cldr47:annotation:'))return null;
 const entry=[...associations(lang),...expandedAssociations(lang),...gAlternatives(lang),...iAlternatives(lang),...jAlternatives(lang)].find(e=>e.sourceId.replace(':keywords:',':annotation:')===slot.sourceId&&e.answer===(slot.word??slot.answer));return entry?.clue??null;
}
function historyCatalog(lang){
 const tr=lang==='tr',seen=new Map();for(const [number,name] of Access.history){const surname=name.split(' ').at(-1),answer=surname.toLocaleUpperCase('en');if(!alphabet[lang].test(answer)||seen.has(answer))continue;const first=name.slice(0,-surname.length).trim();const clue=tr?'Kaynakta atom numarası '+number+' için keşifçi: '+first+' … Soyadı?':'Registry discovery attribution for atomic number '+number+': '+first+' … Surname?';if(clue.toLocaleUpperCase(lang).includes(answer))continue;seen.set(answer,Object.freeze({answer,clue,sourceId:'periodic:f3ff22f80731a29e13de119db1c6576941bf8a2e:discoverer:'+number}));}return [...seen.values()];
}
function hEntries(lang,history){
 const out=new Map(),clues=new Set();
 const rows=history?H.history.map(([id,source,tr,en,t,e])=>[lang,source+':'+id,lang==='tr'?tr:en,lang==='tr'?t:e]):H.definitions.filter(r=>r[0]===lang);
 for(const [l,id,word,clue] of rows){const answer=word.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||clue.toLocaleUpperCase(lang).includes(answer)||out.has(answer)||clues.has(clue))continue;const sourceId=history?'history-kd05h:'+id:(lang==='tr'?'kenet:d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf:':'oewn:493ec752ee834eac68903128aa613db6bce7710b:')+id;out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(clue);}
 return [...out.values()];
}
function iEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,id,word,clue] of I.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||clue.toLocaleUpperCase(lang).includes(answer)||out.has(answer)||clues.has(clue))continue;out.set(answer,Object.freeze({answer,clue,sourceId:(lang==='tr'?'kenet:d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf:':'oewn:493ec752ee834eac68903128aa613db6bce7710b:')+id}));clues.add(clue);}
 return [...out.values()];
}
function jEntries(lang){const out=new Map(),clues=new Set();for(const [l,id,word,clue] of J.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||clue.toLocaleUpperCase(lang).includes(answer)||out.has(answer)||clues.has(clue))continue;out.set(answer,Object.freeze({answer,clue,sourceId:(lang==='tr'?'kenet:d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf:':'oewn:493ec752ee834eac68903128aa613db6bce7710b:')+id}));clues.add(clue);}return [...out.values()];}
function kEntries(lang){const out=new Map(),clues=new Set();for(const [l,sourceId,word,clue] of K.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||key.includes(answer)||out.has(answer)||clues.has(key))continue;out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}return [...out.values()];}
function kMixed(lang){const prior=catalog(lang,'mixed-v9'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(kEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function lEntries(lang){const out=new Map(),clues=new Set();for(const [l,sourceId,word,clue] of L.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||key.includes(answer)||out.has(answer)||clues.has(key))continue;out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}return [...out.values()];}
function lMixed(lang){const prior=catalog(lang,'mixed-v10'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(lEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function mEntries(lang){const out=new Map(),clues=new Set();for(const [l,sourceId,word,clue] of M.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||key.includes(answer)||out.has(answer)||clues.has(key))continue;out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}return [...out.values()];}
function mMixed(lang){const prior=catalog(lang,'mixed-v11'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(mEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
// N-only reviewed short embedded collisions. No generic substring relaxation.
function nEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of N.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=N.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function nMixed(lang){const prior=catalog(lang,'mixed-v12'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(nEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function oEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of O.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=O.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function oMixed(lang){const prior=catalog(lang,'mixed-v13'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(oEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function pEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of P.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=P.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function pMixed(lang){const prior=catalog(lang,'mixed-v14'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(pEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function qEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of Q.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=Q.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function qMixed(lang){const prior=catalog(lang,'mixed-v15'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(qEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function rEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of R.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=R.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function rMixed(lang){const prior=catalog(lang,'mixed-v16'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(rEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function sEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of S.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=S.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function sMixed(lang){const prior=catalog(lang,'mixed-v17'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(sEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function tEntries(lang){
 const out=new Map(),clues=new Set();
 for(const [l,sourceId,word,clue] of T.definitions){if(l!==lang)continue;const answer=word.normalize('NFC').toLocaleUpperCase(lang),key=clue.normalize('NFC').toLocaleUpperCase(lang);if(!alphabet[lang].test(answer)||!clue||out.has(answer)||clues.has(key))continue;
 if(key.includes(answer)){const allowed=T.embedded.find(r=>r[0]===lang&&r[1]===sourceId&&r[2].toLocaleUpperCase(lang)===answer)?.[3]??[];const hits=(key.match(/[\p{L}\p{N}]+/gu)??[]).filter(t=>t.includes(answer));if(answer.length<3||answer.length>4||!hits.length||hits.some(t=>t.startsWith(answer)||!allowed.includes(t)))continue;}
 out.set(answer,Object.freeze({answer,clue,sourceId}));clues.add(key);}
 return [...out.values()];
}
function tMixed(lang){const prior=catalog(lang,'mixed-v18'),words=new Set(prior.map(e=>e.answer)),clues=new Set(prior.map(e=>e.clue.normalize('NFC').toLocaleUpperCase(lang)));return prior.concat(tEntries(lang).filter(e=>!words.has(e.answer)&&!clues.has(e.clue.normalize('NFC').toLocaleUpperCase(lang))));}
function catalog(lang,category='geo'){
 if(!validLang(lang)||!categories.includes(category))throw Error('Invalid clue category');
 if(category===MIXED_PHONE_CATEGORY)return phoneGroups(lang).flat();
 if(category===RECOVERY_CATEGORY)return Recovery[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_B_CATEGORY)return RecoveryB[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_C_CATEGORY)return RecoveryC[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_AF_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryAF.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_AE_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryAE.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_AD_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryAD.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_AC_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryAC.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_AB_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryAB.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_AA_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryAA.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_Z_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryZ.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_Y_CATEGORY){if(lang!=='tr')throw Error('Invalid clue category');return RecoveryY.tr.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_X_CATEGORY){if(lang!=='en')throw Error('Invalid clue category');return RecoveryX.en.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_W_CATEGORY){if(lang!=='en')throw Error('Invalid clue category');return RecoveryW.en.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_V_CATEGORY){if(lang!=='en')throw Error('Invalid clue category');return RecoveryV.en.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_U_CATEGORY){if(lang!=='en')throw Error('Invalid clue category');return RecoveryU.en.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_T_CATEGORY){if(lang!=='en')throw Error('Invalid clue category');return RecoveryT.en.map(e=>Object.freeze({...e}));}
 if(category===RECOVERY_S_CATEGORY)return RecoveryS[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_R_CATEGORY)return RecoveryR[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_Q_CATEGORY)return RecoveryQ[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_P_CATEGORY)return RecoveryP[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_O_CATEGORY)return RecoveryO[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_N_CATEGORY)return RecoveryN[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_M_CATEGORY)return RecoveryM[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_L_CATEGORY)return RecoveryL[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_K_CATEGORY)return RecoveryK[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_J_CATEGORY)return RecoveryJ[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_I_CATEGORY)return RecoveryI[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_H_CATEGORY)return RecoveryH[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_G_CATEGORY)return RecoveryG[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_F_CATEGORY)return RecoveryF[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_E_CATEGORY)return RecoveryE[lang].map(e=>Object.freeze({...e}));
 if(category===RECOVERY_D_CATEGORY)return RecoveryD[lang].map(e=>Object.freeze({...e}));
 if(category==='geo')return geography(lang);
 if(category==='family-object-definitions')return tEntries(lang);
 if(category==='mixed-v19')return tMixed(lang);
 if(category==='language-shapes-definitions')return sEntries(lang);
 if(category==='mixed-v18')return sMixed(lang);
 if(category==='knowledge-objects-definitions')return rEntries(lang);
 if(category==='mixed-v17')return rMixed(lang);
 if(category==='culture-objects-definitions')return qEntries(lang);
 if(category==='mixed-v16')return qMixed(lang);
 if(category==='learning-landscape-definitions')return pEntries(lang);
 if(category==='mixed-v15')return pMixed(lang);
 if(category==='culture-earth-definitions')return oEntries(lang);
 if(category==='mixed-v14')return oMixed(lang);
 if(category==='life-landscape-definitions')return nEntries(lang);
 if(category==='mixed-v13')return nMixed(lang);
 if(category==='knowledge-nature-definitions')return mEntries(lang);
 if(category==='mixed-v12')return mMixed(lang);
 if(category==='society-culture-definitions')return lEntries(lang);
 if(category==='mixed-v11')return lMixed(lang);
 if(category==='life-learning-definitions')return kEntries(lang);
 if(category==='mixed-v10')return kMixed(lang);
 if(category==='science-definitions')return jEntries(lang);
 if(category==='mixed-v9')return [...new Map([...catalog(lang,'mixed-v8'),...jEntries(lang)].map(e=>[e.answer,e])).values()];
 if(category==='everyday-definitions')return iEntries(lang);
 if(category==='mixed-v8')return [...new Map([...catalog(lang,'mixed-v7'),...iEntries(lang)].map(e=>[e.answer,e])).values()];
 if(category==='general-history'||category==='object-definitions')return hEntries(lang,category==='general-history');
 if(category==='mixed-v7')return [...new Map([...catalog(lang,'mixed-v6'),...hEntries(lang,false),...hEntries(lang,true)].map(e=>[e.answer,e])).values()];
 if(category==='animal-definitions')return definitions(lang);
 if(category==='sport-definitions'||category==='art-definitions')return gDefinitions(lang,category.split('-')[0]);
 if(category==='mixed-v6')return [...new Map([...catalog(lang,'mixed-v5'),...gDefinitions(lang)].map(e=>[e.answer,e])).values()];
 if(category==='mixed-v5')return [...new Map([...catalog(lang,'mixed-v4'),...expandedAssociations(lang),...(lang==='en'?definitions(lang):[])].map(e=>[e.answer,e])).values()];
 if(category==='associations')return associations(lang);
 if(category==='culture-visual')return visualCatalog(lang,category);
 if(category==='science-history')return historyCatalog(lang);
 if(category==='mixed-v4')return [...new Map([...catalog(lang,'mixed-v3'),...associations(lang),...historyCatalog(lang)].map(e=>[e.answer,e])).values()];
 if(category==='mixed-v3')return [...new Map([...catalog(lang,'mixed-v2'),...visualCatalog(lang,'visual')].map(e=>[e.answer,e])).values()];
 if(visualCategories.includes(category))return visualCatalog(lang,category);
 if(category==='mixed-v2')return [...new Map([...catalog(lang,'mixed'),...newCategories.filter(c=>c!=='mixed-v2').flatMap(c=>sourceCatalog(lang,c))].map(e=>[e.answer,e])).values()];
 if(newCategories.includes(category))return sourceCatalog(lang,category);
 const science=ELEMENTS.map(([n,symbol,en,tr])=>({answer:(lang==='tr'?tr:en).toLocaleUpperCase(lang),clue:lang==='tr'?'Atom numarası '+n+', simgesi '+symbol+' olan element?':'Element with atomic number '+n+' and symbol '+symbol+'?',sourceId:'periodic:f3ff22f80731a29e13de119db1c6576941bf8a2e:'+n})).filter(e=>alphabet[lang].test(e.answer)&&!e.clue.toLocaleUpperCase(lang).includes(e.answer));
 const entries=category==='science'?science:[...geography(lang),...science];return [...new Map(entries.map(e=>[e.answer,Object.freeze(e)])).values()];
}
const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
const phoneGroupCache=new Map();
function phoneGroups(lang){
 if(phoneGroupCache.has(lang))return phoneGroupCache.get(lang);
 const sets=[['geo','world'],['science','science-history','science-definitions','nature'],['general-history','culture-visual','art-definitions','sport-definitions'],['languages','technology'],['object-definitions','everyday-definitions','animal-definitions','associations'],availableCategories(lang).filter(k=>k.startsWith('v1-recovery-preview-'))];
 const seen=new Set(),groups=sets.map(keys=>keys.filter(k=>availableCategories(lang).includes(k)).flatMap(k=>catalog(lang,k)).filter(e=>{if(/^kenet:/i.test(e.sourceId)||seen.has(e.answer))return false;seen.add(e.answer);return true;}));
 phoneGroupCache.set(lang,groups);return groups;
}
function mixedPhone(lang,difficulty,seed){
 const groups=phoneGroups(lang),byWord=new Map(groups.flat().map(e=>[e.answer,e])),topics=new Map(groups.flatMap((g,i)=>g.map(e=>[e.answer,i])));
 let rng=seed;const random=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return Math.floor(rng/4294967296*n);};
 for(let attempt=0;attempt<32;attempt++){
  const pool=groups.flatMap(g=>{const a=g.slice();for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,24).map(e=>e.answer);});
  let base;try{base=C.generate({lang,difficulty,seed:random(0x100000000)},pool);}catch(_){continue;}
  const selected=base.slots.map(s=>topics.get(s.word));if(new Set(selected).size<3||selected.filter(x=>x===0).length>1)continue;
  return {version:MIXED_PHONE_VERSION,category:MIXED_PHONE_CATEGORY,lang,difficulty,seed,size:base.size,slots:base.slots.map(s=>({...s,clue:byWord.get(s.word).clue,sourceId:byWord.get(s.word).sourceId})),entries:{},hints:[]};
 }
 throw Error('Unable to generate diverse crossword');
}
function create({lang='tr',difficulty='easy',seed=1,category='geo'}={}){if(!validLang(lang)||!difficulties.includes(difficulty)||!uint(seed))throw Error('Invalid clue crossword options');if(category===MIXED_PHONE_CATEGORY)return mixedPhone(lang,difficulty,seed);const entries=catalog(lang,category),byWord=new Map(entries.map(e=>[e.answer,e]));const base=C.generate({lang,difficulty,seed},entries.map(e=>e.answer));return {version:category===RECOVERY_AF_CATEGORY?RECOVERY_AF_VERSION:category===RECOVERY_AE_CATEGORY?RECOVERY_AE_VERSION:category===RECOVERY_AD_CATEGORY?RECOVERY_AD_VERSION:category===RECOVERY_AC_CATEGORY?RECOVERY_AC_VERSION:category===RECOVERY_AB_CATEGORY?RECOVERY_AB_VERSION:category===RECOVERY_AA_CATEGORY?RECOVERY_AA_VERSION:category===RECOVERY_Z_CATEGORY?RECOVERY_Z_VERSION:category===RECOVERY_Y_CATEGORY?RECOVERY_Y_VERSION:category===RECOVERY_X_CATEGORY?RECOVERY_X_VERSION:category===RECOVERY_W_CATEGORY?RECOVERY_W_VERSION:category===RECOVERY_V_CATEGORY?RECOVERY_V_VERSION:category===RECOVERY_U_CATEGORY?RECOVERY_U_VERSION:category===RECOVERY_T_CATEGORY?RECOVERY_T_VERSION:category===RECOVERY_S_CATEGORY?RECOVERY_S_VERSION:category===RECOVERY_R_CATEGORY?RECOVERY_R_VERSION:category===RECOVERY_Q_CATEGORY?RECOVERY_Q_VERSION:category===RECOVERY_P_CATEGORY?RECOVERY_P_VERSION:category===RECOVERY_O_CATEGORY?RECOVERY_O_VERSION:category===RECOVERY_N_CATEGORY?RECOVERY_N_VERSION:category===RECOVERY_M_CATEGORY?RECOVERY_M_VERSION:category===RECOVERY_L_CATEGORY?RECOVERY_L_VERSION:category===RECOVERY_K_CATEGORY?RECOVERY_K_VERSION:category===RECOVERY_J_CATEGORY?RECOVERY_J_VERSION:category===RECOVERY_I_CATEGORY?RECOVERY_I_VERSION:category===RECOVERY_H_CATEGORY?RECOVERY_H_VERSION:category===RECOVERY_G_CATEGORY?RECOVERY_G_VERSION:category===RECOVERY_F_CATEGORY?RECOVERY_F_VERSION:category===RECOVERY_E_CATEGORY?RECOVERY_E_VERSION:category===RECOVERY_D_CATEGORY?RECOVERY_D_VERSION:category===RECOVERY_C_CATEGORY?RECOVERY_C_VERSION:category===RECOVERY_B_CATEGORY?RECOVERY_B_VERSION:category===RECOVERY_CATEGORY?RECOVERY_VERSION:category==='geo'?VERSION:tCategories.includes(category)?T_VERSION:sCategories.includes(category)?S_VERSION:rCategories.includes(category)?R_VERSION:qCategories.includes(category)?Q_VERSION:pCategories.includes(category)?P_VERSION:oCategories.includes(category)?O_VERSION:nCategories.includes(category)?N_VERSION:mCategories.includes(category)?M_VERSION:lCategories.includes(category)?L_VERSION:kCategories.includes(category)?K_VERSION:jCategories.includes(category)?J_VERSION:iCategories.includes(category)?I_VERSION:hCategories.includes(category)?H_VERSION:gCategories.includes(category)?G_VERSION:definitionCategories.includes(category)?DEFINITION_VERSION:accessCategories.includes(category)?ACCESS_VERSION:visualCategories.includes(category)?VISUAL_VERSION:newCategories.includes(category)?NEXT_VERSION:CONTENT_VERSION,...(category==='geo'?{}:{category}),lang,difficulty,seed,size:base.size,slots:base.slots.map(s=>({...s,clue:byWord.get(s.word).clue,sourceId:byWord.get(s.word).sourceId})),entries:{},hints:[]};}
function solution(p){const out={};for(const s of p.slots)s.cells.forEach((c,i)=>out[c]=s.word[i]);return out;}
function enter(p,cell,value){if(!Number.isInteger(cell)||!Object.prototype.hasOwnProperty.call(solution(p),cell)||p.hints.includes(cell)||typeof value!=='string'||[...value].length>1)return p;const letter=value.normalize('NFC').toLocaleUpperCase(p.lang);if(letter!==''&&!single[p.lang].test(letter))return p;const entries={...p.entries};if(letter==='')delete entries[cell];else entries[cell]=letter;if(JSON.stringify(entries)===JSON.stringify(p.entries))return p;return {...p,entries};}
function hint(p,cell){const answer=solution(p)[cell];if(!Number.isInteger(cell)||!answer||p.hints.includes(cell))return p;return {...p,entries:{...p.entries,[cell]:answer},hints:p.hints.concat(cell)};}
const progress=p=>p.slots.filter(s=>s.cells.every((c,i)=>p.entries[c]===s.word[i])).length;
const complete=p=>progress(p)===p.slots.length;
function restore(raw){if(typeof raw!=='string'||raw.length>32000)throw Error('Invalid clue crossword save');const p=JSON.parse(raw);if(!p||![VERSION,CONTENT_VERSION,NEXT_VERSION,VISUAL_VERSION,ACCESS_VERSION,DEFINITION_VERSION,G_VERSION,H_VERSION,I_VERSION,J_VERSION,K_VERSION,L_VERSION,M_VERSION,N_VERSION,O_VERSION,P_VERSION,Q_VERSION,R_VERSION,S_VERSION,T_VERSION,RECOVERY_VERSION,RECOVERY_B_VERSION,RECOVERY_C_VERSION,RECOVERY_D_VERSION,RECOVERY_E_VERSION,RECOVERY_F_VERSION,RECOVERY_G_VERSION,RECOVERY_H_VERSION,RECOVERY_I_VERSION,RECOVERY_J_VERSION,RECOVERY_K_VERSION,RECOVERY_L_VERSION,RECOVERY_M_VERSION,RECOVERY_N_VERSION,RECOVERY_O_VERSION,RECOVERY_P_VERSION,RECOVERY_Q_VERSION,RECOVERY_R_VERSION,RECOVERY_S_VERSION,RECOVERY_T_VERSION,RECOVERY_U_VERSION,RECOVERY_V_VERSION,RECOVERY_W_VERSION,RECOVERY_X_VERSION,RECOVERY_Y_VERSION,RECOVERY_Z_VERSION,RECOVERY_AA_VERSION,RECOVERY_AB_VERSION,RECOVERY_AC_VERSION,RECOVERY_AD_VERSION,RECOVERY_AE_VERSION,RECOVERY_AF_VERSION,MIXED_PHONE_VERSION].includes(p.version)||p.version===MIXED_PHONE_VERSION&&p.category!==MIXED_PHONE_CATEGORY||p.version===RECOVERY_AF_VERSION&&(p.category!==RECOVERY_AF_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_AE_VERSION&&(p.category!==RECOVERY_AE_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_AD_VERSION&&(p.category!==RECOVERY_AD_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_AC_VERSION&&(p.category!==RECOVERY_AC_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_AB_VERSION&&(p.category!==RECOVERY_AB_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_AA_VERSION&&(p.category!==RECOVERY_AA_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_Z_VERSION&&(p.category!==RECOVERY_Z_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_Y_VERSION&&(p.category!==RECOVERY_Y_CATEGORY||p.lang!=='tr')||p.version===RECOVERY_X_VERSION&&(p.category!==RECOVERY_X_CATEGORY||p.lang!=='en')||p.version===RECOVERY_W_VERSION&&(p.category!==RECOVERY_W_CATEGORY||p.lang!=='en')||p.version===RECOVERY_V_VERSION&&(p.category!==RECOVERY_V_CATEGORY||p.lang!=='en')||p.version===RECOVERY_U_VERSION&&(p.category!==RECOVERY_U_CATEGORY||p.lang!=='en')||p.version===RECOVERY_T_VERSION&&(p.category!==RECOVERY_T_CATEGORY||p.lang!=='en')||p.version===RECOVERY_S_VERSION&&p.category!==RECOVERY_S_CATEGORY||p.version===RECOVERY_R_VERSION&&p.category!==RECOVERY_R_CATEGORY||p.version===RECOVERY_Q_VERSION&&p.category!==RECOVERY_Q_CATEGORY||p.version===RECOVERY_P_VERSION&&p.category!==RECOVERY_P_CATEGORY||p.version===RECOVERY_O_VERSION&&p.category!==RECOVERY_O_CATEGORY||p.version===RECOVERY_N_VERSION&&p.category!==RECOVERY_N_CATEGORY||p.version===RECOVERY_M_VERSION&&p.category!==RECOVERY_M_CATEGORY||p.version===RECOVERY_L_VERSION&&p.category!==RECOVERY_L_CATEGORY||p.version===RECOVERY_K_VERSION&&p.category!==RECOVERY_K_CATEGORY||p.version===RECOVERY_J_VERSION&&p.category!==RECOVERY_J_CATEGORY||p.version===RECOVERY_I_VERSION&&p.category!==RECOVERY_I_CATEGORY||p.version===RECOVERY_H_VERSION&&p.category!==RECOVERY_H_CATEGORY||p.version===RECOVERY_G_VERSION&&p.category!==RECOVERY_G_CATEGORY||p.version===RECOVERY_F_VERSION&&p.category!==RECOVERY_F_CATEGORY||p.version===RECOVERY_E_VERSION&&p.category!==RECOVERY_E_CATEGORY||p.version===RECOVERY_D_VERSION&&p.category!==RECOVERY_D_CATEGORY||p.version===RECOVERY_C_VERSION&&p.category!==RECOVERY_C_CATEGORY||p.version===RECOVERY_B_VERSION&&p.category!==RECOVERY_B_CATEGORY||p.version===RECOVERY_VERSION&&p.category!==RECOVERY_CATEGORY||p.version===VERSION&&Object.prototype.hasOwnProperty.call(p,'category')||p.version===CONTENT_VERSION&&!['science','mixed'].includes(p.category)||p.version===NEXT_VERSION&&!newCategories.includes(p.category)||p.version===VISUAL_VERSION&&!visualCategories.includes(p.category)||p.version===ACCESS_VERSION&&!accessCategories.includes(p.category)||p.version===DEFINITION_VERSION&&!definitionCategories.includes(p.category)||p.version===G_VERSION&&!gCategories.includes(p.category)||p.version===H_VERSION&&!hCategories.includes(p.category)||p.version===I_VERSION&&!iCategories.includes(p.category)||p.version===J_VERSION&&!jCategories.includes(p.category)||p.version===K_VERSION&&!kCategories.includes(p.category)||p.version===L_VERSION&&!lCategories.includes(p.category)||p.version===M_VERSION&&!mCategories.includes(p.category)||p.version===N_VERSION&&!nCategories.includes(p.category)||p.version===O_VERSION&&!oCategories.includes(p.category)||p.version===P_VERSION&&!pCategories.includes(p.category)||p.version===Q_VERSION&&!qCategories.includes(p.category)||p.version===R_VERSION&&!rCategories.includes(p.category)||p.version===S_VERSION&&!sCategories.includes(p.category)||p.version===T_VERSION&&!tCategories.includes(p.category)||!p.entries||typeof p.entries!=='object'||Array.isArray(p.entries)||!Array.isArray(p.hints)||new Set(p.hints).size!==p.hints.length||!uint(p.seed))throw Error('Invalid clue crossword save');const q=create(p);if(q.version!==p.version||q.size!==p.size||JSON.stringify(q.slots)!==JSON.stringify(p.slots))throw Error('Invalid clue crossword save');const sol=solution(q);for(const [k,v] of Object.entries(p.entries)){if(!Object.prototype.hasOwnProperty.call(sol,k)||typeof v!=='string'||!single[q.lang].test(v))throw Error('Invalid clue crossword letter');}if(p.hints.some(c=>!Number.isInteger(c)||!sol[c]||p.entries[c]!==sol[c]))throw Error('Invalid clue crossword hint');return {...q,entries:{...p.entries},hints:p.hints.slice()};}
return {MIXED_PHONE_CATEGORY,MIXED_PHONE_VERSION,VERSION,CONTENT_VERSION,NEXT_VERSION,VISUAL_VERSION,ACCESS_VERSION,DEFINITION_VERSION,G_VERSION,H_VERSION,I_VERSION,J_VERSION,K_VERSION,L_VERSION,M_VERSION,N_VERSION,O_VERSION,P_VERSION,Q_VERSION,R_VERSION,S_VERSION,T_VERSION,availableCategories,textAlternative,categories,difficulties,catalog,create,enter,hint,solution,progress,complete,restore};
});
