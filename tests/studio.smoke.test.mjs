import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import {
  ACCENT_PALETTES,
  ACT_MARKERS,
  DEFAULT_SEQUENCE_CONFIG,
  STAGE_CONFIG,
  getAccentById,
} from '../src/js/config/defaults.js';
import { computeStageFit } from '../src/js/core/stageScaler.js';
import { computeMotePosition } from '../src/js/core/atmosphere.js';
import { formatArchivalTimecode } from '../src/js/sequences/documentaryIntro.js';
import { formatShortTime, getActiveAct } from '../src/js/ui/controls.js';
import * as primitives from '../src/js/animations/primitives.js';
import * as transitions from '../src/js/animations/transitions.js';
import { getSequence } from '../src/js/sequences/registry.js';

const rootDir = process.cwd();

// 1. Check required files exist
const requiredFiles = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'docs/EXPORT_PIPELINE.md',
  'assets/icon.svg',
  'src/vendor/gsap.min.js',
  'src/css/tokens.css',
  'src/css/base.css',
  'src/css/studio.css',
  'src/css/stage.css',
  'src/js/main.js',
  'src/js/config/defaults.js',
  'src/js/core/stageScaler.js',
  'src/js/core/atmosphere.js',
  'src/js/core/studioState.js',
  'src/js/animations/primitives.js',
  'src/js/animations/transitions.js',
  'src/js/sequences/documentaryIntro.js',
  'src/js/sequences/registry.js',
  'src/js/ui/controls.js',
  'src/js/ui/inspector.js',
];

for (const rel of requiredFiles) {
  assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing required file: ${rel}`);
}

// 2. Verify GSAP vendor bundle is non-trivial
const gsapSize = fs.statSync(path.join(rootDir, 'src/vendor/gsap.min.js')).size;
assert.ok(gsapSize > 50000, `Expected local GSAP bundle >50KB, got ${gsapSize}`);

// 3. Syntax check all JS modules with node --check
for (const rel of requiredFiles.filter((f) => f.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', path.join(rootDir, rel)]);
}

// 4. Verify exact 9:16 stage design math
assert.equal(STAGE_CONFIG.width, 1080);
assert.equal(STAGE_CONFIG.height, 1920);
assert.equal(DEFAULT_SEQUENCE_CONFIG.duration, 15.0);

const phoneFit = computeStageFit(360, 640);
assert.equal(phoneFit.width, 360);
assert.equal(phoneFit.height, 640);

const narrowFit = computeStageFit(320, 900);
assert.equal(narrowFit.width, 320);
assert.equal(narrowFit.height, 569);

const wideFit = computeStageFit(1200, 720);
assert.equal(wideFit.height, 720);
assert.equal(wideFit.width, 405);

// 5. Verify timecode & act marker calculations
assert.equal(formatArchivalTimecode(0, 24), '00:00:00');
assert.equal(formatArchivalTimecode(1.5, 24), '00:01:12');
assert.equal(formatArchivalTimecode(15, 24), '00:15:00');
assert.equal(formatShortTime(7.6), '00:07.6');

assert.equal(ACT_MARKERS.length, 4);
assert.equal(ACT_MARKERS[0].start, 0);
assert.equal(ACT_MARKERS[ACT_MARKERS.length - 1].end, 15.0);
assert.equal(getActiveAct(0.5).id, 'ACT I');
assert.equal(getActiveAct(4.2).id, 'ACT II');
assert.equal(getActiveAct(8.0).id, 'ACT III');
assert.equal(getActiveAct(13.5).id, 'ACT IV');

// 6. Verify accent palettes and fallback
assert.ok(ACCENT_PALETTES.length >= 4);
assert.equal(getAccentById('missing').id, ACCENT_PALETTES[0].id);

// 7. Verify reusable animation function exports & deterministic math helpers
for (const fnName of [
  'computeTypewriterSlice',
  'maskedTextReveal',
  'maskedTextExit',
  'drawRule',
  'fadeSlide',
  'revealBrackets',
  'slowParallaxDrift',
  'typewriterText',
  'trackingSettle',
  'drawSvgCircle',
  'crosshairFocus',
]) {
  assert.equal(typeof primitives[fnName], 'function', `Missing primitive: ${fnName}`);
}

assert.equal(primitives.computeTypewriterSlice('ANTARCTICA', -0.2), '');
assert.equal(primitives.computeTypewriterSlice('ANTARCTICA', 0), '');
assert.equal(primitives.computeTypewriterSlice('ANTARCTICA', 0.5), 'ANTAR');
assert.equal(primitives.computeTypewriterSlice('ANTARCTICA', 1.2), 'ANTARCTICA');

const sampleMote = { x: 100, y: 200, vx: 2.5, vy: -8, alpha: 0.2, phase: 0.5 };
const p1 = computeMotePosition(sampleMote, 5.25, 540, 960);
const p2 = computeMotePosition(sampleMote, 5.25, 540, 960);
assert.deepEqual(p1, p2, 'computeMotePosition must be deterministic');
assert.ok(p1.x >= -12 && p1.x <= 552, `Mote x out of wrap bounds: ${p1.x}`);
assert.ok(p1.y >= -12 && p1.y <= 972, `Mote y out of wrap bounds: ${p1.y}`);

for (const fnName of ['shutterTransition', 'beamWipe', 'sceneFade', 'depthShift']) {
  assert.equal(typeof transitions[fnName], 'function', `Missing transition: ${fnName}`);
}

assert.equal(typeof getSequence('documentary-intro').build, 'function');

// 8. Verify PWA manifest, offline Service Worker, and regression guards
const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.webmanifest'), 'utf8'));
assert.equal(manifest.id, './');
assert.equal(manifest.start_url, './index.html');
assert.equal(manifest.scope, './');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'Manifest must define icons');

const swSource = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');
for (const asset of [
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './src/vendor/gsap.min.js',
  './src/js/main.js',
]) {
  assert.ok(swSource.includes(`'${asset}'`), `sw.js missing cached asset: ${asset}`);
}

const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('rel="apple-touch-icon"'), 'index.html should include apple-touch-icon');
assert.ok(indexHtml.includes('src/css/stage.css?v='), 'index.html should version CSS assets to prevent CDN cache skew');
assert.ok(indexHtml.includes('src/js/main.js?v='), 'index.html should version main.js entrypoint');
assert.ok(!/id="customize-sheet"[^>]*\binert\b/.test(indexHtml), 'Static inert on HTML risks cache-skew deadlock');

const inspectorSource = fs.readFileSync(path.join(rootDir, 'src/js/ui/inspector.js'), 'utf8');
assert.ok(inspectorSource.includes("sheet.setAttribute('inert', '')"), 'inspector.js must manage inert state');
assert.ok(inspectorSource.includes("sheet.removeAttribute('inert')"), 'inspector.js must remove inert on open');

const stageCss = fs.readFileSync(path.join(rootDir, 'src/css/stage.css'), 'utf8');
assert.ok(!/\.safezone-tag\s*\{[^}]*top:\s*-36px/.test(stageCss), 'safezone-tag must not overlap REEL 01 top rail');

const introSource = fs.readFileSync(path.join(rootDir, 'src/js/sequences/documentaryIntro.js'), 'utf8');
assert.ok(introSource.includes('immediateRender: false'), 'Closing curtain fade must defer immediateRender');
assert.ok(introSource.includes('computeTypewriterSlice'), 'documentaryIntro must scrub-sync typewriter text');
assert.ok(introSource.includes('opacity: 1, y: 0'), 'resetStageState must reset openCoords y offset');

const controlsSource = fs.readFileSync(path.join(rootDir, 'src/js/ui/controls.js'), 'utf8');
assert.ok(controlsSource.includes('pointercancel'), 'controls must release scrub state on pointercancel');
assert.ok(controlsSource.includes('touchcancel'), 'controls must release scrub state on touchcancel');

// 9. Verify all 12 Antigravity workspace skills exist with valid frontmatter & sections
const expectedSkills = [
  'animation-director',
  'gsap-animation',
  'hyperframes-production',
  'documentary-storytelling',
  'storyboard-director',
  'design-critique',
  'cinematic-art-direction',
  'youtube-research',
  'fact-checking',
  'video-rendering',
  'audio-design',
  'quality-control',
];

const requiredSkillSections = [
  '## Purpose',
  '## When to Activate',
  '## Step-by-Step Instructions',
  '## Quality Standards',
  '## Recommended Free Tools',
  '## Example Prompts',
  '## Known Limitations',
];

assert.ok(fs.existsSync(path.join(rootDir, '.agents/skills/README.md')), 'Missing .agents/skills/README.md');

for (const skillName of expectedSkills) {
  const skillPath = path.join(rootDir, '.agents/skills', skillName, 'SKILL.md');
  assert.ok(fs.existsSync(skillPath), `Missing skill file: ${skillPath}`);
  const content = fs.readFileSync(skillPath, 'utf8');
  const match = content.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, `Missing YAML frontmatter in ${skillName}`);
  const frontmatter = match[1];
  assert.ok(
    new RegExp(`^name:\\s*${skillName}\\s*$`, 'm').test(frontmatter),
    `Frontmatter name mismatch in ${skillName}`
  );
  assert.ok(/^description:\s*\S+/m.test(frontmatter), `Missing description in ${skillName}`);
  for (const section of requiredSkillSections) {
    assert.ok(content.includes(section), `Missing section "${section}" in ${skillName}`);
  }
}

console.log('✓ All Antigravity Studio, PWA, determinism, and 12-skill validation tests passed.');
