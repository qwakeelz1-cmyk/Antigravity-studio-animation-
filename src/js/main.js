import { getAccentById, STAGE_CONFIG } from './config/defaults.js';
import { createAtmosphere } from './core/atmosphere.js';
import { createStageScaler } from './core/stageScaler.js';
import { createStudioState } from './core/studioState.js';
import * as primitives from './animations/primitives.js';
import * as transitions from './animations/transitions.js';
import { getSequence } from './sequences/registry.js';
import { createControls } from './ui/controls.js';
import { createInspector } from './ui/inspector.js';

function createToastController() {
  const el = document.getElementById('studio-toast');
  let timerId = null;

  return function showToast(message) {
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    if (timerId) window.clearTimeout(timerId);
    timerId = window.setTimeout(() => {
      el.classList.remove('is-visible');
    }, 1800);
  };
}

function bootstrapStudio() {
  const viewportEl = document.getElementById('stage-viewport');
  const shellEl = document.getElementById('stage-shell');
  const stageEl = document.getElementById('animation-stage');
  const atmosphereCanvas = document.getElementById('atmosphere-canvas');

  if (!window.gsap) {
    throw new Error('GSAP failed to load from ./src/vendor/gsap.min.js');
  }

  const showToast = createToastController();
  const state = createStudioState();
  const stageScaler = createStageScaler({ viewportEl, shellEl, stageEl });
  const atmosphere = createAtmosphere(atmosphereCanvas);

  let renderMode = false;
  let activeTimeline = null;
  let controls = null;
  let inspector = null;

  function applyVisualFlags(snapshot) {
    const accent = getAccentById(snapshot.accentId);
    stageEl.style.setProperty('--stage-accent', accent.hex);
    stageEl.style.setProperty('--stage-accent-rgb', accent.rgb);
    document.documentElement.style.setProperty('--stage-accent', accent.hex);
    document.documentElement.style.setProperty('--stage-accent-rgb', accent.rgb);

    stageEl.classList.toggle('no-grain', !snapshot.grain);
    stageEl.classList.toggle('no-atmosphere', !snapshot.atmosphere);
    stageEl.classList.toggle('show-safezone', Boolean(snapshot.safeZone) && !renderMode);

    atmosphere.setAccent(accent.rgb);
    atmosphere.setEnabled(snapshot.atmosphere);
  }

  function seekExact(seconds) {
    if (!activeTimeline) return 0;
    const duration = activeTimeline.duration() || 15;
    const clamped = Math.max(0, Math.min(duration, Number(seconds) || 0));
    activeTimeline.pause();
    activeTimeline.time(clamped, false);
    atmosphere.renderAtTime(clamped);
    return clamped;
  }

  function setRenderMode(enabled) {
    renderMode = Boolean(enabled);
    document.body.classList.toggle('render-mode', renderMode);
    atmosphere.setLiveEnabled(!renderMode);
    controls?.setUiEnabled(!renderMode);
    applyVisualFlags(state.get());
    stageScaler.update();
    if (renderMode && activeTimeline) {
      activeTimeline.pause();
      atmosphere.renderAtTime(activeTimeline.time());
    }
  }

  function buildSequence({ autoplay = true, startTime = 0 } = {}) {
    const snapshot = state.get();
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }

    const sequence = getSequence(snapshot.sequenceId);
    const tl = sequence.build(stageEl, snapshot, window.gsap);
    const speedMultiplier = controls ? controls.getSelectedSpeed() : 1;
    tl.timeScale(speedMultiplier * (snapshot.pace || 1));

    tl.eventCallback('onComplete', () => {
      if (!renderMode && state.get().loop) {
        tl.restart();
      }
    });

    activeTimeline = tl;
    controls?.renderActMarkers(tl.duration() || snapshot.duration || 15);
    applyVisualFlags(snapshot);

    if (autoplay && !renderMode) {
      tl.play(startTime);
    } else {
      tl.pause(startTime);
      atmosphere.renderAtTime(startTime);
    }

    return tl;
  }

  controls = createControls({
    state,
    getTimeline: () => activeTimeline,
    stageScaler,
    showToast,
    onToggleSafeZone: () => {
      const next = !state.get().safeZone;
      state.update({ safeZone: next });
      showToast(next ? '9:16 safe-zone guides on' : 'Safe-zone guides off');
    },
    onReplay: () => {
      if (activeTimeline) {
        activeTimeline.restart();
      } else {
        buildSequence({ autoplay: true });
      }
    },
  });

  inspector = createInspector({
    state,
    showToast,
    onApply: (patch) => {
      state.update(patch);
      buildSequence({ autoplay: !renderMode, startTime: 0 });
    },
    onReset: () => {
      const snapshot = state.reset();
      buildSequence({ autoplay: !renderMode, startTime: 0 });
      return snapshot;
    },
  });

  // React to lightweight state toggles without resetting playback position
  state.subscribe((snapshot, changedKeys) => {
    applyVisualFlags(snapshot);
    controls.syncState(snapshot);
    inspector.syncState(snapshot);

    if (changedKeys.includes('pace') && activeTimeline) {
      activeTimeline.timeScale(controls.getSelectedSpeed() * (snapshot.pace || 1));
    }
  });

  const urlParams = new URLSearchParams(window.location.search);
  const startInRenderMode = urlParams.get('render') === '1';

  // Start initial 15-second documentary intro (or hold at frame 0 in render mode)
  buildSequence({ autoplay: !startInRenderMode, startTime: 0 });
  if (startInRenderMode) {
    setRenderMode(true);
    seekExact(0);
  }

  const readyPromise = (document.fonts && document.fonts.ready)
    ? document.fonts.ready.catch(() => undefined)
    : Promise.resolve();

  // Register offline Service Worker for installable Android PWA (skipped in render mode)
  if (!startInRenderMode && 'serviceWorker' in navigator) {
    const isSecureLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (window.location.protocol === 'https:' || isSecureLocal) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
          // Offline caching is a progressive enhancement; do not break preview if registration fails
        });
      });
    }
  }

  // Expose clean public scripting & deterministic frame-capture API
  window.AntigravityStudio = {
    version: '1.1.0',
    stage: STAGE_CONFIG,
    primitives,
    transitions,
    ready: readyPromise,
    getConfig: () => state.get(),
    updateConfig: (patch, { replay = true } = {}) => {
      const next = state.update(patch);
      if (replay) {
        buildSequence({ autoplay: !renderMode, startTime: 0 });
      }
      return next;
    },
    resetConfig: () => {
      const next = state.reset();
      buildSequence({ autoplay: !renderMode, startTime: 0 });
      return next;
    },
    play: () => activeTimeline?.play(),
    pause: () => activeTimeline?.pause(),
    restart: () => activeTimeline?.restart(),
    seek: (seconds) => seekExact(seconds),
    seekExact,
    seekFrame: (frameIndex, fps = STAGE_CONFIG.fps) => {
      const safeFps = Math.max(1, Number(fps) || STAGE_CONFIG.fps);
      const safeFrame = Math.max(0, Math.floor(Number(frameIndex) || 0));
      return seekExact(safeFrame / safeFps);
    },
    getFrameCount: (fps = STAGE_CONFIG.fps) => {
      const safeFps = Math.max(1, Number(fps) || STAGE_CONFIG.fps);
      const duration = activeTimeline ? activeTimeline.duration() : state.get().duration || 15;
      return Math.round(duration * safeFps);
    },
    setRenderMode,
    isRenderMode: () => renderMode,
    getTimeline: () => activeTimeline,
    getScale: () => stageScaler.getScale(),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapStudio);
} else {
  bootstrapStudio();
}
