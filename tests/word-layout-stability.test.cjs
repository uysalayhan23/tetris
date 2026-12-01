const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const assets=path.resolve(__dirname,'../app/src/main/assets');
const html=fs.readFileSync(path.join(assets,'index.html'),'utf8');
const css=fs.readFileSync(path.join(assets,'css/word-rain.css'),'utf8');

test('Word Rain explanations share one bounded scrollable tray before the unmoving primary controls',()=>{
  const start=html.indexOf('id="word-status-tray"');
  const end=start>=0?html.indexOf('</div>',start):-1;
  const board=html.indexOf('id="word-game-region"');
  const controls=html.indexOf('class="word-controls"');
  assert.ok(board>=0&&board<start&&start<end&&end<controls,'dynamic feedback must not be able to change the board or button row height');
  const inside=html.slice(start,end);
  for(const id of ['word-feedback','word-bomb-preview','word-bloom-preview','word-path-preview','word-prism-echo','word-weave-relay'])
    assert.match(inside,new RegExp(`id="${id}"`),`${id} must be confined to the fixed tray`);
  assert.match(html.slice(start,controls),/tabindex="0"/,'long spoken feedback must remain scrollable with a keyboard');
  const rule=css.match(/\.word-status-tray\s*\{([^}]*)\}/)?.[1]||'';
  assert.match(rule,/height:\s*76px/,'a changing line count must not change the tray height');
  assert.match(rule,/overflow-y:\s*auto/,'extra guidance must stay readable rather than get clipped');
  assert.doesNotMatch(rule,/min-height/,'minimum height alone still allows button motion');
});

test('320px mode keeps the clue and progress rails stable when translation or scores grow',()=>{
  assert.match(css,/\.word-learning-card\s*\{[^}]*height:\s*68px/s,'changing clue length must not move the board');
  assert.match(css,/\.word-skill-strip span\s*\{[^}]*height:\s*40px/s,'growing progress counts must stay inside fixed badges');
  assert.match(css,/@media\(max-width:360px\)[^{]*\{[^}]*word-status-tray/s,'compact mobile behavior must have an explicit stable tray layout');
  assert.match(css,/\.word-controls\s*\{[^}]*grid-template-columns:\s*repeat\(4/,'all four thumb controls retain their columns');
});

test('hint, pronunciation, restart and optional action buttons retain their own grid slots',()=>{
  assert.match(css,/\.word-options\s*\{[^}]*grid-template-columns:\s*repeat\(3/,'secondary controls must not wrap to different rows when one is shown');
  for(const [selector,column,row] of [
    ['#word-hint-button',1,1],['#word-pronounce',2,1],['[data-action="word-restart"]',3,1],
    ['#word-bomb-switch',1,2],['#word-next-stage',2,2],['#word-review-return',3,2]
  ]){
    const matches=[...css.matchAll(new RegExp(`\\.word-options\\s+${selector.replace(/[\[\]]/g,'\\$&')}\\s*\\{([^}]*)\\}`,'g'))];
    const rule=matches.at(-1)?.[1]||'';
    assert.match(rule,new RegExp(`grid-column:\\s*${column}(?:;|$)`),`${selector} must stay in its own column`);
    assert.match(rule,new RegExp(`grid-row:\\s*${row}(?:;|$)`),`${selector} must stay in its own row`);
  }
});
