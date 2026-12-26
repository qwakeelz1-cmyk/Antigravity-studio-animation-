/**
 * Lightweight Canvas atmospheric dust-mote generator.
 * Uses subtle low-density organic particles to evoke archival 35mm cinema depth.
 */
export function createAtmosphere(canvas) {
  if (!canvas || !canvas.getContext) {
    return { setEnabled() {}, setAccent() {}, destroy() {} };
  }

  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const moteCount = 46;

  let enabled = true;
  let accentRgb = '207, 161, 90';
  let rafId = null;
  let lastTime = 0;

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

  function renderFrame(timestamp) {
    if (!enabled) {
      rafId = null;
      return;
    }

    const dt = lastTime ? Math.min(0.05, (timestamp - lastTime) / 1000) : 0.016;
    lastTime = timestamp;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < motes.length; i += 1) {
      const m = motes[i];
      m.phase += dt * 0.8;
      m.x += (m.vx + Math.sin(m.phase) * 3.2) * dt;
      m.y += m.vy * dt;

      if (m.y < -12) {
        m.y = height + 12;
        m.x = (m.x + width * 0.37) % width;
      }
      if (m.x < -12) m.x = width + 12;
      if (m.x > width + 12) m.x = -12;

      const twinkle = 0.65 + 0.35 * Math.sin(m.phase * 1.7);
      const color = m.isWarm ? accentRgb : '242, 237, 228';
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color}, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(renderFrame);
  }

  function start() {
    if (rafId !== null || !enabled) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function stop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    ctx.clearRect(0, 0, width, height);
  }

  start();

  return {
    setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled);
      if (enabled) {
        start();
      } else {
        stop();
      }
    },
    setAccent(rgbString) {
      if (typeof rgbString === 'string' && rgbString.trim()) {
        accentRgb = rgbString.trim();
      }
    },
    destroy() {
      stop();
    },
  };
}
