'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
const cssPath = path.join(assets, 'css', 'moonlight.css');
const css = () => fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const citadelPath = path.join(assets, 'art', 'moonlight-citadel.svg');
const citadel = () => fs.existsSync(citadelPath) ? fs.readFileSync(citadelPath, 'utf8') : '';
const grovePath = path.join(assets, 'art', 'moonlight-grove.svg');
const bridgePath = path.join(assets, 'art', 'moonlight-bridge.svg');
const artwork = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';

test('Moonlight Edition is an offline final-layer design system with original CSS-only materials', () => {
  assert.match(html, /<link rel="stylesheet" href="css\/moonlight\.css">/);
  assert.ok(html.indexOf('css/moonlight.css') > html.indexOf('css/word-rain.css'), 'theme must layer above the proven gameplay UI');
  assert.match(css(), /--moonlight-ivory:/);
  assert.match(css(), /--moonlight-sapphire:/);
  assert.match(css(), /\.moonlight-facet/);
  assert.doesNotMatch(css(), /url\s*\(\s*['"]?https?:|@import|@font-face/, 'never download external artwork, typography, or shaders');
});

test('a distinctive still moon citadel enriches the home art without adding controls or accessible noise', () => {
  assert.match(html, /class="hero-art" aria-hidden="true"/);
  assert.match(html, /class="moonlight-disc"/);
  assert.match(html, /class="moonlight-orbit"/);
  assert.match(html, /class="moonlight-facet facet-left"/);
  assert.match(html, /class="moonlight-facet facet-right"/);
  assert.match(css(), /\.moonlight-disc\s*\{/);
  assert.match(css(), /\.moonlight-facet\s*\{/);
  assert.doesNotMatch(css(), /animation:\s*[^;]*infinite/, 'premium depth must not depend on perpetual visual activity');
});

test('two equal game doors stay visibly balanced and all four utility shortcuts fit one 320px row', () => {
  assert.match(html, /class="mode-choice-grid"[^>]*role="group"/);
  assert.match(html, /mode-choice-tetris[^>]*data-action="start"/);
  assert.match(html, /mode-choice-words[^>]*data-action="words"/);
  assert.match(css(), /#screen-home \.mode-choice-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2/s);
  assert.match(css(), /#screen-home \.quick-grid\s*\{[^}]*grid-template-columns:\s*repeat\(4/s);
  assert.match(css(), /@media\s*\(max-width:\s*360px\)/);
  assert.match(css(), /@media\s*\(max-height:\s*740px\)/);
});

test('both game boards and accessible touch targets receive restrained sapphire-and-pearl treatment', () => {
  assert.match(css(), /#screen-play \.board-frame/);
  assert.match(css(), /#screen-words \.word-board-frame/);
  assert.match(css(), /\.game-controls button/);
  assert.match(css(), /\.word-controls button/);
  assert.match(css(), /min-height:\s*48px/);
  assert.match(css(), /:focus-visible/);
  assert.match(css(), /prefers-reduced-motion:\s*reduce/);
  assert.match(css(), /\.reduce-motion/);
});

test('the rebuilt kingdom still reacts to earned five-stage restoration, not a fake permanent finished castle', () => {
  assert.match(html, /id="kingdom-scene" data-stage="0"/);
  assert.match(css(), /#kingdom-scene\[data-stage="0"\]/);
  assert.match(css(), /#kingdom-scene\[data-stage="5"\]/);
  assert.match(css(), /\.restoration-garden/);
  assert.match(css(), /\.restoration-crown/);
});

test('the second-edition citadel is a detailed original self-contained vector, never a network-dependent sprite', () => {
  assert.ok(citadel().startsWith('<svg '), 'the illustration is a local SVG asset');
  assert.ok(Buffer.byteLength(citadel(), 'utf8') <= 16000, 'a phone should not download or rasterize a massive scene');
  assert.match(citadel(), /viewBox="0 0 260 230"/);
  for (const motif of ['crystal-roof', 'moon-gate', 'central-spire', 'left-tower', 'right-tower']) {
    assert.match(citadel(), new RegExp(`id="${motif}"`), `original castle motif ${motif} must be present`);
  }
  assert.match(citadel(), /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, 'the standard SVG namespace is not a network request');
  const withoutNamespace = citadel().replace('xmlns="http://www.w3.org/2000/svg"', '');
  assert.doesNotMatch(withoutNamespace, /<script|<foreignObject|<image|<animate|<set|https?:|xlink:href|@import/i,
    'remote references, animation and executable SVG contents are forbidden');
});

test('both castle scenes use the same original artwork without altering either mode or adding speech noise', () => {
  const places = [...html.matchAll(/<img class="moonlight-citadel-art" src="art\/moonlight-citadel\.svg" alt=""[^>]*>/g)];
  assert.equal(places.length, 2, 'home and restoration share a single consistent visual brand');
  assert.match(html, /class="hero-art" aria-hidden="true"/);
  assert.match(html, /class="kingdom-castle" aria-hidden="true"/);
  assert.match(html, /data-action="start"/);
  assert.match(html, /data-action="words"/);
});

test('stage-zero castle remains muted while earned stage-five restoration becomes luminous', () => {
  assert.match(css(), /#kingdom-scene\[data-stage="0"\] \.moonlight-citadel-art/);
  assert.match(css(), /#kingdom-scene\[data-stage="5"\] \.moonlight-citadel-art/);
  assert.match(css(), /#screen-home \.moonlight-citadel-art/);
  assert.match(css(), /@media\s*\(max-width:\s*360px\)/);
  assert.match(css(), /@media\s*\(max-height:\s*740px\)/);
  assert.match(css(), /prefers-reduced-motion:\s*reduce/);
});

test('at 320px the five Tetris commands reserve 48px-wide targets in the requested order without a hold button', () => {
  const usableWidth = 320 - 2 * 8;
  const neededWidth = 5 * 48 + 4 * 3;
  assert.ok(neededWidth <= usableWidth, 'five independent 48px actions must physically fit');
  const rule = css();
  assert.match(rule, /#screen-play\s*\{\s*padding-left:\s*8px;\s*padding-right:\s*8px/);
  assert.match(rule, /#screen-play \.game-controls\s*\{[^}]*gap:\s*3px/s);
  assert.match(rule, /#screen-play \.game-controls button\s*\{[^}]*min-width:\s*48px/s);
  const rail=html.match(/<div class="game-controls">([\s\S]*?)<\/div>/)[1];
  assert.deepEqual([...rail.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1]),['left','right','rotate','down','drop']);
  assert.match(rule, /@media\s*\(max-height:\s*740px\)[\s\S]*?#screen-play \.game-controls\s*\{[^}]*position:\s*sticky/s,
    'short screens keep command access instead of forcing a long blind scroll');
});

test('six truly distinct citadel treatments express earned restoration rather than skipping straight to the crown', () => {
  const source = css();
  for(let stage=0;stage<=5;stage++){
    assert.match(source, new RegExp(`#kingdom-scene\\[data-stage="${stage}"\\] \\.moonlight-citadel-art`),
      `restoration tier ${stage} must remain visually distinct`);
  }
  assert.match(source, /#kingdom-scene\[data-stage="0"\] \.moonlight-citadel-art\s*\{[^}]*opacity:\s*\.8/s);
  assert.match(source, /#kingdom-scene\[data-stage="5"\] \.moonlight-citadel-art\s*\{[^}]*opacity:\s*1/s);
});

test('both equal game doors have readable high-contrast labels on calm jewel surfaces', () => {
  const luminance = hex => {
    const channels = hex.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
  };
  const ratio=(a,b)=>{const [hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (hi+.05)/(lo+.05)};
  assert.match(css(), /#screen-home \.mode-choice-tetris\s*\{[^}]*color:#1d5368/s);
  assert.match(css(), /#screen-home \.mode-choice-words\s*\{[^}]*color:#283c70/s);
  assert.ok(ratio('1d5368','a7e7d7')>=4.5,'Tetris label must contrast against its soft mint door');
  assert.ok(ratio('283c70','d6c8ef')>=4.5,'Word Rain label must contrast against its soft lavender door');
});

test('phase III moon grove and crystal footbridge are small original offline vectors with identifiable structures', () => {
  for (const [file, motifs] of [[grovePath,['moon-orchids','pearl-leaves','seed-crystals']], [bridgePath,['crystal-arc','pearl-rail','bridge-reflections']]]) {
    const source=artwork(file);
    assert.ok(source.startsWith('<svg '), `${path.basename(file)} must be bundled`);
    assert.ok(Buffer.byteLength(source,'utf8') < 12000, 'low-memory vector budgets apply independently');
    assert.match(source,/viewBox="0 0 \d+ \d+"/);
    for(const motif of motifs) assert.match(source,new RegExp(`id="${motif}"`));
    const safe=source.replace('xmlns="http://www.w3.org/2000/svg"','');
    assert.doesNotMatch(safe,/<script|<foreignObject|<image|<animate|<set|https?:|xlink:href|@import/i);
  }
});

test('both scenes showcase the same living garden and bridge without making decorative artwork speak or intercept play', () => {
  for (const name of ['moonlight-grove','moonlight-bridge']) {
    const instances=[...html.matchAll(new RegExp(`<img class="${name}" src="art/${name}\\.svg" alt=""[^>]*>`, 'g'))];
    assert.equal(instances.length,2,`${name} must be shared in home and kingdom`);
  }
  assert.match(html,/class="hero-art" aria-hidden="true"/);
  assert.match(html,/class="moonlight-restoration-garden" aria-hidden="true"/);
  assert.match(html,/class="moonlight-restoration-bridge" aria-hidden="true"/);
  assert.match(css(),/\.moonlight-grove,\.moonlight-bridge\s*\{[^}]*pointer-events:none/s);
  const doors=[...html.matchAll(/<button[^>]*class="[^"]*mode-choice-(?:tetris|words)[^"]*"[^>]*data-action="(?:start|words)"[^>]*>/g)];
  assert.equal(doors.length,2,'exactly two equally primary game doors, never a third duplicate');
  assert.match(html,/mode-choice-tetris[^>]*data-action="start"/);
  assert.match(html,/mode-choice-words[^>]*data-action="words"/);
});

test('stage zero and one keep moon grove and bridge hidden; earned stage two plants, three bridges, four blooms and five glows', () => {
  const source=css();
  assert.match(source,/#kingdom-scene \.moonlight-restoration-garden,#kingdom-scene \.moonlight-restoration-bridge\s*\{[^}]*opacity:0;visibility:hidden/s);
  assert.match(source,/#kingdom-scene:is\(\[data-stage="2"\],\[data-stage="3"\],\[data-stage="4"\],\[data-stage="5"\]\) \.moonlight-restoration-garden\s*\{[^}]*opacity:1;visibility:visible/s);
  assert.match(source,/#kingdom-scene:is\(\[data-stage="3"\],\[data-stage="4"\],\[data-stage="5"\]\) \.moonlight-restoration-bridge\s*\{[^}]*opacity:1;visibility:visible/s);
  assert.match(source,/#kingdom-scene\[data-stage="4"\] \.moonlight-restoration-garden/);
  assert.match(source,/#kingdom-scene\[data-stage="5"\] \.moonlight-restoration-bridge/);
  const kingdomJs=fs.readFileSync(path.join(assets,'js','app.js'),'utf8');
  assert.match(kingdomJs,/scene\.dataset\.stage=String\(region\.stage\)/,'restoration tiers must be drawn from real progression');
});

test('garden and bridge remain scene-bound at 320px and never cover the speaking kingdom label', () => {
  const source=css();
  assert.match(source,/#kingdom-scene \.moonlight-restoration-garden\s*\{[^}]*width:100%;max-width:360px/s);
  assert.match(source,/#kingdom-scene \.moonlight-restoration-bridge\s*\{[^}]*max-width:300px/s);
  assert.match(source,/#kingdom-scene \.kingdom-label\s*\{[^}]*z-index:9/s);
  assert.match(source,/@media\(max-width:360px\)[\s\S]*?#kingdom-scene \.moonlight-restoration-bridge/s);
  assert.match(source,/#screen-home \.moonlight-grove/);
  assert.match(source,/#screen-home \.moonlight-bridge/);
});

test('the five campaign regions tint gardens with a calm palette without altering stage data or currency', () => {
  const source=css();
  for(const region of ['royal-garden','crystal-forest','cloud-castle','star-harbor','moon-kingdom']) {
    assert.match(source,new RegExp(`#kingdom-scene\\[data-region="${region}"\\]`));
  }
  assert.doesNotMatch(source,/url\s*\(\s*['"]?https?:|@import|@font-face/);
  assert.match(source,/prefers-reduced-motion:reduce/);
  assert.match(source,/\.reduce-motion #kingdom-scene \.moonlight-restoration-bridge/);
});
