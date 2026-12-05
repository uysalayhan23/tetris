/* Kelime Yağmuru: offline one-letter falling-word puzzle, never tied to campaign saves. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalWordRain=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const WIDTH=8,HEIGHT=12,BOMB_AFTER=7,MAX_STAGE=5;
  const PACKS=Object.freeze({
    en:[
      [{word:'CAT',translation:'KEDİ'},{word:'SUN',translation:'GÜNEŞ'},{word:'DOG',translation:'KÖPEK'}],
      [{word:'BOOK',translation:'KİTAP'},{word:'TREE',translation:'AĞAÇ'},{word:'MOON',translation:'AY'}],
      [{word:'APPLE',translation:'ELMA'},{word:'WATER',translation:'SU'},{word:'LIGHT',translation:'IŞIK'}],
      [{word:'BREAD',translation:'EKMEK'},{word:'HOUSE',translation:'EV'},{word:'RIVER',translation:'NEHİR'}],
      [{word:'GARDEN',translation:'BAHÇE'},{word:'FLOWER',translation:'ÇİÇEK'},{word:'ORANGE',translation:'PORTAKAL'}]
    ],
    tr:[
      [{word:'BAL',translation:'HONEY'},{word:'KAR',translation:'SNOW'},{word:'GÜL',translation:'ROSE'}],
      [{word:'ELMA',translation:'APPLE'},{word:'KEDİ',translation:'CAT'},{word:'MASA',translation:'TABLE'}],
      [{word:'KİTAP',translation:'BOOK'},{word:'KALEM',translation:'PENCIL'},{word:'GÜNEŞ',translation:'SUN'}],
      [{word:'DENİZ',translation:'SEA'},{word:'BULUT',translation:'CLOUD'},{word:'YAPRAK',translation:'LEAF'}],
      [{word:'BAHÇE',translation:'GARDEN'},{word:'YAĞMUR',translation:'RAIN'},{word:'KELEBEK',translation:'BUTTERFLY'}]
    ]
  });
  // KD-01: fixed, authored starter translations; future downloadable catalogs need a separate version.
  const ROUND_SIZE=50;
  const EXTRA_PAIRS=`ANT KARINCA
BEE ARI
FOX TİLKİ
OWL BAYKUŞ
COW İNEK
PIG DOMUZ
HEN TAVUK
DUCK ÖRDEK
GOAT KEÇİ
SHEEP KOYUN
DONKEY EŞEK
MOUSE FARE
RAT SIÇAN
FROG KURBAĞA
SNAKE YILAN
LION ASLAN
TIGER KAPLAN
BEAR AYI
WOLF KURT
ZEBRA ZEBRA
CAMEL DEVE
RABBIT TAVŞAN
DEER GEYİK
EAGLE KARTAL
CROW KARGA
SWAN KUĞU
DOVE GÜVERCİN
PARROT PAPAĞAN
WHALE BALİNA
CRAB YENGEÇ
SPIDER ÖRÜMCEK
BEETLE BÖCEK
FISH BALIK
BIRD KUŞ
NEST YUVA
TAIL KUYRUK
WING KANAT
BEAK GAGA
FEATHER TÜY
PAW PENÇE
HORN BOYNUZ
FUR KÜRK
EGG YUMURTA
MILK SÜT
CHEESE PEYNİR
YOGURT YOĞURT
BUTTER TEREYAĞI
SOUP ÇORBA
RICE PİRİNÇ
PASTA MAKARNA
SALT TUZ
SUGAR ŞEKER
TEA ÇAY
COFFEE KAHVE
LEMON LİMON
PEAR ARMUT
PLUM ERİK
PEACH ŞEFTALİ
CHERRY KİRAZ
GRAPE ÜZÜM
MELON KAVUN
BANANA MUZ
FIG İNCİR
OLIVE ZEYTİN
ONION SOĞAN
GARLIC SARIMSAK
CARROT HAVUÇ
POTATO PATATES
TOMATO DOMATES
PEPPER BİBER
BEAN FASULYE
PEA BEZELYE
LENTIL MERCİMEK
CABBAGE LAHANA
SPINACH ISPANAK
LETTUCE MARUL
PUMPKIN KABAK
CORN MISIR
WHEAT BUĞDAY
OAT YULAF
BARLEY ARPA
PLATE TABAK
BOWL KASE
SPOON KAŞIK
FORK ÇATAL
KNIFE BIÇAK
GLASS BARDAK
BOTTLE ŞİŞE
OVEN FIRIN
STOVE OCAK
PAN TAVA
POT TENCERE
CHAIR SANDALYE
DOOR KAPI
WINDOW PENCERE
WALL DUVAR
ROOF ÇATI
FLOOR ZEMİN
ROOM ODA
BED YATAK
PILLOW YASTIK
CARPET HALI
CURTAIN PERDE
MIRROR AYNA
CLOCK SAAT
LAMP LAMBA
CANDLE MUM
SOAP SABUN
TOWEL HAVLU
BRUSH FIRÇA
COMB TARAK
BROOM SÜPÜRGE
BUCKET KOVA
BASKET SEPET
BOX KUTU
BAG ÇANTA
LOCK KİLİT
KEY ANAHTAR
BELL ZİL
PHONE TELEFON
RADIO RADYO
CAMERA KAMERA
SCREEN EKRAN
CABLE KABLO
BATTERY PİL
MOTOR MOTOR
ROBOT ROBOT
SENSOR SENSÖR
MAGNET MIKNATIS
SCREW VİDA
HAMMER ÇEKİÇ
NAIL ÇİVİ
SAW TESTERE
DRILL MATKAP
PLIERS PENSE
RULER CETVEL
PAPER KAĞIT
ERASER SİLGİ
INK MÜREKKEP
LETTER MEKTUP
STAMP PUL
MAP HARİTA
ATLAS ATLAS
GLOBE KÜRE
SCHOOL OKUL
LESSON DERS
STUDENT ÖĞRENCİ
TEACHER ÖĞRETMEN
EXAM SINAV
CLASS SINIF
DESK SIRA
CHALK TEBEŞİR
BOARD TAHTA
STORY ÖYKÜ
POEM ŞİİR
SONG ŞARKI
MUSIC MÜZİK
PIANO PİYANO
GUITAR GİTAR
DRUM DAVUL
FLUTE FLÜT
VIOLIN KEMAN
DANCE DANS
PAINT BOYA
COLOR RENK
SHAPE ŞEKİL
CIRCLE DAİRE
SQUARE KARE
TRIANGLE ÜÇGEN
NUMBER SAYI
ZERO SIFIR
FOUR DÖRT
FIVE BEŞ
SEVEN YEDİ
EIGHT SEKİZ
NINE DOKUZ
BRICK TUĞLA
TILE FAYANS
HUNDRED YÜZ
FOREST ORMAN
ISLAND ADA
LAKE GÖL
OCEAN OKYANUS
BEACH SAHİL
COAST KIYI
VALLEY VADİ
HILL TEPE
MOUNTAIN DAĞ
ROCK KAYA
STONE TAŞ
SAND KUM
SOIL TOPRAK
MUD ÇAMUR
GRASS ÇİMEN
MOSS YOSUN
ROOT KÖK
BRANCH DAL
SEED TOHUM
FRUIT MEYVE
BARK KABUK
THORN DİKEN
CACTUS KAKTÜS
TULIP LALE
DAISY PAPATYA
VIOLET MENEKŞE
LILY ZAMBAK
PINE ÇAM
CEDAR SEDİR
WILLOW SÖĞÜT
POPLAR KAVAK
WALNUT CEVİZ
ALMOND BADEM
HAZELNUT FINDIK
STORM FIRTINA
WIND YEL
FOG SİS
FROST KIRAĞI
ICE BUZ
HAIL DOLU
DAWN ŞAFAK
NIGHT GECE
DAY GÜN
WEEK HAFTA
YEAR YIL
SPRING İLKBAHAR
SUMMER YAZ
AUTUMN SONBAHAR
WINTER KIŞ
STAR YILDIZ
PLANET GEZEGEN
GALAXY GALAKSİ
SPACE UZAY
EARTH DÜNYA
SKY GÖKYÜZÜ
AIR HAVA
FIRE ATEŞ
SMOKE DUMAN
ASH KÜL
SHADOW GÖLGE
DARK KARANLIK
HEART KALP
BRAIN BEYİN
FINGER PARMAK
FOOT AYAK
HEEL TOPUK
KNEE DİZ
ARM KOL
ELBOW DİRSEK
SHOULDER OMUZ
NECK BOYUN
HEAD BAŞ
EYE GÖZ
EAR KULAK
NOSE BURUN
MOUTH AĞIZ
LIP DUDAK
TOOTH DİŞ
TONGUE DİL
HAIR SAÇ
SKIN DERİ
BONE KEMİK
BLOOD KAN
MUSCLE KAS
LUNG AKCİĞER
KIDNEY BÖBREK
STOMACH MİDE
FACE YÜZ
CHEEK YANAK
CHIN ÇENE
BROW KAŞ
MOTHER ANNE
FATHER BABA
UNCLE AMCA
AUNT TEYZE
COUSIN KUZEN
CHILD ÇOCUK
BABY BEBEK
FRIEND ARKADAŞ
GUEST MİSAFİR
DOCTOR DOKTOR
NURSE HEMŞİRE
DRIVER ŞOFÖR
PILOT PİLOT
FARMER ÇİFTÇİ
BAKER FIRINCI
COOK AŞÇI
TAILOR TERZİ
FISHER BALIKÇI
ARTIST SANATÇI
WRITER YAZAR
ACTOR OYUNCU
JUDGE HAKİM
LAWYER AVUKAT
SOLDIER ASKER
POLICE POLİS
CASHIER KASİYER
WORKER İŞÇİ
SHOP DÜKKAN
MARKET MARKET
BANK BANKA
HOTEL OTEL
PARK PARK
MUSEUM MÜZE
THEATRE TİYATRO
STATION İSTASYON
BRIDGE KÖPRÜ
TUNNEL TÜNEL
STREET SOKAK
AVENUE CADDE
ROAD YOL
CITY ŞEHİR
VILLAGE KÖY
COUNTRY ÜLKE
CAPITAL BAŞKENT
TRAIN TREN
BUS OTOBÜS
TRUCK KAMYON
SHIP GEMİ
BOAT TEKNE
PLANE UÇAK
BICYCLE BİSİKLET
TAXI TAKSİ
WHEEL TEKERLEK
TICKET BİLET
SUITCASE VALİZ
SHIRT GÖMLEK
JACKET CEKET
COAT PALTO
DRESS ELBİSE
SKIRT ETEK
SOCK ÇORAP
SHOE AYAKKABI
BOOT ÇİZME
HAT ŞAPKA
SCARF ATKI
GLOVE ELDİVEN
BELT KEMER
BUTTON DÜĞME
ZIPPER FERMUAR
POCKET CEP
FABRIC KUMAŞ
COTTON PAMUK
WOOL YÜN
SILK İPEK
NEEDLE İĞNE
THREAD İPLİK
GOLD ALTIN
SILVER GÜMÜŞ
COPPER BAKIR
IRON DEMİR
STEEL ÇELİK
WOOD AHŞAP
PLASTIC PLASTİK
RUBBER KAUÇUK
MARBLE MERMER
CRYSTAL KRİSTAL
DIAMOND ELMAS
PEARL İNCİ`.split('\n').map(line=>line.split(' '));
  const EXTENDED_PACKS={en:[],tr:[]},ALL={en:[],tr:[]},ALPHABETS={en:new Set(),tr:new Set()},EXTENDED_ALPHABETS={en:new Set(),tr:new Set()};
  for(const language of ['en','tr']){
    const index=language==='en'?0:1,used=new Set();
    for(const stage of PACKS[language])for(const entry of stage)used.add(entry.word);
    const extra=[];
    for(const pair of EXTRA_PAIRS){
      const word=pair[index];if(used.has(word))continue;
      used.add(word);extra.push({word,translation:pair[1-index]});
    }
    for(const stage of PACKS[language]){
      const pack=stage.concat(extra.splice(0,ROUND_SIZE-stage.length));
      if(pack.length!==ROUND_SIZE)throw new Error('Incomplete 50-word catalog');
      EXTENDED_PACKS[language].push(Object.freeze(pack.map(entry=>Object.freeze({...entry}))));
      for(const entry of stage){ALL[language].push(entry);for(const letter of entry.word)ALPHABETS[language].add(letter);}
      for(const entry of pack)for(const letter of entry.word)EXTENDED_ALPHABETS[language].add(letter);
    }
    Object.freeze(EXTENDED_PACKS[language]);
  }
  Object.freeze(EXTENDED_PACKS);
  // KD-02C lexical data: FreeDict tur-eng 0.3, GPL-2.0-or-later; see licenses/freedict-NOTICE.txt.
  const KD02C_PAIRS=`ADDRESS ADRES
ACACIA AKASYA
ACROBAT AKROBAT
AQUARIUM AKVARYUM
EVENING AKŞAM
ALLOY ALAŞIM
ALBUM ALBÜM
FLAME ALEV
ALPHABET ALFABE
SIX ALTI
ANTENNA ANTEN
ANTIQUE ANTİKA
ARENA ARENA
ASPHALT ASFALT
ATHLETE SPORCU
ATOM ATOM
CHIMNEY BACA
LUGGAGE BAGAJ
BALCONY BALKON
BALLOON BALON
AXE BALTA
WEST BATI
FLAG BAYRAK
BODY BEDEN
WAIT BEKLEMEK
BARBER BERBER
STEAK BİFTEK
BRACELET BİLEZİK
BUILDING BİNA
ONE BİR
UNITY BİRLİK
EMPTY BOŞ
LEAFLET BROŞÜR
TODAY BUGÜN
FIND BULMAK
CHAPTER BÖLÜM
LARGE BÜYÜK
ALGEBRA CEBİR
ANSWER CEVAP
GAZELLE CEYLAN
ALWAYS DAİMA
CALF DANA
NARROW DAR
GIANT DEV
LISTEN DİNLEMEK
DIPLOMA DİPLOMA
DIALOGUE DİYALOG
DOLLAR DOLAR
EAST DOĞU
BIRTH DOĞUM
STOP DURMAK
FALL DÜŞMEK
THINK DÜŞÜNMEK
BARRIER ENGEL
OLD ESKİ
YES EVET
FUN EĞLENCE
IDEA FİKİR
ELEPHANT FİL
PHYSICS FİZİK
FORMULA FORMÜL
BRAKE FREN
FOUNTAIN FISKİYE
COME GELMEK
WIDTH GENİŞLİK
GEOMETRY GEOMETRİ
BRING GETİRMEK
ENTER GİRMEK
GREY GRİ
GROUP GRUP
AGENDA GÜNDEM
NOISE GÜRÜLTÜ
MOTH GÜVE
BEAUTY GÜZELLİK
ACTION HAREKET
ANIMAL HAYVAN
SYLLABLE HECE
TARGET HEDEF
CLIMATE İKLİM
BELIEVE İNANMAK
BELIEF İNANÇ
ALTITUDE İRTİFA
NAME İSİM
DRINK İÇMEK
HEAR İŞİTMEK
GEOLOGY JEOLOJİ
CAGE KAFES
TIN KALAY
CALORIE KALORİ
CANAL KANAL
CANARY KANARYA
CHAOS KAOS
CAPTAIN KAPTAN
ELM KARAAĞAÇ
CARD KART
CYCLONE KASIRGA
CATEGORY KATEGORİ
APRICOT KAYISI
TOWN KENT
CELERY KEREVİZ`.split('\n').map(line=>line.split(' '));
  const CATALOG_PACKS=Object.freeze(Object.fromEntries(['en','tr'].map((language,index)=>[language,Object.freeze(EXTENDED_PACKS[language].map((pack,stage)=>Object.freeze(pack.concat(KD02C_PAIRS.slice(stage*20,(stage+1)*20).map(pair=>Object.freeze({word:pair[index],translation:pair[1-index]}))))))])));
  const CATALOG_ALPHABETS=Object.fromEntries(['en','tr'].map(language=>[language,new Set(CATALOG_PACKS[language].flatMap(pack=>pack.flatMap(entry=>[...entry.word])))]));
  const newPractice=(language,stage,word)=>word!==null&&!EXTENDED_PACKS[language][stage-1].some(entry=>entry.word===word);
  const extendedPractice=(language,stage,word)=>word!==null&&!PACKS[language][stage-1].some(entry=>entry.word===word);
  const targetPack=(language,stage,roundSize,practiceWord)=>
    newPractice(language,stage,practiceWord)?CATALOG_PACKS[language][stage-1]:roundSize===ROUND_SIZE||extendedPractice(language,stage,practiceWord)?EXTENDED_PACKS[language][stage-1]:PACKS[language][stage-1];
  const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  // Pin every published catalog. Never edit kd01-v1 order or translations in place.
  const CATALOG_VERSION='kd02c-v1';
  const supportedCatalog=version=>version==='kd01-v1'||version===CATALOG_VERSION;
  function versionedPack(language,stage,version,orderSeed){
    if(!supportedCatalog(version)||!integer(orderSeed,0,0xffffffff))throw new RangeError('Invalid word catalog');
    const pack=(version==='kd01-v1'?EXTENDED_PACKS:CATALOG_PACKS)[language][stage-1].slice();let rng=orderSeed>>>0;
    // Preserve the familiar introductory three words; shuffle the remaining pool, then take 47.
    for(let i=pack.length-1;i>3;i--){rng=(Math.imul(1664525,rng)+1013904223)>>>0;const j=3+rng%(i-2);[pack[i],pack[j]]=[pack[j],pack[i]];}
    return pack.slice(0,ROUND_SIZE);
  }
  // Graded hints are a presentation-only learning aid, never saved as a game move.
  // A spread preserves Turkish dotted İ/Ğ/Ü as distinct, correctly ordered letters.
  function hintPattern(word,step){
    if(typeof word!=='string'||![...word].length||!integer(step,0,3))throw new RangeError('Invalid Moon Lantern hint');
    const letters=[...word];
    if(step===3)return word;
    return letters.map((letter,i)=>step>=1&&i===0||step===2&&i===letters.length-1?letter:'▢').join(' ');
  }
  function parameters({language='en',stage=1,seed=1,queue,practiceWord=null,roundSize=3,catalogVersion,orderSeed}={}){
    if(language!=='en'&&language!=='tr')throw new RangeError('Invalid word language');
    if(!integer(stage,1,MAX_STAGE))throw new RangeError('Invalid word stage');
    if(!integer(seed,0,0xffffffff))throw new RangeError('Invalid word seed');
    if(![3,ROUND_SIZE].includes(roundSize)||practiceWord!==null&&roundSize!==3)throw new RangeError('Invalid round size');
    if(practiceWord!==null&&(typeof practiceWord!=='string'||!CATALOG_PACKS[language][stage-1].some(entry=>entry.word===practiceWord)))throw new RangeError('Invalid practice word');
    if(catalogVersion!==undefined||orderSeed!==undefined){if(roundSize!==ROUND_SIZE||practiceWord!==null)throw new RangeError('Invalid word catalog');versionedPack(language,stage,catalogVersion,orderSeed);}
    const allowed=new Set([...(practiceWord||PACKS[language][stage-1][0].word)]);
    if(queue!==undefined&&(!Array.isArray(queue)||queue.length>96||!queue.every(letter=>typeof letter==='string'&&[...letter].length===1&&allowed.has(letter))))throw new RangeError('Invalid letter queue');
    return {language,stage,seed,queue,practiceWord,roundSize,catalogVersion,orderSeed};
  }
  class FallingWords{
    constructor(opts){
      const {language,stage,seed,queue,practiceWord,roundSize,catalogVersion,orderSeed}=parameters(opts);
      this.language=language;this.stage=stage;this.practiceWord=practiceWord;this.roundSize=roundSize;
      this.catalogVersion=catalogVersion;this.orderSeed=orderSeed;
      const pack=catalogVersion===undefined?targetPack(language,stage,roundSize,practiceWord):versionedPack(language,stage,catalogVersion,orderSeed);
      this.targets=(practiceWord?pack.filter(entry=>entry.word===practiceWord):pack).map(item=>({...item}));
      this.board=Array.from({length:HEIGHT},()=>Array(WIDTH).fill(null));
      this._rng=(seed>>>0)||1;this.queue=queue?queue.slice():[];
      this.wordsSolved=0;this.score=0;this.missStreak=0;this.bombsEarned=0;this.bombsUsed=0;
      this.combo=0;this.bestCombo=0;this.reviewDue=[];this.prismEcho=0;this.weaveRelay=null;this.weaveBridge=null;
      this.status='playing';this.elapsed=0;this.lastEvent=null;this.active=null;this._spawn();
    }
    _random(){this._rng=(Math.imul(1664525,this._rng)+1013904223)>>>0;return this._rng;}
    _target(){return this.targets[this.wordsSolved]||this.targets[this.reviewDue[0]]||null;}
    _bombThreshold(){const target=this._target();return target?Math.max(BOMB_AFTER,[...target.word].length+1):BOMB_AFTER;}
    _refill(){
      const letters=[...this._target().word];
      for(let i=letters.length-1;i>0;i--){const j=this._random()%(i+1);[letters[i],letters[j]]=[letters[j],letters[i]];}
      const target=[...this._target().word];
      if(letters.join('')===target.join('')&&new Set(letters).size>1){const j=letters.findIndex(c=>c!==letters[0]);[letters[0],letters[j]]=[letters[j],letters[0]];}
      // A full bag still contains every required letter. Some bags end with one
      // adjacent duplicate: the entire solvable bag arrives before the extra
      // letter, which is discarded if the target has already been completed.
      if(letters.length>1&&((this._rng>>>24)&3)===0){letters.push(letters[letters.length-1]);}
      this.queue.push(...letters);
    }
    _spawn(){
      if(this.status!=='playing')return;
      const bomb=this.missStreak>=this._bombThreshold();
      if(!bomb&&!this.queue.length)this._refill();
      const value=bomb?'💣':this.queue.shift();
      if(!bomb&&!this.queue.length)this._refill();
      const x=[3,4,2,5,1,6,0,7].find(column=>this.board[0][column]===null);
      if(x===undefined){this.active=null;this.status='lost';this.lastEvent={type:'lost'};return;}
      if(bomb)this.bombsEarned++;
      this.active={kind:bomb?'bomb':'letter',value,x,y:0};
      if(bomb)this.active.axis=this.bombsEarned%3===0?'cross':this.bombsEarned%2?'row':'column';
    }
    _bombPreview(){
      const active=this.active;
      if(active?.kind!=='bomb')return null;
      let row=active.y;
      while(this._free(active.x,row+1))row++;
      // The same landing cell that hardDrop() uses; projection is read-only
      // and intentionally excluded from all legacy v1 checkpoint formats.
      const axis=active.axis||'row',affected=new Set();
      if(axis==='row'||axis==='cross')for(let x=0;x<WIDTH;x++){
        if(this.board[row][x]!==null)affected.add(`${x}:${row}`);
      }
      if(axis==='column'||axis==='cross')for(let y=0;y<HEIGHT;y++){
        if(this.board[y][active.x]!==null)affected.add(`${active.x}:${y}`);
      }
      return {axis,row,column:active.x,letters:affected.size};
    }
    _wordPreview(){
      const active=this.active,target=this._target();
      if(active?.kind!=='letter'||!target)return null;
      let row=active.y;
      while(this._free(active.x,row+1))row++;
      // Read-only prediction for the actual hardDrop cell, never an assumed
      // diagonal or a partially formed word. Ordering mirrors _findMatch.
      const letters=[...target.word];
      let horizontal=null,vertical=null;
      for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++)for(const [dx,dy,orientation] of [[1,0,'horizontal'],[0,1,'vertical']]){
        if(x+dx*(letters.length-1)>=WIDTH||y+dy*(letters.length-1)>=HEIGHT)continue;
        const cells=letters.map((_,i)=>[x+dx*i,y+dy*i]);
        if(!cells.some(([cx,cy])=>cx===active.x&&cy===row))continue;
        if(letters.every((letter,i)=>{
          const [cx,cy]=cells[i];
          return (cx===active.x&&cy===row?active.value:this.board[cy][cx])===letter;
        })){
          if(orientation==='horizontal'&&!horizontal)horizontal={row,column:active.x,orientation,cells};
          if(orientation==='vertical'&&!vertical)vertical={row,column:active.x,orientation,cells};
        }
      }
      if(horizontal&&vertical){
        const cells=horizontal.cells.slice(),seen=new Set(cells.map(([x,y])=>`${x}:${y}`));
        for(const [x,y] of vertical.cells)if(!seen.has(`${x}:${y}`))cells.push([x,y]);
        return {row,column:active.x,orientation:'cross',cells};
      }
      return horizontal||vertical;
    }
    _wordBridgePreview(fullWord){
      // A truthful, purely visual scaffold. Unlike a match, it never changes
      // the board, awards points or enters a versioned learning checkpoint.
      const active=this.active,target=this._target();
      if(fullWord||active?.kind!=='letter'||!target)return null;
      const letters=[...target.word];
      if(letters.length<3)return null;
      let row=active.y;
      while(this._free(active.x,row+1))row++;
      let first=null,horizontal=null,vertical=null;
      for(let filled=letters.length-1;filled>=2;filled--){
        // Consider both axes before deciding: one falling letter may join a
        // prefix on one axis and a suffix on the perpendicular axis. A
        // longer genuine scaffold can cross a shorter one; each retains its
        // own verified count and both must contain the landing letter.
        for(const part of ['prefix','suffix']){
          const segment=part==='prefix'?letters.slice(0,filled):letters.slice(-filled);
          for(const [dx,dy,orientation] of [[1,0,'horizontal'],[0,1,'vertical']]){
            for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
              if(x+dx*(filled-1)>=WIDTH||y+dy*(filled-1)>=HEIGHT)continue;
              const cells=segment.map((_,i)=>[x+dx*i,y+dy*i]);
              if(!cells.some(([cx,cy])=>cx===active.x&&cy===row))continue;
              if(segment.every((letter,i)=>{
                const [cx,cy]=cells[i];
                return (cx===active.x&&cy===row?active.value:this.board[cy][cx])===letter;
              })){
                const preview={row,column:active.x,orientation,part,filled,total:letters.length,cells};
                if(!first)first=preview;
                if(orientation==='horizontal'&&!horizontal)horizontal=preview;
                if(orientation==='vertical'&&!vertical)vertical=preview;
              }
            }
          }
        }
      }
      if(horizontal&&vertical){
        const cells=horizontal.cells.slice(),seen=new Set(cells.map(([x,y])=>`${x}:${y}`));
        for(const [x,y] of vertical.cells)if(!seen.has(`${x}:${y}`)){cells.push([x,y]);seen.add(`${x}:${y}`);}
        const result={row,column:active.x,orientation:'cross',part:'cross',filled:Math.max(horizontal.filled,vertical.filled),total:letters.length,
          cells,paths:{horizontal:horizontal.cells,vertical:vertical.cells},
          parts:{horizontal:horizontal.part,vertical:vertical.part}};
        if(horizontal.filled!==vertical.filled)result.axisFilled={horizontal:horizontal.filled,vertical:vertical.filled};
        return result;
      }
      return first;
    }
    _sequencePreview(bridge){
      // Moon Sequence is a *two real drops* forecast, not an auto-move. The
      // future letter comes from the actual queue and must be steerable from
      // its next spawn lane at y=0. No save, reward or randomness is changed.
      if(!bridge||this.status!=='playing'||this.active?.kind!=='letter'||
        !this.queue[0]||this.missStreak+1>=this._bombThreshold())return null;
      const active=this.active,letter=this.queue[0];
      const key=[this.wordsSolved,this.missStreak,active.x,active.y,active.value,letter,
        this.board.map(row=>row.map(value=>value||'.').join('')).join('|')].join(':');
      if(this._sequenceMemo?.key===key)return this._sequenceMemo.value;
      const remember=value=>{this._sequenceMemo={key,value};return value;};
      let row=active.y;
      while(this._free(active.x,row+1))row++;
      const board=this.board.map(line=>line.slice());
      board[row][active.x]=active.value;
      const probe=Object.create(FallingWords.prototype);
      Object.assign(probe,this,{board});
      // A different dictionary match after the first drop can clear/settle
      // the projected board and invalidate the second move entirely.
      if(probe._findMatch())return remember(null);
      const spawn=[3,4,2,5,1,6,0,7].find(x=>board[0][x]===null);
      if(spawn===undefined)return remember(null);
      let best=null;
      const routes=[];
      for(let column=0;column<WIDTH;column++){
        let reachable=true;
        for(let x=spawn;x!==column;x+=Math.sign(column-spawn))if(board[0][x]!==null){reachable=false;break;}
        if(!reachable||board[0][column]!==null)continue;
        let nextRow=0;
        while(nextRow+1<HEIGHT&&board[nextRow+1][column]===null)nextRow++;
        probe.active={kind:'letter',value:letter,x:column,y:0};
        const full=probe._wordPreview(),nextBridge=full?null:probe._wordBridgePreview(null);
        const preview=full||nextBridge;
        if(!preview)continue;
        const paths=preview.orientation==='cross'?(preview.paths?Object.entries(preview.paths):[
          ['horizontal',preview.cells.filter(([,y])=>y===preview.row)],
          ['vertical',preview.cells.filter(([x])=>x===preview.column)]
        ]):[[preview.orientation,preview.cells]];
        for(const [orientation,cells] of paths){
          if(full&&cells.length!==[...this._target().word].length)continue;
          if(cells.length<=bridge.filled||
            !cells.some(([x,y])=>x===active.x&&y===row)||
            !cells.some(([x,y])=>x===column&&y===nextRow))continue;
          const result={row,column:active.x,nextRow,nextColumn:column,filled:cells.length,
            total:[...this._target().word].length,orientation,complete:Boolean(full)};
          routes.push(result);
          const better=!best||Number(result.complete)>Number(best.complete)||
            result.complete===best.complete&&(result.filled>best.filled||
              result.filled===best.filled&&Math.abs(column-spawn)<Math.abs(best.nextColumn-spawn));
          if(better)best=result;
        }
      }
      if(best){
        // Twin Moon Route presents genuine alternative landings of *equal*
        // learning value. Each is physically steerable, gravity-checked and
        // independently solves/extends the same optical bridge. Never award
        // points or store these ephemeral options in a checkpoint.
        const options=routes.filter(route=>route.complete===best.complete&&route.filled===best.filled)
          .sort((a,b)=>Math.abs(a.nextColumn-spawn)-Math.abs(b.nextColumn-spawn)||a.nextColumn-b.nextColumn);
        const distinct=[];
        for(const option of options){
          if(distinct.some(item=>item.column===option.nextColumn))continue;
          distinct.push({column:option.nextColumn,row:option.nextRow,orientation:option.orientation,
            filled:option.filled,complete:option.complete});
          if(distinct.length===2)break;
        }
        if(distinct.length===2)best.choices=distinct;
      }
      return remember(best);
    }
    _chainPreview(sequence){
      // Moon Constellation is a three-real-drop forecast: current letter,
      // queue[0] and queue[1]. No guessed refill, automatic placement, reward
      // or serialized hint; a rescue bomb interrupts the third drop.
      if(!sequence||sequence.complete||this.status!=='playing'||this.active?.kind!=='letter'||
        !this.queue[1]||this.missStreak+2>=this._bombThreshold())return null;
      const key=`${this._sequenceMemo?.key}|${this.queue[1]}|${sequence.filled}|${sequence.nextColumn}`;
      if(this._chainMemo?.key===key)return this._chainMemo.value;
      const remember=value=>{this._chainMemo={key,value};return value;};
      let firstRow=this.active.y;
      while(this._free(this.active.x,firstRow+1))firstRow++;
      const firstBoard=this.board.map(line=>line.slice());
      firstBoard[firstRow][this.active.x]=this.active.value;
      const routes=sequence.choices?.length===2?sequence.choices.map(choice=>({
        nextColumn:choice.column,nextRow:choice.row
      })):[sequence];
      let best=null;
      const candidates=[];
      for(const route of routes){
        const secondBoard=firstBoard.map(line=>line.slice());
        const {nextColumn,nextRow}=route;
        if(secondBoard[0][nextColumn]!==null)continue;
        let landing=0;
        while(landing+1<HEIGHT&&secondBoard[landing+1][nextColumn]===null)landing++;
        if(landing!==nextRow)continue;
        secondBoard[nextRow][nextColumn]=this.queue[0];
        const probe=Object.create(FallingWords.prototype);
        Object.assign(probe,this,{board:secondBoard});
        // A real intervening clear would change gravity, queue and target.
        if(probe._findMatch())continue;
        const spawn=[3,4,2,5,1,6,0,7].find(x=>secondBoard[0][x]===null);
        if(spawn===undefined)continue;
        for(let column=0;column<WIDTH;column++){
          let reachable=secondBoard[0][column]===null;
          for(let x=spawn;reachable&&x!==column;x+=Math.sign(column-spawn)){
            if(secondBoard[0][x]!==null)reachable=false;
          }
          if(!reachable)continue;
          let row=0;
          while(row+1<HEIGHT&&secondBoard[row+1][column]===null)row++;
          probe.active={kind:'letter',value:this.queue[1],x:column,y:0};
          const full=probe._wordPreview(),preview=full||probe._wordBridgePreview(null);
          if(!preview)continue;
          const paths=preview.orientation==='cross'?Object.entries(preview.paths):[[preview.orientation,preview.cells]];
          for(const [orientation,cells] of paths){
            if(cells.length<=sequence.filled||
              !cells.some(([x,y])=>x===this.active.x&&y===firstRow)||
              !cells.some(([x,y])=>x===nextColumn&&y===nextRow)||
              !cells.some(([x,y])=>x===column&&y===row))continue;
            const candidate={row:firstRow,column:this.active.x,nextRow,nextColumn,lastRow:row,
              lastColumn:column,filled:cells.length,total:[...this._target().word].length,
              orientation,complete:Boolean(full)};
            candidates.push(candidate);
            if(!best||Number(candidate.complete)>Number(best.complete)||
              candidate.complete===best.complete&&(candidate.filled>best.filled||
                candidate.filled===best.filled&&Math.abs(column-spawn)<Math.abs(best.lastColumn-spawn)))best=candidate;
          }
        }
      }
      if(best){
        // Only equally useful, distinct *physical* second+third paths are
        // advertised. Perpendicular word axes at the same two cells are one
        // route, not two choices. The player still makes every drop.
        const equal=candidates.filter(item=>item.complete===best.complete&&item.filled===best.filled)
          .sort((a,b)=>Math.abs(a.lastColumn-3)-Math.abs(b.lastColumn-3)||
            Math.abs(a.nextColumn-3)-Math.abs(b.nextColumn-3)||a.nextColumn-b.nextColumn);
        const distinct=[];
        for(const item of equal){
          if(distinct.some(route=>route.nextColumn===item.nextColumn&&route.nextRow===item.nextRow&&
            route.lastColumn===item.lastColumn&&route.lastRow===item.lastRow))continue;
          distinct.push({nextColumn:item.nextColumn,nextRow:item.nextRow,
            lastColumn:item.lastColumn,lastRow:item.lastRow,orientation:item.orientation,
            filled:item.filled,complete:item.complete});
          if(distinct.length===2)break;
        }
        if(distinct.length===2)best.branches=distinct;
      }
      return remember(best);
    }
    getState(){
      const wordPreview=this._wordPreview();
      const bridgePreview=this._wordBridgePreview(wordPreview);
      const sequencePreview=this._sequencePreview(bridgePreview);
      return {language:this.language,stage:this.stage,practiceWord:this.practiceWord,targets:this.targets.map(item=>({...item})),target:this._target()?{...this._target()}:null,
        board:this.board.map(row=>row.slice()),active:this.active?{...this.active}:null,next:this.active?.kind==='bomb'?this.queue[0]||null:this.missStreak>=this._bombThreshold()?'💣':this.queue[0]||null,
        bombPreview:this._bombPreview(),
        wordPreview,bridgePreview,sequencePreview,chainPreview:this._chainPreview(sequencePreview),
        wordsSolved:this.wordsSolved,score:this.score,missStreak:this.missStreak,bombsEarned:this.bombsEarned,bombsUsed:this.bombsUsed,
        combo:this.combo,bestCombo:this.bestCombo,prismEcho:this.prismEcho,weaveRelay:this.weaveRelay,weaveBridge:this.weaveBridge,reviewDue:this.reviewDue.slice(),reviewing:this.wordsSolved===this.targets.length&&this.reviewDue.length>0,bombThreshold:this._target()?this._bombThreshold():BOMB_AFTER,
        status:this.status,lastEvent:this.lastEvent?{...this.lastEvent}:null};
    }
    _free(x,y){return x>=0&&x<WIDTH&&y>=0&&y<HEIGHT&&!this.board[y][x];}
    move(dx){
      if(this.status!=='playing'||!this.active||![-1,1].includes(dx))return false;
      if(!this._free(this.active.x+dx,this.active.y))return false;
      this.active.x+=dx;return true;
    }
    switchBomb(){
      if(this.status!=='playing'||this.active?.kind!=='bomb')return false;
      this.active.axis=this.bombsEarned%3===0?
        ({cross:'row',row:'column',column:'cross'}[this.active.axis]||'row'):
        this.active.axis==='column'?'row':'column';
      return true;
    }
    _findMatch(){
      const candidates=[];
      // Expanded lessons match only the current clue: a shorter word must not consume its letters.
      const entries=this.roundSize===ROUND_SIZE||extendedPractice(this.language,this.stage,this.practiceWord)?[this._target()].filter(Boolean):ALL[this.language];
      for(const entry of entries){
        const letters=[...entry.word];
        for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
          for(const [dx,dy] of [[1,0],[0,1]]){
            if(x+dx*(letters.length-1)>=WIDTH||y+dy*(letters.length-1)>=HEIGHT)continue;
            if(letters.every((c,i)=>this.board[y+dy*i][x+dx*i]===c))candidates.push({entry,coords:letters.map((_,i)=>[x+dx*i,y+dy*i]),orientation:dy?'vertical':'horizontal'});
          }
        }
      }
      const current=this._target()?.word;
      candidates.sort((a,b)=>Number(b.entry.word===current)-Number(a.entry.word===current)||b.coords.length-a.coords.length);
      return candidates[0]||null;
    }
    _settle(){
      for(let x=0;x<WIDTH;x++){
        let bottom=HEIGHT-1;
        for(let y=HEIGHT-1;y>=0;y--)if(this.board[y][x]!==null){const letter=this.board[y][x];this.board[y][x]=null;this.board[bottom--][x]=letter;}
      }
    }
    _resolve(echoEligible=false,twinCells=null){
      let first=null;
      for(let n=0;n<HEIGHT*WIDTH;n++){
        const found=this._findMatch();if(!found)break;
        const {entry,coords,orientation}=found;
        const target=entry.word===this._target()?.word;
        // One real dropping letter can complete both perpendicular copies of
        // the current target. Clear the union once; never award two lessons.
        const twin=target&&n===0&&Array.isArray(twinCells)&&twinCells.length>coords.length;
        const effectiveOrientation=twin?'cross':orientation;
        (twin?twinCells:coords).forEach(([x,y])=>{this.board[y][x]=null;});
        this._settle();
        if(target){
          this.combo=Math.min(3,this.combo+1);this.bestCombo=Math.max(this.bestCombo,this.combo);
        }else this.combo=0;
        const comboBonus=target?50*(this.combo-1):0;
        const echoBonus=target&&echoEligible&&n===0?80:0;
        // A true vertical word after a genuine two-axis Prism blast is a distinct
        // optional optical spelling puzzle. Horizontal remains fully playable.
        const weaveBonus=echoBonus&&effectiveOrientation==='vertical'?40:0;
        const relayBonus=target&&n===0&&this.weaveRelay===entry.word&&effectiveOrientation==='horizontal'?60:0;
        // A rare V-H-V chain completes the Moon Weave Gate. A horizontal third
        // word is still a perfectly valid lesson; only the optical bonus differs.
        const bridgeBonus=target&&n===0&&this.weaveBridge===entry.word&&effectiveOrientation==='vertical'?30:0;
        const forkBonus=twin?75:0;
        const points=coords.length*(target?100:30)+comboBonus+echoBonus+weaveBonus+relayBonus+bridgeBonus+forkBonus;
        this.score+=points;
        if(target){
          if(this.wordsSolved<this.targets.length)this.wordsSolved++;
          else this.reviewDue.shift();
          this.queue=[];
        }
        // The next genuine word must cross back to horizontal; one correct word
        // (or any rescue) consumes the relay. No score, mastery or stage skip.
        this.weaveRelay=weaveBonus&&this._target()?this._target().word:null;
        this.weaveBridge=relayBonus&&this._target()?this._target().word:null;
        if(!first){
          first={type:'word',word:entry.word,translation:entry.translation,target,orientation:effectiveOrientation,points,comboBonus,echoBonus,weaveBonus,relayBonus,bridgeBonus,combo:this.combo};
          if(twin)first.forkBonus=forkBonus;
        }
        if(this.wordsSolved===this.targets.length&&!this.reviewDue.length){this.status='won';break;}
      }
      return first;
    }
    _lock(){
      if(!this.active)return {type:'lost'};
      let event;
      if(this.active.kind==='bomb'){
        const axis=this.active.axis||'row',row=this.active.y,column=this.active.x;
        if(axis==='row'||axis==='cross')this.board[row].fill(null);
        if(axis==='column'||axis==='cross')for(let y=0;y<HEIGHT;y++)this.board[y][column]=null;
        this._settle();this.bombsUsed++;this.missStreak=0;
        this.combo=0;this.prismEcho=0;this.weaveRelay=null;this.weaveBridge=null;
        if(this.wordsSolved<this.targets.length&&!this.reviewDue.includes(this.wordsSolved))this.reviewDue.push(this.wordsSolved);
        event=axis==='row'?{type:'bomb',axis,row}:axis==='column'?{type:'bomb',axis,column}:{type:'bomb',axis,row,column};
        this._resolve();
        if(axis==='cross'&&this.status==='playing'&&this._target()){
          this.prismEcho=Math.min(7,[...this._target().word].length);
          // The Prism deliberately reflects the next honest target bottom-up,
          // so a novice can actually attempt a vertical Moon Weave instead of
          // needing a lucky random letter order. Horizontal play still works.
          this.queue=[...this._target().word].reverse();
        }
      }else{
        const twin=this._wordPreview();
        this.board[this.active.y][this.active.x]=this.active.value;
        event=this._resolve(this.prismEcho>0,twin?.orientation==='cross'?twin.cells:null);
        if(event?.type==='word')this.prismEcho=0;
        else this.prismEcho=Math.max(0,this.prismEcho-1);
        this.missStreak=event?0:this.missStreak+1;
        if(!event)event={type:'placed'};
      }
      this.lastEvent=event;
      this.active=null;
      if(this.status==='playing')this._spawn();
      return event;
    }
    softDrop(){
      if(this.status!=='playing'||!this.active)return false;
      if(this._free(this.active.x,this.active.y+1)){this.active.y++;return true;}
      this._lock();return true;
    }
    hardDrop(){
      if(this.status!=='playing'||!this.active)return null;
      while(this._free(this.active.x,this.active.y+1))this.active.y++;
      return this._lock();
    }
    tick(ms){
      if(this.status!=='playing'||!Number.isFinite(ms)||ms<0)return false;
      const gravity=[1600,1400,1200,1100,1000][this.stage-1];
      this.elapsed+=Math.min(ms,2000);
      while(this.elapsed>=gravity&&this.status==='playing'){
        this.elapsed-=gravity;this.softDrop();
      }
      return true;
    }
    pause(){if(this.status!=='playing')return false;this.status='paused';return true;}
    resume(){if(this.status!=='paused')return false;this.status='playing';return true;}
    toCheckpoint(){
      const savedEvent=this.lastEvent?{...this.lastEvent}:null;
      // The rare Twin Bloom celebration exists in the live event only. Old
      // v1/v2 imports and integrity checks never gain an untrusted bonus field.
      if(savedEvent)delete savedEvent.forkBonus;
      const checkpoint={version:1,language:this.language,stage:this.stage,practiceWord:this.practiceWord,board:this.board.map(row=>row.slice()),active:this.active?{...this.active}:null,
        queue:this.queue.slice(),rng:this._rng,wordsSolved:this.wordsSolved,score:this.score,missStreak:this.missStreak,
        bombsEarned:this.bombsEarned,bombsUsed:this.bombsUsed,combo:this.combo,bestCombo:this.bestCombo,prismEcho:this.prismEcho,reviewDue:this.reviewDue.slice(),
        status:this.status,elapsed:this.elapsed,lastEvent:savedEvent};
      // Keep absent fields absent in old v1 checkpoints and v2 checksum files.
      if(this.roundSize===ROUND_SIZE)checkpoint.roundSize=ROUND_SIZE;
      if(this.catalogVersion!==undefined){checkpoint.catalogVersion=this.catalogVersion;checkpoint.orderSeed=this.orderSeed;checkpoint.targetWords=this.targets.map(entry=>entry.word);}
      if(this.weaveRelay!==null)checkpoint.weaveRelay=this.weaveRelay;
      if(this.weaveBridge!==null)checkpoint.weaveBridge=this.weaveBridge;
      return checkpoint;
    }
  }
  function fromCheckpoint(cp){
    const fail=()=>{throw new RangeError('Invalid Word Rain checkpoint');};
    if(!cp||typeof cp!=='object'||Array.isArray(cp)||cp.version!==1||!['en','tr'].includes(cp.language)||!integer(cp.stage,1,MAX_STAGE))fail();
    const practiceWord=cp.practiceWord===undefined?null:cp.practiceWord;
    const roundSize=cp.roundSize===undefined?3:cp.roundSize;
    if(cp.roundSize!==undefined&&cp.roundSize!==ROUND_SIZE||practiceWord!==null&&roundSize!==3)fail();
    if(practiceWord!==null&&(typeof practiceWord!=='string'||!CATALOG_PACKS[cp.language][cp.stage-1].some(entry=>entry.word===practiceWord)))fail();
    const allowed=cp.catalogVersion===CATALOG_VERSION||newPractice(cp.language,cp.stage,practiceWord)?CATALOG_ALPHABETS[cp.language]:roundSize===ROUND_SIZE||extendedPractice(cp.language,cp.stage,practiceWord)?EXTENDED_ALPHABETS[cp.language]:ALPHABETS[cp.language];
    const versioned=['catalogVersion','orderSeed','targetWords'].some(k=>Object.prototype.hasOwnProperty.call(cp,k));
    let pack=targetPack(cp.language,cp.stage,roundSize,practiceWord);
    if(versioned){
      if(roundSize!==ROUND_SIZE||practiceWord!==null||!supportedCatalog(cp.catalogVersion)||!integer(cp.orderSeed,0,0xffffffff))fail();
      pack=versionedPack(cp.language,cp.stage,cp.catalogVersion,cp.orderSeed);
      if(!Array.isArray(cp.targetWords)||cp.targetWords.length!==ROUND_SIZE||!pack.every((entry,i)=>entry.word===cp.targetWords[i]))fail();
    }
    const targets=practiceWord?pack.filter(entry=>entry.word===practiceWord):pack;
    // The v1 format is deliberately additive; old offline checkpoints omit these fields.
    const combo=cp.combo===undefined?0:cp.combo,bestCombo=cp.bestCombo===undefined?0:cp.bestCombo;
    const prismEcho=cp.prismEcho===undefined?0:cp.prismEcho;
    const weaveRelay=cp.weaveRelay===undefined?null:cp.weaveRelay;
    const weaveBridge=cp.weaveBridge===undefined?null:cp.weaveBridge;
    const reviewDue=cp.reviewDue===undefined?[]:cp.reviewDue;
    const current=targets[cp.wordsSolved]||targets[reviewDue?.[0]];
    const bombThreshold=current?Math.max(BOMB_AFTER,[...current.word].length+1):BOMB_AFTER;
    if(weaveRelay!==null&&(typeof weaveRelay!=='string'||weaveRelay!==current?.word||
      cp.wordsSolved<1||cp.bombsUsed<3||prismEcho!==0||!['playing','paused'].includes(cp.status)))fail();
    if(weaveBridge!==null&&(typeof weaveBridge!=='string'||weaveBridge!==current?.word||
      cp.wordsSolved<2||cp.bombsUsed<3||combo<2||prismEcho!==0||weaveRelay!==null||
      !['playing','paused'].includes(cp.status)))fail();
    if(!integer(combo,0,3)||!integer(bestCombo,combo,3)||!integer(prismEcho,0,Math.min(7,[...(current?.word||'')].length))||
      (prismEcho>0&&(cp.bombsUsed<3||!['playing','paused'].includes(cp.status)))||
      !Array.isArray(reviewDue)||reviewDue.length>targets.length||
      reviewDue.length>cp.bombsUsed||
      !reviewDue.every((index,i)=>integer(index,0,Math.min(cp.wordsSolved,targets.length-1))&&(i===0||reviewDue[i-1]<index)))fail();
    if(!integer(cp.wordsSolved,0,targets.length)||!integer(cp.rng,0,0xffffffff)||!integer(cp.score,0,1e8)||!integer(cp.missStreak,0,100000)||
      !integer(cp.bombsEarned,0,100000)||!integer(cp.bombsUsed,0,cp.bombsEarned)||!Number.isFinite(cp.elapsed)||cp.elapsed<0||cp.elapsed>2000||
      !['playing','paused','won','lost'].includes(cp.status)||!Array.isArray(cp.board)||cp.board.length!==HEIGHT||
      !cp.board.every(row=>Array.isArray(row)&&row.length===WIDTH&&row.every(c=>c===null||allowed.has(c)))||
      !Array.isArray(cp.queue)||cp.queue.length>96||!cp.queue.every(c=>typeof c==='string'&&[...c].length===1&&current?.word.includes(c))||
      (cp.status==='won')!==(cp.wordsSolved===targets.length&&reviewDue.length===0))fail();
    if(cp.status==='playing'||cp.status==='paused'){
      const a=cp.active;
      if(!a||!integer(a.x,0,WIDTH-1)||!integer(a.y,0,HEIGHT-1)||!['letter','bomb'].includes(a.kind)||
        (a.kind==='letter'?!current?.word.includes(a.value)||cp.missStreak>=bombThreshold||a.axis!==undefined:
          a.value!=='💣'||cp.missStreak!==bombThreshold||cp.bombsEarned!==cp.bombsUsed+1||
          (a.axis!==undefined&&!['row','column'].includes(a.axis)&&!(a.axis==='cross'&&cp.bombsEarned%3===0)))||cp.board[a.y][a.x]!==null)fail();
    }else if(cp.active!==null)fail();
    if(cp.lastEvent!==null&&(!cp.lastEvent||typeof cp.lastEvent!=='object'||!['placed','word','bomb','lost'].includes(cp.lastEvent.type)||Object.prototype.hasOwnProperty.call(cp.lastEvent,'forkBonus')))fail();
    const game=new FallingWords({language:cp.language,stage:cp.stage,practiceWord,roundSize,...(versioned?{catalogVersion:cp.catalogVersion,orderSeed:cp.orderSeed}:{})});
    game.board=cp.board.map(row=>row.slice());game.active=cp.active?{...cp.active}:null;
    if(game.active?.kind==='bomb'&&game.active.axis===undefined)game.active.axis='row';
    game.queue=cp.queue.slice();game._rng=cp.rng;
    game.wordsSolved=cp.wordsSolved;game.score=cp.score;game.missStreak=cp.missStreak;game.bombsEarned=cp.bombsEarned;
    game.bombsUsed=cp.bombsUsed;game.combo=combo;game.bestCombo=bestCombo;game.prismEcho=prismEcho;game.weaveRelay=weaveRelay;game.weaveBridge=weaveBridge;game.reviewDue=reviewDue.slice();
    game.status=cp.status;game.elapsed=cp.elapsed;game.lastEvent=cp.lastEvent?{...cp.lastEvent}:null;
    return game;
  }
  return {WIDTH,HEIGHT,MAX_STAGE,BOMB_AFTER,PACKS,EXTENDED_PACKS,CATALOG_PACKS,ROUND_SIZE,CATALOG_VERSION,hintPattern,create:opts=>new FallingWords(opts),fromCheckpoint};
});
