/**
 * Reusable Scene Transitions for Antigravity Documentary Studio.
 * Designed for crisp documentary pacing and reliable timeline scrubbing.
 */

function requireGsap(gsapRef) {
  const engine = gsapRef || (typeof window !== 'undefined' ? window.gsap : null);
  if (!engine) {
    throw new Error('GSAP is required. Ensure src/vendor/gsap.min.js is loaded.');
  }
  return engine;
}

/**
 * Symmetrical cinema shutter close + reopen transition.
 * `onMidpoint` can optionally swap visibility, or you can schedule tweens at duration * 0.5.
 */
export function shutterTransition(topBlade, bottomBlade, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    closeDuration = 0.42,
    holdDuration = 0.14,
    openDuration = 0.56,
    closeEase = 'power3.in',
    openEase = 'expo.out',
  } = options;

  const tl = gsap.timeline();
  tl.set([topBlade, bottomBlade], { scaleY: 0 })
    .to([topBlade, bottomBlade], {
      scaleY: 1,
      duration: closeDuration,
      ease: closeEase,
    })
    .to([topBlade, bottomBlade], {
      scaleY: 0,
      duration: openDuration,
      ease: openEase,
      delay: holdDuration,
    });

  return tl;
}

/**
 * Sweeps a subtle vertical accent light beam across the 1080px stage width.
 */
export function beamWipe(beamEl, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const { duration = 1.0, stageWidth = 1080, ease = 'power2.inOut' } = options;

  const tl = gsap.timeline();
  tl.fromTo(
    beamEl,
    { x: -16, opacity: 0 },
    { x: stageWidth + 16, opacity: 0.9, duration, ease }
  ).to(beamEl, { opacity: 0, duration: 0.18 }, `>-0.18`);

  return tl;
}

/**
 * Clean opacity fade for scene containers or black cinema curtains.
 */
export function sceneFade(target, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const { from = 0, to = 1, duration = 0.8, ease = 'power2.inOut', immediateRender = true } = options;
  return gsap.fromTo(
    target,
    { opacity: from },
    { opacity: to, duration, ease, immediateRender }
  );
}

/**
 * Softly pushes a title lockup into background depth to make room for credits.
 */
export function depthShift(target, options = {}, gsapRef) {
  const gsap = requireGsap(gsapRef);
  const {
    y = -110,
    scale = 0.84,
    opacity = 0.82,
    duration = 1.0,
    ease = 'power3.inOut',
  } = options;

  return gsap.to(target, { y, scale, opacity, duration, ease });
}
