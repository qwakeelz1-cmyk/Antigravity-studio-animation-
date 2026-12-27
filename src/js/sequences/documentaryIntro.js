import {
  computeTypewriterSlice,
  crosshairFocus,
  drawRule,
  drawSvgCircle,
  fadeSlide,
  maskedTextExit,
  maskedTextReveal,
  revealBrackets,
  slowParallaxDrift,
  trackingSettle,
  typewriterText,
} from '../animations/primitives.js';
import {
  beamWipe,
  depthShift,
  sceneFade,
  shutterTransition,
} from '../animations/transitions.js';
import { getAccentById, STAGE_CONFIG } from '../config/defaults.js';

/**
 * Formats seconds into archival documentary SMPTE-style display (MM:SS:FF at 24fps).
 */
export function formatArchivalTimecode(seconds, fps = STAGE_CONFIG.fps) {
  const clamped = Math.max(0, Number(seconds) || 0);
  const totalFrames = Math.floor(clamped * fps + 1e-6);
  const frames = totalFrames % fps;
  const totalSecs = Math.floor(totalFrames / fps);
  const secs = totalSecs % 60;
  const mins = Math.floor(totalSecs / 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

/**
 * Queries all DOM targets inside the 1080x1920 stage once.
 */
function queryStageElements(stageEl) {
  const $ = (sel) => stageEl.querySelector(sel);
  return {
    lightshaft: $('#stage-lightshaft'),
    arcOuter: $('#arc-outer'),
    arcMid: $('#arc-mid'),
    arcInner: $('#arc-inner'),
    ridgeFar: $('#ridge-far'),
    ridgeMid: $('#ridge-mid'),
    ridgeNear: $('#ridge-near'),
    brackets: stageEl.querySelectorAll('.frame-bracket'),
    crosshair: $('#center-crosshair'),
    metaReel: $('#meta-reel'),
    metaAspect: $('#meta-aspect'),
    metaTimecode: $('#meta-timecode'),
    metaSeries: $('#meta-series'),
    openRule: $('#open-rule'),
    openCoords: $('#open-coordinates'),
    openSubnote: $('#open-subnote'),
    quoteEyebrow: $('#quote-eyebrow'),
    quoteLine1: $('#quote-line-1'),
    quoteLine2: $('#quote-line-2'),
    quoteRule: $('#quote-rule'),
    actHero: $('#act-hero'),
    heroEmblem: $('#hero-emblem'),
    emblemRing: $('#emblem-accent-ring'),
    heroKicker: $('#hero-kicker'),
    titleLine1: $('#title-line-1'),
    titleLine2: $('#title-line-2'),
    heroDivider: $('#hero-divider'),
    heroSubtitle: $('#hero-subtitle'),
    creditRule: $('#credit-rule'),
    creditChapter: $('#credit-chapter'),
    creditStudio: $('#credit-studio'),
    shutterTop: $('#shutter-top'),
    shutterBottom: $('#shutter-bottom'),
    wipeBeam: $('#wipe-beam'),
    letterboxTop: $('#letterbox-top'),
    letterboxBottom: $('#letterbox-bottom'),
    curtain: $('#stage-curtain'),
  };
}

/**
 * Applies text copy and accent CSS variables before building the timeline.
 */
export function applySequenceConfigToStage(stageEl, config) {
  const accent = getAccentById(config.accentId);
  stageEl.style.setProperty('--stage-accent', accent.hex);
  stageEl.style.setProperty('--stage-accent-rgb', accent.rgb);
  document.documentElement.style.setProperty('--stage-accent', accent.hex);
  document.documentElement.style.setProperty('--stage-accent-rgb', accent.rgb);

  stageEl.classList.toggle('no-grain', !config.grain);
  stageEl.classList.toggle('no-atmosphere', !config.atmosphere);
  stageEl.classList.toggle('show-safezone', Boolean(config.safeZone));

  const els = queryStageElements(stageEl);
  els.metaReel.textContent = config.reelLabel;
  els.metaSeries.textContent = config.seriesLabel;
  els.openSubnote.textContent = config.openSubnote;
  els.quoteEyebrow.textContent = config.quoteEyebrow;
  els.quoteLine1.textContent = config.quoteLine1;
  els.quoteLine2.textContent = config.quoteLine2;
  els.heroKicker.textContent = config.heroKicker;
  els.titleLine1.textContent = config.titleLine1;
  els.titleLine2.textContent = config.titleLine2;
  els.heroSubtitle.textContent = config.subtitle;
  els.creditChapter.textContent = config.chapterLabel;
  els.creditStudio.textContent = config.creditLine;

  return { els, accent };
}

/**
 * Resets stage elements to deterministic initial values so rebuilding
 * the timeline (e.g. after editing text) never leaves stale inline transforms.
 */
function resetStageState(gsap, els) {
  gsap.set(els.curtain, { opacity: 1 });
  gsap.set(els.lightshaft, { opacity: 0, scale: 0.94, y: 40 });
  gsap.set([els.letterboxTop, els.letterboxBottom], { yPercent: 0 });
  gsap.set(els.letterboxTop, { yPercent: -100 });
  gsap.set(els.letterboxBottom, { yPercent: 100 });
  gsap.set(els.brackets, { opacity: 0 });
  gsap.set(els.crosshair, { opacity: 0, scale: 1.5 });
  gsap.set([els.metaReel, els.metaAspect, els.metaTimecode, els.metaSeries], { opacity: 0, y: 0 });
  gsap.set([els.openRule, els.quoteRule, els.heroDivider, els.creditRule], { scaleX: 0, opacity: 0 });
  gsap.set(els.openCoords, { opacity: 1, y: 0 });
  els.openCoords.textContent = '';
  gsap.set([els.openSubnote, els.quoteEyebrow, els.quoteLine1, els.quoteLine2], { y: 0, yPercent: 115, opacity: 0 });
  gsap.set(els.actHero, { y: 0, scale: 1, opacity: 1 });
  gsap.set(els.heroEmblem, { opacity: 0, scale: 0.78, rotation: -30 });
  gsap.set(els.emblemRing, { rotation: 0, transformOrigin: '50% 50%' });
  gsap.set([els.heroKicker, els.titleLine1, els.titleLine2, els.heroSubtitle], { yPercent: 115, opacity: 0 });
  gsap.set([els.creditChapter, els.creditStudio], { yPercent: 115, opacity: 0 });
  gsap.set([els.shutterTop, els.shutterBottom], { scaleY: 0 });
  gsap.set(els.wipeBeam, { opacity: 0, x: -16 });
  gsap.set([els.arcOuter, els.arcMid, els.arcInner], { opacity: 0 });
}

/**
 * Builds the 15.0-second cinematic documentary title sequence timeline.
 *
 * Timeline Architecture (15.00s total):
 *  - Continuous: Subtle tungsten light drift, multi-layer terrain parallax, live 24fps timecode
 *  - Act I   (0.0s – 3.6s): Fade from black, letterbox aperture, registration brackets, location typewriter
 *  - Act II  (3.6s – 7.6s): Crosshair focus, beam wipe, masked poetic prologue quote, contour arc draw
 *  - Act III (7.6s – 11.6s): Cinema shutter transition, emblem reveal, monumental serif hero title lockup
 *  - Act IV  (11.6s – 15.0s): Title pushes back into depth, chapter & studio credit, resolve fade to black
 */
export function buildDocumentaryIntro(stageEl, config, gsapRef) {
  const gsap = gsapRef || window.gsap;
  if (!gsap) {
    throw new Error('GSAP must be loaded before building sequences.');
  }

  const { els } = applySequenceConfigToStage(stageEl, config);
  resetStageState(gsap, els);

  const coordStart = 0.95;
  const coordDuration = 1.25;

  const syncTimeDependentText = (timeSeconds) => {
    els.metaTimecode.textContent = formatArchivalTimecode(timeSeconds);
    const progress = (timeSeconds - coordStart) / coordDuration;
    els.openCoords.textContent = computeTypewriterSlice(config.locationMeta, progress);
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: () => {
      syncTimeDependentText(tl.time());
    },
  });

  // ========================================================================
  // CONTINUOUS BACKGROUND MOTION (0.0s – 15.0s)
  // ========================================================================
  tl.add(slowParallaxDrift(els.ridgeFar, { duration: 15, fromY: 42, toY: -32, fromScale: 1.0, toScale: 1.06 }, gsap), 0);
  tl.add(slowParallaxDrift(els.ridgeMid, { duration: 15, fromY: 56, toY: -54, fromScale: 1.02, toScale: 1.09 }, gsap), 0);
  tl.add(slowParallaxDrift(els.ridgeNear, { duration: 15, fromY: 70, toY: -78, fromScale: 1.03, toScale: 1.12 }, gsap), 0);

  tl.to(
    els.lightshaft,
    { opacity: 0.95, scale: 1.08, y: -38, duration: 7.5, ease: 'sine.inOut' },
    0.2
  ).to(
    els.lightshaft,
    { opacity: 0.72, scale: 1.14, y: -64, duration: 7.3, ease: 'sine.inOut' },
    7.7
  );

  // Subtle cartographic contour arcs drawing in early and breathing slowly
  tl.add(drawSvgCircle(els.arcOuter, { duration: 5.5, toOpacity: 0.36 }, gsap), 0.6);
  tl.add(drawSvgCircle(els.arcMid, { duration: 4.8, toOpacity: 0.28 }, gsap), 1.4);
  tl.add(drawSvgCircle(els.arcInner, { duration: 4.2, toOpacity: 0.22 }, gsap), 2.1);

  // ========================================================================
  // ACT I: COLD OPEN & ARCHIVAL LOCATION SLATE (0.0s – 3.6s)
  // ========================================================================
  tl.addLabel('act-1', 0);
  tl.add(sceneFade(els.curtain, { from: 1, to: 0, duration: 1.15, ease: 'power2.out' }, gsap), 0);

  // Cinema letterbox bars slide smoothly into frame
  tl.to(els.letterboxTop, { yPercent: 0, duration: 1.0, ease: 'power3.out' }, 0.15);
  tl.to(els.letterboxBottom, { yPercent: 0, duration: 1.0, ease: 'power3.out' }, 0.15);

  // Registration brackets and archival edge metadata
  tl.add(revealBrackets(els.brackets, { duration: 0.95, spread: 28 }, gsap), 0.45);
  tl.add(fadeSlide([els.metaReel, els.metaAspect], { duration: 0.75, y: -12, stagger: 0.08 }, gsap), 0.65);
  tl.add(fadeSlide([els.metaTimecode, els.metaSeries], { duration: 0.75, y: 12, stagger: 0.08 }, gsap), 0.75);

  // Location rule + typewriter coordinates + subnote
  tl.add(drawRule(els.openRule, { duration: 0.85 }, gsap), 0.75);
  tl.add(typewriterText(els.openCoords, config.locationMeta, { duration: coordDuration }, gsap), coordStart);
  tl.add(maskedTextReveal(els.openSubnote, { duration: 0.75 }, gsap), 1.45);

  // Exit Act I slate cleanly
  tl.add(maskedTextExit(els.openSubnote, { duration: 0.48 }, gsap), 3.05);
  tl.to(els.openCoords, { opacity: 0, y: -16, duration: 0.46, ease: 'power2.in' }, 3.05);
  tl.add(drawRule(els.openRule, { duration: 0.45, to: 0, ease: 'power2.in' }, gsap), 3.12);

  // ========================================================================
  // ACT II: GEOMETRIC TRANSITION & PROLOGUE QUOTE (3.6s – 7.6s)
  // ========================================================================
  tl.addLabel('act-2', 3.6);
  tl.add(beamWipe(els.wipeBeam, { duration: 0.9, stageWidth: STAGE_CONFIG.width }, gsap), 3.45);
  tl.add(crosshairFocus(els.crosshair, { duration: 1.05 }, gsap), 3.6);

  tl.add(maskedTextReveal(els.quoteEyebrow, { duration: 0.7 }, gsap), 3.9);
  tl.add(maskedTextReveal([els.quoteLine1, els.quoteLine2], { duration: 0.95, stagger: 0.22, ease: 'power3.out' }, gsap), 4.1);
  tl.add(drawRule(els.quoteRule, { duration: 0.85 }, gsap), 4.75);

  // Subtle upward breathing drift while viewer reads the quote
  tl.to([els.quoteLine1, els.quoteLine2], { y: -10, duration: 2.0, ease: 'sine.inOut' }, 5.05);

  // Exit Act II before shutter closes
  tl.add(maskedTextExit([els.quoteEyebrow, els.quoteLine1, els.quoteLine2], { duration: 0.48, stagger: 0.05 }, gsap), 6.85);
  tl.add(drawRule(els.quoteRule, { duration: 0.36, to: 0, ease: 'power2.in' }, gsap), 6.88);

  // ========================================================================
  // ACT III: SHUTTER TRANSITION & HERO TITLE LOCKUP (7.6s – 11.6s)
  // ========================================================================
  tl.addLabel('act-3', 7.6);
  tl.add(
    shutterTransition(els.shutterTop, els.shutterBottom, { closeDuration: 0.38, holdDuration: 0.12, openDuration: 0.62 }, gsap),
    7.2
  );

  // Geometric aperture emblem reveal + slow rotation
  tl.to(els.heroEmblem, { opacity: 1, scale: 1, rotation: 0, duration: 1.05, ease: 'power3.out' }, 7.82);
  tl.to(els.emblemRing, { rotation: 140, duration: 6.5, ease: 'none' }, 7.82);

  // Monumental serif title reveal with optical tracking settle
  tl.add(maskedTextReveal(els.heroKicker, { duration: 0.7 }, gsap), 8.0);
  tl.add(maskedTextReveal([els.titleLine1, els.titleLine2], { duration: 1.05, stagger: 0.16, ease: 'power4.out' }, gsap), 8.15);
  tl.add(trackingSettle(els.titleLine1, { from: '0.28em', to: '0.16em', duration: 1.9 }, gsap), 8.15);
  tl.add(trackingSettle(els.titleLine2, { from: '0.24em', to: '0.14em', duration: 1.9 }, gsap), 8.3);

  tl.add(drawRule(els.heroDivider, { duration: 1.05 }, gsap), 8.75);
  tl.add(maskedTextReveal(els.heroSubtitle, { duration: 0.85, ease: 'power3.out' }, gsap), 9.05);

  // ========================================================================
  // ACT IV: CHAPTER SLATE, STUDIO CREDIT & RESOLVE (11.6s – 15.0s)
  // ========================================================================
  tl.addLabel('act-4', 11.6);
  tl.add(depthShift(els.actHero, { y: -150, scale: 0.82, opacity: 0.88, duration: 1.05 }, gsap), 11.5);
  tl.add(drawRule(els.creditRule, { duration: 0.75 }, gsap), 12.0);
  tl.add(maskedTextReveal(els.creditChapter, { duration: 0.85 }, gsap), 12.15);
  tl.add(maskedTextReveal(els.creditStudio, { duration: 0.75 }, gsap), 12.48);

  // Final cinema fade-to-black landing cleanly at exactly 15.00s (deferred so t=0 stays black)
  tl.add(
    sceneFade(els.curtain, { from: 0, to: 1, duration: 1.05, ease: 'power2.inOut', immediateRender: false }, gsap),
    13.95
  );

  // Force exact duration anchor at 15.0s so scrubber & loop stay locked
  tl.to({}, { duration: 0 }, 15.0);

  return tl;
}
