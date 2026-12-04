const assert=require('node:assert/strict');const fs=require('node:fs');const C=require('../app/src/main/assets/js/clue-crossword.js');const before=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const category='v1-recovery-preview-t';let preserved=0,solved=0;
for(const lang of ['tr','en']){
 const prior=Object.values(before[lang]).flat(),oldAnswers=new Set(prior.map(x=>x.answer)),oldPairs=new Set(prior.map(x=>JSON.stringify([x.answer,x.clue])));
 assert.deepEqual(C.availableCategories(lang).filter(x=>x!==category),Object.keys(before[lang]));for(const [k,v] of Object.entries(before[lang])){assert.deepEqual(C.catalog(lang,k),v);preserved++}
 if(lang==='tr'){assert(!C.availableCategories(lang).includes(category));assert.throws(()=>C.catalog(lang,category));assert.throws(()=>C.create({lang,category,seed:1}));}else{
 const rows=C.catalog(lang,category);assert.equal(rows.length,332);assert.equal(new Set(rows.map(x=>x.answer)).size,rows.length);assert(rows.every(x=>!oldPairs.has(JSON.stringify([x.answer,x.clue]))));
 for(const difficulty of C.difficulties)for(let seed=1;seed<=8;seed++){let p=C.create({lang,difficulty,seed,category});assert.equal(p.version,'clue-recovery-t-v1');assert(p.slots.length>0);for(const [k,v] of Object.entries(C.solution(p)))p=C.enter(p,Number(k),v);assert(C.complete(p));assert.deepEqual(C.restore(JSON.stringify(p)),p);assert.throws(()=>C.restore(JSON.stringify({...p,category:'v1-recovery-preview-s'})));assert.throws(()=>C.restore(JSON.stringify({...p,lang:'tr'})));solved++}
 console.log('EN added',rows.length,'newAnswers',rows.filter(x=>!oldAnswers.has(x.answer)).length,'alternates',rows.filter(x=>oldAnswers.has(x.answer)).map(x=>x.answer));}
 const all=C.availableCategories(lang).flatMap(k=>C.catalog(lang,k));console.log(lang,JSON.stringify({answers:new Set(all.map(x=>x.answer)).size,questions:new Set(all.map(x=>JSON.stringify([x.answer,x.clue]))).size}));
}
console.log('Preserved catalogs',preserved,'Solved/restored',solved,'TR new category denied');
