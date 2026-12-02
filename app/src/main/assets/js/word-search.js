/* Word Search v1. Selected additional lexical pairs: FreeDict tur-eng 0.3, GPL-2.0-or-later; see licenses/freedict-NOTICE.txt. */
(function(root,factory){const words=typeof module==='object'&&module.exports?require('./word-rain.js'):root.CrystalWordRain;const api=factory(words);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalWordSearch=api;})(typeof globalThis!=='undefined'?globalThis:this,function(Words){
  'use strict';
  const VERSION='ws-v1';
  const PAIRS=`CHESTNUT KESTANE
CLAY KİL
CLINIC KLİNİK
ARMCHAIR KOLTUK
COMEDY KOMEDİ
CONGRESS KONGRE
RUN KOŞMAK
KING KRAL
KINGDOM KRALİYET
CABIN KULÜBE
CLUB KULÜP
NORTH KUZEY
FIR KÖKNAR
CULTURE KÜLTÜR
DIALECT LEHÇE
LEMONADE LİMONATA
SALARY MAAŞ
MACHINE MAKİNE
BUFFALO MANDA
MONKEY MAYMUN
ANGEL MELEK
CENTRE MERKEZ
OAK MEŞE
PONY MİDİLLİ
NATION MİLLET
MODERN MODERN
MOLECULE MOLEKÜL
MOTEL MOTEL
KITCHEN MUTFAK
ENGINEER MÜHENDİS
CUSTOMER MÜŞTERİ
BREATH NEFES
OXYGEN OKSİJEN
READ OKUMAK
SIT OTURMAK
SON OĞUL
CLOWN PALYAÇO
MONEY PARA
LEOPARD PARS
BADGER PORSUK
COMPASS PUSULA
NOVEL ROMAN
MORNING SABAH
BEARD SAKAL
STRAW SAMAN
SANDWICH SANDVİÇ
PAGE SAYFA
SYMBOL SEMBOL
SQUIRREL SİNCAP
CINEMA SİNEMA`.split('\n').map(line=>line.split(' '));
  const categories=Object.freeze(['all','short','long','nature','daily']);
  const difficulties=Object.freeze(['easy','medium','hard','expert']);
  const sizes=[8,10,11,12], counts=[6,8,10,12];
  const alphabets={tr:'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',en:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'};
  const dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const pools=Object.fromEntries(['en','tr'].map((lang,i)=>[lang,Object.freeze([...new Set(Words.CATALOG_PACKS[lang].flatMap(pack=>pack.slice(0,70).map(e=>e.word)).concat(PAIRS.map(p=>p[i])))])]));
  const themes={nature:{en:'ANT BEE FOX OWL COW DUCK GOAT SHEEP RABBIT EAGLE SWAN PARROT WHALE CRAB FISH TREE FLOWER ROCK LAKE FOREST CHESTNUT OAK MONKEY SQUIRREL',tr:'KARINCA ARI TİLKİ BAYKUŞ İNEK ÖRDEK KEÇİ KOYUN TAVŞAN KARTAL KUĞU PAPAĞAN BALİNA YENGEÇ BALIK GÜL LALE KAYA GÖL ORMAN KESTANE MEŞE MAYMUN SİNCAP'},daily:{en:'BOOK SOUP RICE SALT SUGAR TEA COFFEE PLATE BOWL SPOON CHAIR DOOR WINDOW WALL ROOM BED PILLOW CLOCK LAMP SOAP TOWEL BRUSH KITCHEN PAGE',tr:'KİTAP ÇORBA PİRİNÇ TUZ ŞEKER ÇAY KAHVE TABAK KASE KAŞIK SANDALYE KAPI PENCERE DUVAR ODA YATAK YASTIK SAAT LAMBA SABUN HAVLU FIRÇA MUTFAK SAYFA'}};
  const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
  function pool(lang,category){if(!Object.prototype.hasOwnProperty.call(pools,lang)||!categories.includes(category))throw new RangeError('Invalid word search pool');return pools[lang].filter(w=>category==='all'||(category==='short'?w.length<=5:category==='long'?w.length>=6:themes[category][lang].split(' ').includes(w)));}
  function path(p,a,b){const n=p.size;if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=n*n||b>=n*n)return [];const dr=Math.floor(b/n)-Math.floor(a/n),dc=b%n-a%n;if(dr&&dc&&Math.abs(dr)!==Math.abs(dc))return [];const d=Math.sign(dr)*n+Math.sign(dc);return Array.from({length:Math.max(Math.abs(dr),Math.abs(dc))+1},(_,i)=>a+i*d);}
  function direction(p,a,b){return [Math.sign(Math.floor(b/p.size)-Math.floor(a/p.size)),Math.sign(b%p.size-a%p.size)].join(',');}
  function create({lang='tr',category='all',difficulty='easy',seed=1}={}){
    if(!uint(seed)||!difficulties.includes(difficulty))throw new RangeError('Invalid word search parameters');
    const candidates=pool(lang,category),tier=difficulties.indexOf(difficulty),size=sizes[tier],count=counts[tier];let rng=seed;
    const rand=n=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return Math.floor(rng/4294967296*n);};
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
    // A bounded, deterministic retry; never return an incomplete puzzle.
    for(let attempt=0;attempt<32;attempt++){
      const grid=Array(size*size).fill(''),targets=[];
      for(const word of shuffle(candidates.slice()).slice(0,count).sort((a,b)=>b.length-a.length)){
        const options=[];
        for(let r=0;r<size;r++)for(let c=0;c<size;c++)for(const [dr,dc] of dirs){const rr=r+dr*(word.length-1),cc=c+dc*(word.length-1);if(rr<0||rr>=size||cc<0||cc>=size)continue;const cells=Array.from({length:word.length},(_,i)=>(r+dr*i)*size+c+dc*i);if(cells.every((p,i)=>!grid[p]||grid[p]===word[i]))options.push(cells);}
        if(!options.length)break;
        const cells=options[rand(options.length)];cells.forEach((p,i)=>grid[p]=word[i]);targets.push({word,start:cells[0],end:cells[cells.length-1]});
      }
      if(targets.length===count){for(let i=0;i<grid.length;i++)if(!grid[i])grid[i]=alphabets[lang][rand(alphabets[lang].length)];return {version:VERSION,lang,category,difficulty,seed,size,grid,targets,found:[]};}
    }
    throw new Error('Unable to generate complete word search');
  }
  function select(p,a,b){const cells=path(p,a,b);if(cells.length<3)return p;const value=cells.map(i=>p.grid[i]).join(''),reverse=[...value].reverse().join('');const target=p.targets.find(t=>!p.found.includes(t.word)&&(t.word===value||t.word===reverse));if(!target)return p;return {...p,found:p.found.concat(target.word)};}
  function restore(raw){if(typeof raw!=='string'||raw.length>24000)throw new Error('Invalid word search save');const p=JSON.parse(raw);if(!p||p.version!==VERSION||!uint(p.seed)||!categories.includes(p.category)||!difficulties.includes(p.difficulty)||!Object.prototype.hasOwnProperty.call(pools,p.lang)||!Array.isArray(p.found))throw new Error('Invalid word search save');const expected=create(p);if(JSON.stringify(p.grid)!==JSON.stringify(expected.grid)||JSON.stringify(p.targets)!==JSON.stringify(expected.targets)||p.size!==expected.size||new Set(p.found).size!==p.found.length||p.found.some(w=>!expected.targets.some(t=>t.word===w)))throw new Error('Invalid word search save');return {...expected,found:p.found.slice()};}
  return {VERSION,categories,difficulties,pool,create,path,direction,select,restore};
});
