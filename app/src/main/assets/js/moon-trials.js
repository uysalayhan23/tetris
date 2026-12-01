/* Ay Tapınağı: eleven offline mixed-material puzzles, separate from campaign saves. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CrystalMoonTrials=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const IDS=Object.freeze(['frost-gate','aurora-garden','prism-bloom','moon-bridge','lantern-turn','lantern-bloom','mirror-echo','moon-well','well-spring','twin-well','frost-relay']);
  const DEFS=Object.freeze({
    'frost-gate':{title:'trial.frost',objectives:{targetIce:1,targetUnlocks:1}},
    'aurora-garden':{title:'trial.aurora',objectives:{targetBlooms:2,targetUnlocks:1}},
    'prism-bloom':{title:'trial.prism',objectives:{targetCrystals:1,targetBlooms:2}},
    'moon-bridge':{title:'trial.moonBridge',objectives:{targetPrisms:1,targetUnlocks:1}},
    'lantern-turn':{title:'trial.lanternTurn',objectives:{targetPrisms:1,targetLanterns:1,targetUnlocks:1}},
    'lantern-bloom':{title:'trial.lanternBloom',objectives:{targetPrisms:1,targetLanterns:1,targetBlooms:2,targetUnlocks:1}},
    'mirror-echo':{title:'trial.mirrorEcho',objectives:{targetPrisms:1,targetMirrors:2,targetBlooms:2,targetUnlocks:1}},
    'moon-well':{title:'trial.moonWell',objectives:{targetPrisms:1,targetMirrors:1,targetWells:1,targetUnlocks:1}},
    'well-spring':{title:'trial.wellSpring',objectives:{targetPrisms:1,targetMirrors:1,targetWells:1,targetBlooms:2,targetUnlocks:1}},
    'twin-well':{title:'trial.twinWell',objectives:{targetPrisms:1,targetMirrors:1,targetWells:2,targetBlooms:2,targetUnlocks:1}},
    'frost-relay':{title:'trial.frostRelay',objectives:{targetPrisms:1,targetMirrors:1,targetLanterns:1,targetWells:2,targetBlooms:2,targetUnlocks:1}}
  });
  const SCORE_FIELDS={targetIce:'iceBroken',targetUnlocks:'locksOpened',targetCrystals:'crystalsCollected',targetBlooms:'bloomsGrown',targetPrisms:'prismsLit',targetLanterns:'lanternsLit',targetMirrors:'mirrorsLit',targetWells:'wellsCharged'};
  function make(id){
    const def=DEFS[id];if(!def)throw new RangeError('Unknown Moon Temple trial');
    const initialBoard=Array.from({length:20},()=>Array(10).fill(null));
    for(const x of [0,1,2,3,6,7,8,9])initialBoard[19][x]={type:x<4?'J':'L'};
    if(id==='frost-gate'){
      initialBoard[19][0]={type:'I',ice:2};
      initialBoard[19][3]={type:'T',locked:true};
    }else if(id==='aurora-garden'){
      initialBoard[19][2]={type:'S',seed:true};
      initialBoard[19][3]={type:'S',seed:true};
      initialBoard[19][6]={type:'T',locked:true};
    }else if(id==='prism-bloom'){
      initialBoard[19][0]={type:'I',crystal:true};
      initialBoard[19][2]={type:'S',seed:true};
      initialBoard[19][3]={type:'S',seed:true};
      initialBoard[19][9]={type:'I',ice:1};
    }else if(id==='moon-bridge'){
      initialBoard[19][2]={type:'I',prism:true};
      initialBoard[19][8]={type:'T',locked:true};
    }else if(id==='lantern-turn'){
      initialBoard[19][2]={type:'I',prism:true};
      initialBoard[19][6]={type:'T',lantern:true};
      initialBoard[18][6]={type:'J'};
      initialBoard[17][6]={type:'T',locked:true};
      initialBoard[19][8]={type:'T',locked:true}; // Straight line decoy: the Lantern must turn.
    }else if(id==='lantern-bloom'){
      initialBoard[19][2]={type:'I',prism:true};
      initialBoard[19][6]={type:'T',lantern:true};
      initialBoard[18][6]={type:'J'};
      initialBoard[17][6]={type:'S',seed:true};
      initialBoard[16][6]={type:'S',seed:true};
      initialBoard[15][6]={type:'T',locked:true};
      initialBoard[19][8]={type:'T',locked:true};
    }else if(id==='mirror-echo'){
      // Two distinct one-way reflections: east -> north, then north -> east.
      // The final reward sits above the unreachable straight-line decoy.
      initialBoard[19][2]={type:'I',prism:true};
      initialBoard[19][6]={type:'T',mirror:'slash'};
      initialBoard[18][6]={type:'J'};
      initialBoard[17][6]={type:'L',mirror:'slash'};
      initialBoard[17][7]={type:'S',seed:true};
      initialBoard[17][8]={type:'S',seed:true};
      initialBoard[17][9]={type:'T',locked:true};
      initialBoard[19][8]={type:'T',locked:true};
    }else{
      // A fixed east prism supplies horizontal light; the new left prism must
      // be awakened and its bridged slash ray must meet that light vertically.
      initialBoard[19][2]={type:'I',prism:true};
      initialBoard[19][6]={type:'T',mirror:'slash'};
      initialBoard[18][6]={type:'J'};
      initialBoard[17][6]={type:'O',well:true};
      initialBoard[17][7]={type:'S'};
      initialBoard[17][8]={type:'L'};
      initialBoard[17][9]={type:'I',prism:true,lit:true};
      if(id==='frost-relay'){
        // Independent prism below a 90° lantern feeds the upper well from
        // the side; durable ice absorbs the lantern's unused right branch.
        // Only the lower slash mirror can open the lower gate and forward the
        // missing vertical ray through both seals to the final blossom.
        initialBoard[16][6]={type:'S',seed:true};
        initialBoard[15][6]={type:'O',well:true};
        initialBoard[15][7]={type:'T',lantern:true};
        initialBoard[15][8]={type:'I',ice:2};
        initialBoard[15][9]={type:'J'};
        initialBoard[16][7]={type:'J'};
        initialBoard[18][7]={type:'I',prism:true,lit:true};
        initialBoard[14][6]={type:'S',seed:true};
        initialBoard[13][6]={type:'T',locked:true};
      }else if(id==='twin-well'){
        // Lower well opens from the left mirrored ray + lower east prism.
        // Its released vertical beam joins the independent upper east ray,
        // charging a second shutter before the final sprout and seal.
        initialBoard[16][6]={type:'S',seed:true};
        initialBoard[15][6]={type:'O',well:true};
        initialBoard[15][7]={type:'J'};
        initialBoard[15][8]={type:'L'};
        initialBoard[15][9]={type:'I',prism:true,lit:true};
        initialBoard[14][6]={type:'S',seed:true};
        initialBoard[13][6]={type:'T',locked:true};
      }else if(id==='well-spring'){
        initialBoard[16][6]={type:'S',seed:true};
        initialBoard[15][6]={type:'S',seed:true};
        initialBoard[14][6]={type:'T',locked:true};
      }else initialBoard[16][6]={type:'T',locked:true};
      initialBoard[19][8]={type:'T',locked:true}; // Keep the bridge intact if O is dropped first.
    }
    return {id,titleKey:def.title,objectives:{...def.objectives},initialBoard,crystals:[]};
  }
  function forDay(day){
    if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))throw new RangeError('Invalid trial date');
    const time=Date.parse(day+'T00:00:00Z');
    if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==day)throw new RangeError('Invalid trial date');
    const offset=Math.floor((time-Date.UTC(2026,10,30))/86400000);
    return make(IDS[((offset%IDS.length)+IDS.length)%IDS.length]);
  }
  function progress(state,objectives){
    return Object.entries(objectives).map(([key,target])=>({key,target,current:Math.min(target,state[SCORE_FIELDS[key]]||0)}));
  }
  return {IDS,make,forDay,progress};
});
