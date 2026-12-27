/**
 * Pure deterministic particle position for a given timestamp in seconds.
 * Enables repeatable frame-accurate offline rendering with zero cumulative drift.
 */
export function computeMotePosition(mote, timeSeconds, width, height) {
  const t = Math.max(0, Number(timeSeconds) || 0);
  const phase = mote.phase + t * 0.8;
  const driftX = mote.vx * t + Math.sin(phase) * 4.0;
  const driftY = mote.vy * t;

  const wrapW = width + 24;
  const wrapH = height + 24;
  const wrap = (val, span) => ((val % span) + span) % span;

  const x = wrap(mote.x + driftX + 12, wrapW) - 12;
  const y = wrap(mote.y + driftY + 12, wrapH) - 12;
  const twinkle = 0.65 + 0.35 * Math.sin(phase * 1.7);

  return { x, y, alpha: mote.alpha * twinkle };
}

/**
 * Lightweight Canvas atmospheric dust-mote generator.
 * Uses subtle low-density organic particles to evoke archival 35mm cinema depth.
 */
export function createAtmosphere(canvas) {
  if (!canvas || !canvas.getContext) {
    return {
      setEnabled() {},
      setLiveEnabled() {},
      setAccent() {},
      renderAtTime() {},
      destroy() {},
    };
  }

  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const moteCount = 46;

  let enabled = true;
  let liveEnabled = true;
  let accentRgb = '207, 161, 90';
  let rafId = null;
  let startTimestamp = null;

  // Deterministic pseudo-random seed for clean repeatable visual character
  let seed = 1958;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const motes = Array.from({ length: moteCount }, () => {
    const isWarm = rand() > 0.68;
    return {
      x: rand() * width,
      y: rand() * height,
      r: 0.7 + rand() * 1.9,
      vx: (rand() - 0.5) * 6,
      vy: -4 - rand() * 9,
      alpha: 0.08 + rand() * 0.24,
      phase: rand() * Math.PI * 2,
      isWarm,
    };
  });

  function drawAtTime(timeSeconds) {
    ctx.clearRect(0, 0, width, height);
    if (!enabled) return;

    for (let i = 0; i < motes.length; i += 1) {
      const m = motes[i];
      const pos = computeMotePosition(m, timeSeconds, width, height);
      const color = m.isWarm ? accentRgb : '242, 237, 228';
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color}, ${pos.alpha.toFixed(3)})`;
      ctx.arc(pos.x, pos.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderFrame(timestamp) {
    if (!enabled || !liveEnabled || (typeof document !== 'undefined' && document.hidden)) {
      rafId = null;
      return;
    }

    if (startTimestamp === null) startTimestamp = timestamp;
    drawAtTime((timestamp - startTimestamp) / 1000);
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function start() {
    if (rafId !== null || !enabled || !liveEnabled) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function stop({ clear = false } = {}) {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (clear) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stop({ clear: false });
    } else {
      start();
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  start();

  return {
    setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled);
      if (enabled) {
        if (liveEnabled) {
          start();
        }
      } else {
        stop({ clear: true });
      }
    },
    setLiveEnabled(nextLive) {
      liveEnabled = Boolean(nextLive);
      if (liveEnabled) {
        start();
      } else {
        stop({ clear: false });
      }
    },
    setAccent(rgbString) {
      if (typeof rgbString === 'string' && rgbString.trim()) {
        accentRgb = rgbString.trim();
      }
    },
    renderAtTime(timeSeconds) {
      drawAtTime(timeSeconds);
    },
    destroy() {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      stop({ clear: true });
    },
  };
}
