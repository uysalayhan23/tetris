'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const assets = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const html = fs.readFileSync(path.join(assets, 'index.html'), 'utf8');
const cssPath = path.join(assets, 'css', 'moonlight.css');
const css = () => fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';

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
