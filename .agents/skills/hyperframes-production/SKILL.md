---
name: hyperframes-production
description: >-
  Structures HTML/CSS/GSAP scenes for deterministic video authoring compatible
  with the open-source HyperFrames CLI framework. Activate when the user asks
  to prepare scenes for HyperFrames HTML-to-MP4 conversion, map studio timeline
  timing attributes, or evaluate adopting HyperFrames as a future render step.
---

# HyperFrames Production

## Purpose

Guide the authoring of clean, self-contained HTML + CSS + seekable-animation compositions that remain compatible with our current zero-build browser studio **and** can later be adapted to **HyperFrames** (`heygen-com/hyperframes`) for deterministic MP4 rendering.

> **Integration Status:** HyperFrames is **NOT installed or wired into this repository**. It is documented here as a verified optional workflow for future desktop/cloud rendering. Do not claim `npx hyperframes` commands work locally until installed.

## When to Activate

- Planning how to port an Antigravity Studio HTML sequence into a HyperFrames project.
- Checking HTML/timing structure (`data-start`, `data-duration`, `data-track-index`) for deterministic frame-by-frame capture.
- Deciding between pure Antigravity Studio browser preview vs. HyperFrames CLI MP4 output.
- Auditing whether a sequence's assets, fonts, and GSAP timelines are deterministic before rendering.

## Step-by-Step Instructions

1. **Confirm Runtime Environment First:** Verify whether the user actually wants to render on a host with **Node.js 22.19+** and **FFmpeg** installed. Remember Android phones typically preview in-browser or via GitHub Pages rather than running headless Chromium + FFmpeg locally.
2. **Isolate the Composition Stage:** Keep the renderable `1080 × 1920` stage DOM self-contained inside a single root container (mirroring `#animation-stage` in `index.html`) separate from editor UI chrome (`header`, `footer`, Inspector drawer).
3. **Make Timing Declarative & Deterministic:**
   - Express scene durations explicitly in seconds (for example, `15.0s`).
   - When preparing a HyperFrames adapter template, map each act/element to timing attributes (`data-start`, `data-duration`, `data-track-index`) documented in the upstream HyperFrames repo.
   - Ensure every animation is **seekable** (GSAP paused timeline sought to exact timestamps, deterministic PRNG for dust motes/noise rather than `Math.random()`).
4. **Bundle All Assets Locally:** Ensure fonts, SVGs, GSAP (`src/vendor/gsap.min.js`), images, and `<audio>` files resolve cleanly via local relative paths so headless capture never stalls on slow or blocked external CDNs.
5. **Avoid Non-Deterministic Effects:** Avoid live wall-clock timers (`Date.now()`), unseeded randomness, or unbounded `requestAnimationFrame` loops during offline capture (for example, pause or seed-sync `src/js/core/atmosphere.js` when rendering frame-by-frame).
6. **Plan the Verification & Render Step (When Installed):** Once HyperFrames CLI is explicitly approved and installed on a rendering host, follow upstream docs to lint, preview, and render MP4, then verify output using `quality-control` and `video-rendering`.

## Quality Standards

- Stage works independently of editor chrome at exact `1080 × 1920` resolution.
- All animations produce **identical pixels** when sought to the same timestamp twice.
- Zero paid API keys or proprietary cloud dependencies required (use only the Apache-2.0 local framework, **never** require the closed-source hosted Studio app).
- Clear documentation separating what runs natively in this repo today vs. what requires installing HyperFrames CLI.

## Recommended Free Tools

- **HyperFrames (CLI framework)** ([heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)) — Apache-2.0 License *(note: the hosted HyperFrames Studio app is proprietary / NOT open source)*. **Not installed**; requires Node.js 22.19+ and FFmpeg.
- **FFmpeg** ([FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg)) — LGPL-2.1+ *(optional GPL-2+ components)*. **Not installed**.
- **GSAP 3.13+** ([greensock/gsap](https://github.com/greensock/gsap)) — Standard "No Charge" GreenSock License. **Integrated** at `src/vendor/gsap.min.js`.
- **Kokoro-82M** ([hexgrad/kokoro](https://github.com/hexgrad/kokoro)) — Apache-2.0 *(open weights; HyperFrames can invoke Kokoro locally for offline TTS without API keys)*. **Not installed**.

## Example Prompts

- *"Use `hyperframes-production` to check what changes our 15-second intro needs before it can render deterministically via HyperFrames."*
- *"Design a clean adapter checklist mapping `#animation-stage` acts to HyperFrames timing attributes without breaking GitHub Pages preview."*
- *"Identify any non-deterministic canvas/timer code in `src/js/core/atmosphere.js` that could differ between MP4 renders."*

## Known Limitations

- **Not currently integrated** in this repository—no HyperFrames config or CLI scripts exist yet.
- Requires desktop/server compute with Node.js 22.19+, headless Chromium, and FFmpeg; impractical directly on low-RAM Android phones.
- Hosted "HyperFrames Studio" features and HeyGen cloud voices are **not** open source and are excluded from this repo's free workflow.
- Verify upstream CLI flags against the live `heygen-com/hyperframes` README when installing, as pre-1.0 CLI syntax evolves quickly.
