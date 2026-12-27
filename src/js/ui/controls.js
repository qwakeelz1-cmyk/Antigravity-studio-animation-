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
  const scrubberTrack = document.getElementById('scrubber-track');
  const scrubberFill = document.getElementById('scrubber-fill');
  const timecodeCurrent = document.getElementById('timecode-current');
  const timecodeDuration = document.querySelector('.timecode-duration');
  const actLabel = document.getElementById('act-label');

  let speedIndex = SPEED_OPTIONS.indexOf(1);
  let isScrubbing = false;
  let wasPlayingBeforeScrub = false;
  let uiRafId = null;
  let uiEnabled = true;

  function renderActMarkers(duration = 15) {
    if (!scrubberTrack || !duration) return;
    scrubberTrack.querySelectorAll('.scrubber-marker').forEach((node) => node.remove());
    ACT_MARKERS.slice(1).forEach((marker) => {
      const pct = Math.min(100, Math.max(0, (marker.start / duration) * 100));
      const dot = document.createElement('span');
      dot.className = 'scrubber-marker';
      dot.style.left = `${pct.toFixed(2)}%`;
      dot.title = `${marker.id}: ${marker.name}`;
      scrubberTrack.appendChild(dot);
    });
  }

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

  function updateReadouts(t, duration) {
    const pct = (t / duration) * 100;
    if (!isScrubbing) {
      scrubber.max = String(duration);
      scrubber.value = t.toFixed(2);
    }
    const formatted = formatShortTime(t);
    const activeAct = getActiveAct(t);
    scrubberFill.style.width = `${pct.toFixed(2)}%`;
    scrubber.setAttribute('aria-valuetext', `${formatted} of ${formatShortTime(duration)}, ${activeAct.id}`);
    timecodeCurrent.textContent = formatted;
    if (timecodeDuration) {
      timecodeDuration.textContent = ` / ${formatShortTime(duration)}`;
    }
    actLabel.textContent = activeAct.id;
  }

  function syncTimelineUI() {
    if (!uiEnabled || document.hidden) {
      uiRafId = null;
      return;
    }

    const tl = getTimeline();
    if (tl) {
      const duration = tl.duration() || 15;
      const t = Math.min(duration, Math.max(0, tl.time()));
      updateReadouts(t, duration);
      renderPlayButton(!tl.paused() && tl.progress() < 1);
    }

    uiRafId = window.requestAnimationFrame(syncTimelineUI);
  }

  function startUiLoop() {
    if (!uiEnabled || uiRafId !== null || document.hidden) return;
    uiRafId = window.requestAnimationFrame(syncTimelineUI);
  }

  function stopUiLoop() {
    if (uiRafId !== null) {
      window.cancelAnimationFrame(uiRafId);
      uiRafId = null;
    }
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
    updateReadouts(nextTime, duration);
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

  function setCinemaMode(enabled, { syncNativeFullscreen = true } = {}) {
    document.body.classList.toggle('cinema-mode', enabled);

    if (syncNativeFullscreen) {
      if (enabled && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {
          // CSS cinema mode still works when native fullscreen is unsupported or blocked
        });
      } else if (!enabled && document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }

    // Wait one frame for CSS layout change, then refit exact 9:16 stage
    window.requestAnimationFrame(() => stageScaler.update());
  }

  function handleFullscreenChange() {
    const inNativeFullscreen = Boolean(document.fullscreenElement);
    if (!inNativeFullscreen && document.body.classList.contains('cinema-mode')) {
      setCinemaMode(false, { syncNativeFullscreen: false });
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stopUiLoop();
    } else {
      startUiLoop();
    }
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

  // Precision range scrubbing (cancel-safe for Android edge-swipe gestures)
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
    updateReadouts(targetTime, duration);
  });
  window.addEventListener('pointerup', endScrub);
  window.addEventListener('pointercancel', endScrub);
  window.addEventListener('touchend', endScrub, { passive: true });
  window.addEventListener('touchcancel', endScrub, { passive: true });
  document.addEventListener('fullscreenchange', handleFullscreenChange);
  document.addEventListener('visibilitychange', handleVisibilityChange);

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
  renderActMarkers(init.duration || 15);
  renderLoopButton(init.loop);
  renderSafeZoneButton(init.safeZone);
  startUiLoop();

  return {
    getSelectedSpeed,
    setUiEnabled(enabled) {
      uiEnabled = Boolean(enabled);
      if (uiEnabled) {
        startUiLoop();
      } else {
        stopUiLoop();
      }
    },
    renderActMarkers,
    syncState(snapshot) {
      renderLoopButton(snapshot.loop);
      renderSafeZoneButton(snapshot.safeZone);
    },
    destroy() {
      stopUiLoop();
      window.removeEventListener('pointerup', endScrub);
      window.removeEventListener('pointercancel', endScrub);
      window.removeEventListener('touchend', endScrub);
      window.removeEventListener('touchcancel', endScrub);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    },
  };
}
