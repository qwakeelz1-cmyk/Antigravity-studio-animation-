---
name: gsap-animation
description: >-
  Builds deterministic, scrubbable GSAP 3.13+ animations, reusable primitives,
  transitions, and timeline sequences for the 1080x1920 vertical stage.
  Activate when creating, modifying, debugging, or optimizing JavaScript
  animation code inside src/js/animations/ or src/js/sequences/.
---

# GSAP Animation

## Purpose

Implement smooth, GPU-friendly, **fully scrubbable** GSAP timelines and reusable helper functions that power Antigravity Studio's `1080 × 1920` documentary stage and stay reliable on Android mobile browsers.

## When to Activate

- Adding or editing functions in `src/js/animations/primitives.js` or `src/js/animations/transitions.js`.
- Building a new sequence in `src/js/sequences/` and registering it in `src/js/sequences/registry.js`.
- Fixing jitter, stale inline transforms after rebuilds, broken scrubbing, or mismatched total duration.
- Optimizing animation performance for lower-powered Android GPUs.

## Step-by-Step Instructions

1. **Inspect Existing Helpers First:** Check `src/js/animations/primitives.js`, `src/js/animations/transitions.js`, and `src/js/config/defaults.js` before writing new tweens. Reuse existing helpers rather than duplicating logic.
2. **Use the Local Vendored Engine:** Reference `window.gsap` (loaded from `src/vendor/gsap.min.js`) or pass `gsapRef` explicitly so functions stay testable in Node. Do not add external CDN scripts.
3. **Design Pure, Configurable Primitives:**
   - Accept `(targets, options = {}, gsapRef)`.
   - Destructure sensible defaults (`duration`, `delay`, `ease`, `stagger`).
   - Return a GSAP tween or child timeline so callers can position, scale, and scrub it.
4. **Reset State Deterministically Before Building:** Every sequence builder must explicitly call `gsap.set(...)` on all animated properties before constructing the timeline. Never rely on leftover CSS/JS state after a live Inspector edit or sequence rebuild.
5. **Keep Properties Compositor-Friendly:**
   - Prefer `transform` (`x`, `y`, `xPercent`, `yPercent`, `scale`, `scaleX`, `scaleY`, `rotation`) and `opacity`.
   - Use `letterSpacing` sparingly (only on hero headline settle tweens).
   - Avoid animating `width`, `height`, `top`, `left`, `box-shadow`, or heavy CSS `filter: blur()` on mobile.
6. **Anchor Exact Sequence Duration:** End the timeline with `tl.to({}, { duration: 0 }, config.duration)` (e.g., `15.0`) so scrubbing, act labels, and looping stay locked.
7. **Handle SVG Elements Safely:** Remember `SVGElement` does not expose `HTMLElement.hidden`; use `toggleAttribute('hidden', flag)` or opacity/transform for SVG visibility. Use `getAttribute('r')` + `strokeDashoffset` for clean geometric draws.
8. **Register & Verify:**
   - Add new sequences to `src/js/sequences/registry.js`.
   - Run `node tests/studio.smoke.test.mjs` to validate syntax and exports.
   - Scrub forward **and** backward across act boundaries in a mobile viewport (`390×844`) to verify no stuck elements.

## Quality Standards

- Zero errors when calling `tl.time(t)` out of order (scrubbing backward from `13s` to `2s` must render identically to playing straight to `2s`).
- No `setTimeout` or `setInterval` inside timeline choreography—keep all timing inside GSAP timelines.
- No orphaned tweens on rebuild (`activeTimeline.kill()` is called before rebuilding in `src/js/main.js`).
- Clean JSDoc comment on every exported primitive and transition explaining its options object.
- Smooth playback on mid-range Android Chrome without dropped-frame stutter.

## Recommended Free Tools

- **GSAP 3.13+** ([greensock/gsap](https://github.com/greensock/gsap)) — Standard "No Charge" GreenSock License *(free incl. bonus plugins; not OSI open source)*. **Integrated** at `src/vendor/gsap.min.js`.
- **GSAP Official Skills** ([greensock/gsap-skills](https://github.com/greensock/gsap-skills)) — MIT License. External reference patterns (not installed).
- **lottie-web** ([airbnb/lottie-web](https://github.com/airbnb/lottie-web)) — MIT License. Optional future vector-animation import (not installed).
- **SVGO** ([svg/svgo](https://github.com/svg/svgo)) — MIT License. Optional SVG path optimizer before animating vector art (not installed).

## Example Prompts

- *"Use `gsap-animation` to add a reusable `counterRoll(target, from, to, options)` primitive for animated documentary statistics."*
- *"Build a 10-second archival lower-third sequence in `src/js/sequences/lowerThird.js` and register it."*
- *"Debug why scrubbing backward from Act IV to Act I leaves the hero divider visible."*

## Known Limitations

- GSAP is free under GreenSock's Standard "No Charge" License, **not** an OSI-approved open-source license—keep the license notice intact and review terms if redistributing in a competing visual animation builder.
- Complex SVG filters or simultaneous full-screen blurs can drop frames on budget Android GPUs.
- GSAP alone does not export MP4 files; pair with `video-rendering` or `hyperframes-production` for offline rendering.
