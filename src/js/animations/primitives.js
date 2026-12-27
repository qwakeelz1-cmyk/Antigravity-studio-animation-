/**
 * Reusable GSAP Animation Primitives for Antigravity Documentary Studio.
 * Every function returns a GSAP tween or timeline so sequences can compose,
 * scale timing, and scrub deterministically.
 */

function requireGsap(gsapRef) {
  const engine = gsapRef || (typeof window !== 'undefined' ? window.gsap : null);
  if (!engine) {
    throw new Error('GSAP is required. Ensure src/vendor/gsap.min.js is loaded.');
  }
  return engine;
}

/**
 * Slides typography up or down from behind an overflow:hidden mask line.
 */
export function maskedTextReveal(targets, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    duration = 0.9,
    delay = 0,
    yPercent = 115,
    stagger = 0.08,
    ease = 'power3.out',
    fromOpacity = 0,
  } = options;

  return gsap.fromTo(
    targets,
    { yPercent, opacity: fromOpacity },
    { yPercent: 0, opacity: 1, duration, delay, stagger, ease, clearProps: 'willChange' }
  );
}

/**
 * Exits typography cleanly behind its mask line.
 */
export function maskedTextExit(targets, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    duration = 0.65,
    delay = 0,
    yPercent = -115,
    stagger = 0.06,
    ease = 'power3.in',
  } = options;

  return gsap.to(targets, {
    yPercent,
    opacity: 0,
    duration,
    delay,
    stagger,
    ease,
  });
}

/**
 * Draws a hairline rule smoothly along X or Y axis.
 */
export function drawRule(target, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    duration = 0.95,
    delay = 0,
    axis = 'x',
    origin = 'center center',
    to = 1,
    ease = 'expo.inOut',
  } = options;

  const prop = axis === 'y' ? 'scaleY' : 'scaleX';
  gsap.set(target, { transformOrigin: origin });
  return gsap.to(target, {
    [prop]: to,
    opacity: to > 0 ? 1 : 0,
    duration,
    delay,
    ease,
  });
}

/**
 * Subtle fade + positional drift commonly used for archival metadata.
 */
export function fadeSlide(targets, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    duration = 0.8,
    delay = 0,
    x = 0,
    y = 20,
    fromOpacity = 0,
    toOpacity = 1,
    stagger = 0.06,
    ease = 'power2.out',
  } = options;

  return gsap.fromTo(
    targets,
    { x, y, opacity: fromOpacity },
    { x: 0, y: 0, opacity: toOpacity, duration, delay, stagger, ease }
  );
}

/**
 * Animates four corner registration brackets inward toward the frame edge.
 */
export function revealBrackets(targets, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const { duration = 0.9, spread = 24, ease = 'power3.out' } = options;

  return gsap.fromTo(
    targets,
    {
      opacity: 0,
      x: (index) => (index % 2 === 0 ? -spread : spread),
      y: (index) => (index < 2 ? -spread : spread),
    },
    {
      opacity: 1,
      x: 0,
      y: 0,
      duration,
      stagger: 0.05,
      ease,
    }
  );
}

/**
 * Applies slow Ken Burns-style parallax drift to backgrounds and vector terrain.
 */
export function slowParallaxDrift(target, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    duration = 15,
    fromX = 0,
    toX = 0,
    fromY = 0,
    toY = -36,
    fromScale = 1,
    toScale = 1.07,
    ease = 'none',
  } = options;

  return gsap.fromTo(
    target,
    { x: fromX, y: fromY, scale: fromScale, transformOrigin: 'center center' },
    { x: toX, y: toY, scale: toScale, duration, ease }
  );
}

/**
 * Pure helper returning the exact typewriter substring for a normalized progress [0..1].
 */
export function computeTypewriterSlice(fullText, progress) {
  const text = String(fullText ?? '');
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  const count = Math.round(clamped * text.length);
  return text.slice(0, count);
}

/**
 * Deterministic scrubbable typewriter reveal for documentary coordinates/timestamps.
 */
export function typewriterText(target, fullText, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const { duration = 1.2, delay = 0, ease = 'none' } = options;
  const text = String(fullText ?? '');
  const state = { chars: 0 };

  const sync = () => {
    const count = Math.max(0, Math.min(text.length, Math.round(state.chars)));
    target.textContent = text.slice(0, count);
  };

  return gsap.fromTo(
    state,
    { chars: 0 },
    {
      chars: text.length,
      duration,
      delay,
      ease,
      immediateRender: false,
      onStart: sync,
      onUpdate: sync,
      onComplete: () => {
        target.textContent = text;
      },
      onReverseComplete: () => {
        target.textContent = '';
      },
    }
  );
}

/**
 * Animates letter-spacing optical settle on monumental display titles.
 */
export function trackingSettle(target, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    from = '0.28em',
    to = '0.16em',
    duration = 1.8,
    ease = 'power3.out',
  } = options;

  return gsap.fromTo(target, { letterSpacing: from }, { letterSpacing: to, duration, ease });
}

/**
 * Draws an SVG circle outline using stroke-dashoffset for crisp geometric reveals.
 */
export function drawSvgCircle(circleEl, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const { duration = 1.8, ease = 'power2.inOut', fromOpacity = 0, toOpacity = 1 } = options;
  const radius = Number(circleEl.getAttribute('r')) || 100;
  const circumference = 2 * Math.PI * radius;

  gsap.set(circleEl, {
    strokeDasharray: circumference,
    strokeDashoffset: circumference,
    opacity: fromOpacity,
  });

  return gsap.to(circleEl, {
    strokeDashoffset: 0,
    opacity: toOpacity,
    duration,
    ease,
  });
}

/**
 * Brief subtle crosshair focus flash.
 */
export function crosshairFocus(target, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const { duration = 1.2, ease = 'power2.inOut' } = options;
  const tl = gsap.timeline();

  tl.fromTo(
    target,
    { opacity: 0, scale: 1.5, rotation: -12 },
    { opacity: 0.85, scale: 1, rotation: 0, duration: duration * 0.45, ease: 'power3.out' }
  ).to(target, {
    opacity: 0,
    scale: 0.72,
    duration: duration * 0.55,
    ease,
  });

  return tl;
}
