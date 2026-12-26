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

// 7. Verify reusable animation function exports
for (const fnName of [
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

for (const fnName of ['shutterTransition', 'beamWipe', 'sceneFade', 'depthShift']) {
  assert.equal(typeof transitions[fnName], 'function', `Missing transition: ${fnName}`);
}

assert.equal(typeof getSequence('documentary-intro').build, 'function');

console.log('✓ All Antigravity Studio smoke tests passed.');
