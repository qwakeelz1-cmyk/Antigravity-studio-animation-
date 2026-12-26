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
    stageEl.classList.toggle('show-safezone', Boolean(snapshot.safeZone));

    atmosphere.setAccent(accent.rgb);
    atmosphere.setEnabled(snapshot.atmosphere);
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
      if (state.get().loop) {
        tl.restart();
      }
    });

    activeTimeline = tl;
    applyVisualFlags(snapshot);

    if (autoplay) {
      tl.play(startTime);
    } else {
      tl.pause(startTime);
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
      buildSequence({ autoplay: true, startTime: 0 });
    },
    onReset: () => {
      const snapshot = state.reset();
      buildSequence({ autoplay: true, startTime: 0 });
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

  // Start initial 15-second documentary intro immediately
  buildSequence({ autoplay: true, startTime: 0 });

  // Expose clean public scripting API for future expansion & mobile DevTools tweaking
  window.AntigravityStudio = {
    version: '1.0.0',
    stage: STAGE_CONFIG,
    primitives,
    transitions,
    getConfig: () => state.get(),
    updateConfig: (patch, { replay = true } = {}) => {
      const next = state.update(patch);
      if (replay) {
        buildSequence({ autoplay: true, startTime: 0 });
      }
      return next;
    },
    resetConfig: () => {
      const next = state.reset();
      buildSequence({ autoplay: true, startTime: 0 });
      return next;
    },
    play: () => activeTimeline?.play(),
    pause: () => activeTimeline?.pause(),
    restart: () => activeTimeline?.restart(),
    seek: (seconds) => activeTimeline?.time(Number(seconds) || 0),
    getTimeline: () => activeTimeline,
    getScale: () => stageScaler.getScale(),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapStudio);
} else {
  bootstrapStudio();
}
