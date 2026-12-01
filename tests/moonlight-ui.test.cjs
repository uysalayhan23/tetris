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

test('at 320px the six Tetris commands each reserve a true 48px-wide thumb target without hiding hold or drop', () => {
  const usableWidth = 320 - 2 * 8;
  const neededWidth = 6 * 48 + 5 * 3;
  assert.ok(neededWidth <= usableWidth, 'six independent 48px actions must physically fit');
  const rule = css();
  assert.match(rule, /#screen-play\s*\{\s*padding-left:\s*8px;\s*padding-right:\s*8px/);
  assert.match(rule, /#screen-play \.game-controls\s*\{[^}]*gap:\s*3px/s);
  assert.match(rule, /#screen-play \.game-controls button\s*\{[^}]*min-width:\s*48px/s);
  for(const action of ['hold','left','rotate','right','down','drop']){
    assert.match(html, new RegExp(`data-action="${action}"`), `${action} must remain accessible`);
  }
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
