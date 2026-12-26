import { ACT_MARKERS } from '../config/defaults.js';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export function formatShortTime(seconds) {
  const clamped = Math.max(0, Number(seconds) || 0);
  const totalTenths = Math.floor(clamped * 10 + 1e-6);
  const mins = Math.floor(totalTenths / 600);
  const secs = Math.floor((totalTenths % 600) / 10);
  const tenths = totalTenths % 10;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function getActiveAct(seconds) {
  for (let i = ACT_MARKERS.length - 1; i >= 0; i -= 1) {
    if (seconds >= ACT_MARKERS[i].start) {
      return ACT_MARKERS[i];
    }
  }
  return ACT_MARKERS[0];
}

/**
 * Wires up mobile-friendly playback controls, timeline scrubbing,
 * speed cycling, safe-zone overlay, cinema preview mode, and keyboard shortcuts.
 */
export function createControls({ state, getTimeline, onToggleSafeZone, onReplay, stageScaler, showToast }) {
  const btnPlay = document.getElementById('btn-play');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const btnRestart = document.getElementById('btn-restart');
  const btnLoop = document.getElementById('btn-loop');
  const btnSpeed = document.getElementById('btn-speed');
  const btnStepBack = document.getElementById('btn-step-back');
  const btnStepFwd = document.getElementById('btn-step-fwd');
  const btnSafezone = document.getElementById('btn-safezone');
  const btnCinema = document.getElementById('btn-cinema');
  const btnExitCinema = document.getElementById('btn-exit-cinema');
  const stageShell = document.getElementById('stage-shell');
  const scrubber = document.getElementById('timeline-scrubber');
  const scrubberFill = document.getElementById('scrubber-fill');
  const timecodeCurrent = document.getElementById('timecode-current');
  const actLabel = document.getElementById('act-label');

  let speedIndex = SPEED_OPTIONS.indexOf(1);
  let isScrubbing = false;
  let wasPlayingBeforeScrub = false;
  let uiRafId = null;

  function renderPlayButton(isPlaying) {
    iconPlay.toggleAttribute('hidden', isPlaying);
    iconPause.toggleAttribute('hidden', !isPlaying);
    btnPlay.setAttribute('aria-pressed', String(isPlaying));
    btnPlay.setAttribute('aria-label', isPlaying ? 'Pause animation' : 'Play animation');
  }

  function renderLoopButton(isLooping) {
    btnLoop.classList.toggle('is-active', isLooping);
    btnLoop.setAttribute('aria-pressed', String(isLooping));
  }

  function renderSafeZoneButton(enabled) {
    btnSafezone.classList.toggle('is-active', enabled);
    btnSafezone.setAttribute('aria-pressed', String(enabled));
  }

  function syncTimelineUI() {
    const tl = getTimeline();
    if (tl) {
      const duration = tl.duration() || 15;
      const t = Math.min(duration, Math.max(0, tl.time()));
      const pct = (t / duration) * 100;

      if (!isScrubbing) {
        scrubber.max = String(duration);
        scrubber.value = t.toFixed(2);
      }
      scrubberFill.style.width = `${pct.toFixed(2)}%`;
      timecodeCurrent.textContent = formatShortTime(t);
      actLabel.textContent = getActiveAct(t).id;
      renderPlayButton(!tl.paused() && tl.progress() < 1);
    }

    uiRafId = window.requestAnimationFrame(syncTimelineUI);
  }

  function togglePlayPause() {
    const tl = getTimeline();
    if (!tl) return;
    if (tl.progress() >= 0.999) {
      tl.restart();
      renderPlayButton(true);
      return;
    }
    if (tl.paused()) {
      tl.play();
      renderPlayButton(true);
    } else {
      tl.pause();
      renderPlayButton(false);
    }
  }

  function jumpBy(deltaSeconds) {
    const tl = getTimeline();
    if (!tl) return;
    const duration = tl.duration() || 15;
    const nextTime = Math.min(duration, Math.max(0, tl.time() + deltaSeconds));
    tl.time(nextTime);
  }

  function cycleSpeed() {
    speedIndex = (speedIndex + 1) % SPEED_OPTIONS.length;
    const nextSpeed = SPEED_OPTIONS[speedIndex];
    const currentPace = state.get().pace || 1;
    const tl = getTimeline();
    if (tl) {
      tl.timeScale(nextSpeed * currentPace);
    }
    btnSpeed.textContent = `${nextSpeed}×`;
    showToast?.(`Playback speed: ${nextSpeed}×`);
  }

  function getSelectedSpeed() {
    return SPEED_OPTIONS[speedIndex];
  }

  function setCinemaMode(enabled) {
    document.body.classList.toggle('cinema-mode', enabled);
    // Wait one frame for CSS layout change, then refit exact 9:16 stage
    window.requestAnimationFrame(() => stageScaler.update());
  }

  btnPlay.addEventListener('click', togglePlayPause);

  btnRestart.addEventListener('click', () => {
    onReplay();
    renderPlayButton(true);
  });

  btnLoop.addEventListener('click', () => {
    const nextLoop = !state.get().loop;
    state.update({ loop: nextLoop });
    renderLoopButton(nextLoop);
    showToast?.(nextLoop ? 'Loop enabled' : 'Loop disabled');
  });

  btnSpeed.addEventListener('click', cycleSpeed);
  btnStepBack.addEventListener('click', () => jumpBy(-1));
  btnStepFwd.addEventListener('click', () => jumpBy(1));

  btnSafezone.addEventListener('click', () => {
    onToggleSafeZone();
  });

  btnCinema.addEventListener('click', () => {
    setCinemaMode(true);
    showToast?.('Tap stage to play/pause');
  });

  btnExitCinema.addEventListener('click', () => {
    setCinemaMode(false);
  });

  // Tapping the stage itself toggles play/pause smoothly on mobile
  stageShell.addEventListener('click', () => {
    togglePlayPause();
  });

  // Precision range scrubbing
  function beginScrub() {
    const tl = getTimeline();
    if (!tl) return;
    if (!isScrubbing) {
      wasPlayingBeforeScrub = !tl.paused();
      isScrubbing = true;
      tl.pause();
    }
  }

  function endScrub() {
    const tl = getTimeline();
    if (!tl || !isScrubbing) return;
    isScrubbing = false;
    if (wasPlayingBeforeScrub && tl.progress() < 0.999) {
      tl.play();
    }
  }

  scrubber.addEventListener('pointerdown', beginScrub);
  scrubber.addEventListener('touchstart', beginScrub, { passive: true });
  scrubber.addEventListener('input', () => {
    const tl = getTimeline();
    if (!tl) return;
    const targetTime = parseFloat(scrubber.value) || 0;
    tl.pause();
    tl.time(targetTime);
    const duration = tl.duration() || 15;
    scrubberFill.style.width = `${((targetTime / duration) * 100).toFixed(2)}%`;
    timecodeCurrent.textContent = formatShortTime(targetTime);
    actLabel.textContent = getActiveAct(targetTime).id;
  });
  window.addEventListener('pointerup', endScrub);
  window.addEventListener('touchend', endScrub, { passive: true });

  // Keyboard shortcuts for desktop or Android Bluetooth keyboard users
  window.addEventListener('keydown', (event) => {
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.code === 'Space') {
      event.preventDefault();
      togglePlayPause();
    } else if (event.key === 'r' || event.key === 'R') {
      onReplay();
    } else if (event.key === 'l' || event.key === 'L') {
      const nextLoop = !state.get().loop;
      state.update({ loop: nextLoop });
      renderLoopButton(nextLoop);
    } else if (event.key === 'f' || event.key === 'F') {
      setCinemaMode(!document.body.classList.contains('cinema-mode'));
    } else if (event.key === 'Escape' && document.body.classList.contains('cinema-mode')) {
      setCinemaMode(false);
    } else if (event.key === 'ArrowLeft') {
      jumpBy(-0.5);
    } else if (event.key === 'ArrowRight') {
      jumpBy(0.5);
    }
  });

  // Initial visual state
  const init = state.get();
  renderLoopButton(init.loop);
  renderSafeZoneButton(init.safeZone);
  uiRafId = window.requestAnimationFrame(syncTimelineUI);

  return {
    getSelectedSpeed,
    syncState(snapshot) {
      renderLoopButton(snapshot.loop);
      renderSafeZoneButton(snapshot.safeZone);
    },
    destroy() {
      if (uiRafId !== null) window.cancelAnimationFrame(uiRafId);
    },
  };
}
