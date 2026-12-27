# Antigravity Documentary Studio

A mobile-friendly **2D documentary animation studio** built with pure **HTML, CSS, JavaScript (ES Modules)**, and **GSAP 3.13.0** — engineered for a **9:16 vertical stage (`1080 × 1920`)** with zero build steps, zero paid APIs, and full preview support on Android phones.

## Features

- **Exact `1080 × 1920` Vertical Stage (9:16):** All typography, shapes, vector terrain, hairlines, and transitions are authored in native 1080×1920 pixel coordinates and uniformly scaled to fit any Android portrait screen, tablet, or desktop display.
- **Cinematic Dark Theme:** Obsidian depth backdrop, warm archival ivory typography (`Cormorant Garamond`, `Inter`, `JetBrains Mono` with offline system fallbacks), tungsten light shafts, procedural 35mm film grain, layered mountain silhouette parallax, and drifting organic dust motes.
- **Bundled Open-Source GSAP (`3.13.0`):** Vendored locally at `src/vendor/gsap.min.js` so animations run smoothly even offline or on spotty mobile data.
- **15-Second Documentary Title Sequence (Demo):**
  - **Act I (`0.0s – 3.6s`)** — Cold open fade from black, cinema letterbox bars, corner registration marks, live 24fps timecode, and typewriter location coordinates.
  - **Act II (`3.6s – 7.6s`)** — Beam wipe transition, focus crosshair, masked prologue quote, and subtle cartographic contour arcs drawing across the frame.
  - **Act III (`7.6s – 11.6s`)** — Symmetrical shutter transition, geometric aperture emblem, monumental serif title reveal with optical tracking settle, and brass hairline divider.
  - **Act IV (`11.6s – 15.0s`)** — Title shifts cleanly into background depth, chapter slate and studio credit reveal, and cinema fade-to-black right at `15.00s`.
- **Reusable GSAP Primitives & Transitions:** Clean, scrubbable JavaScript functions for building future scenes and documentary episodes.
- **Android-First Controls:** Touch-sized playback buttons, thumb-friendly timeline scrubber with Act markers, playback speed (`0.5×`, `1×`, `1.5×`, `2×`), loop toggle, **9:16 Safe-Zone Guide** (Shorts/Reels/TikTok framing), **Fullscreen Cinema Preview**, and a slide-up **Sequence Inspector** to edit text, color palette, pace, and atmosphere layers live (with `localStorage` persistence and JSON export).
- **Offline-Ready PWA:** Includes `manifest.webmanifest` (with subpath scoping) and a versioned Service Worker (`sw.js`) so Android Chrome can install the studio via **Add to Home screen** and load the core app shell offline.
- **Deterministic Capture Foundation (`v1.1.0`):** Supports `?render=1` chrome-free stage mode, `AntigravityStudio.seekFrame(frameIndex, fps)`, `getFrameCount(fps)`, and analytical dust-mote positioning for repeatable future MP4 export (see [`docs/EXPORT_PIPELINE.md`](./docs/EXPORT_PIPELINE.md)).

---

## Project Structure

```text
Antigravity-studio-animation-/
├── index.html                        # Studio shell & 1080×1920 stage markup
├── manifest.webmanifest              # PWA manifest for Android Home Screen install
├── sw.js                             # Offline app-shell Service Worker
├── .nojekyll                         # Clean GitHub Pages static serving
├── docs/
│   └── EXPORT_PIPELINE.md            # Free 1080×1920 MP4 export evaluation & recipe
├── assets/
│   └── icon.svg                      # Studio app icon
├── src/
│   ├── vendor/
│   │   └── gsap.min.js               # Local open-source GSAP 3.13.0 runtime
│   ├── css/
│   │   ├── tokens.css                # Design tokens (palette, fonts, spacing)
│   │   ├── base.css                  # Reset, 100dvh mobile viewport & accessibility
│   │   ├── studio.css                # Mobile-first header, transport dock & inspector sheet
│   │   └── stage.css                 # Native 1080×1920 stage layers, type & safe-zones
│   └── js/
│       ├── main.js                   # App bootstrapper, render mode & window.AntigravityStudio API
│       ├── config/
│       │   └── defaults.js           # Stage dimensions, palettes, acts & default copy
│       ├── core/
│       │   ├── stageScaler.js        # ResizeObserver-based 9:16 uniform scaler
│       │   ├── atmosphere.js         # Deterministic canvas dust-mote generator
│       │   └── studioState.js        # Reactive state store + localStorage persistence
│       ├── animations/
│       │   ├── primitives.js         # Reusable GSAP building blocks
│       │   └── transitions.js        # Reusable scene transitions
│       ├── sequences/
│       │   ├── registry.js           # Registry for adding new documentary scenes
│       │   └── documentaryIntro.js   # Default 15-second title sequence
│       └── ui/
│           ├── controls.js           # Transport, scrubber, safe-zone & cinema preview
│           └── inspector.js          # Touch-friendly customize drawer & JSON export
└── tests/
    └── studio.smoke.test.mjs         # Automated Node verification tests
```

---

## How to Preview on Android

### Option 1: GitHub Pages (Easiest — No Apps Needed)
1. Open this repository on GitHub in your Android browser.
2. Tap **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then tap **Save**.
5. Wait ~60 seconds, then open the **exact case-sensitive URL** (lowercase `a` or omitting the trailing `-` will return a GitHub Pages 404):
   `https://qwakeelz1-cmyk.github.io/Antigravity-studio-animation-/`
6. In Chrome on Android, tap **`⋮` → Add to Home screen** to launch it fullscreen like a native studio app (works offline after the first load).

### Option 2: Run Locally with Termux (Offline Android Workflow)
Because ES modules (`type="module"`) need an HTTP server rather than `file://`:
```bash
pkg install git python
git clone https://github.com/qwakeelz1-cmyk/Antigravity-studio-animation-.git
cd Antigravity-studio-animation-
python -m http.server 8000
```
Then open `http://localhost:8000` in Chrome on your phone.

### Option 3: Acode / Spck Code Editor (Mobile Editing)
Clone or pull this repository inside **Acode** or **Spck Editor** on Android and tap the built-in Live Preview / Play button to test changes directly on your phone.

---

## Reusable JavaScript Animation API

Every animation primitive in `src/js/animations/primitives.js` and transition in `src/js/animations/transitions.js` returns a standard GSAP tween or timeline:

- `maskedTextReveal(targets, { duration, delay, yPercent, stagger, ease })`
- `maskedTextExit(targets, { duration, delay, yPercent, stagger, ease })`
- `drawRule(target, { duration, axis, origin, to, ease })`
- `fadeSlide(targets, { duration, x, y, stagger, ease })`
- `revealBrackets(targets, { duration, spread, ease })`
- `slowParallaxDrift(target, { duration, fromY, toY, fromScale, toScale })`
- `typewriterText(target, fullText, { duration, delay })`
- `trackingSettle(target, { from, to, duration, ease })`
- `drawSvgCircle(circleEl, { duration, toOpacity, ease })`
- `crosshairFocus(target, { duration, ease })`
- `shutterTransition(topBlade, bottomBlade, { closeDuration, holdDuration, openDuration })`
- `beamWipe(beamEl, { duration, stageWidth })`
- `sceneFade(target, { from, to, duration })`
- `depthShift(target, { y, scale, opacity, duration })`

You can also adjust the live studio from any script via `window.AntigravityStudio`:

```js
AntigravityStudio.updateConfig({
  titleLine1: 'DEEP',
  titleLine2: 'HORIZON',
  subtitle: 'THE FINAL CROSSING',
  accentId: 'glacier',
  pace: 1.1,
});
AntigravityStudio.seek(8.5); // Jump straight to Hero Title Lockup
```

## Testing

Run the automated smoke test suite with Node.js (v20+):

```bash
node tests/studio.smoke.test.mjs
```

## Adding New Sequences

1. Create a new builder in `src/js/sequences/yourSequence.js` using helpers from `primitives.js` and `transitions.js`.
2. Register it in `src/js/sequences/registry.js`.
3. Select it via `sequenceId` in `DEFAULT_SEQUENCE_CONFIG` or `AntigravityStudio.updateConfig({ sequenceId: 'your-sequence' })`.

## Agent Skills System

This repository includes **12 specialized Antigravity workspace skills** under [`.agents/skills/`](./.agents/skills/README.md) covering the full documentary pipeline:

`animation-director`, `gsap-animation`, `hyperframes-production`, `documentary-storytelling`, `storyboard-director`, `design-critique`, `cinematic-art-direction`, `youtube-research`, `fact-checking`, `video-rendering`, `audio-design`, and `quality-control`.

Antigravity automatically discovers skills in `.agents/skills/<name>/SKILL.md`, or you can activate them explicitly by name in your prompts. See [`.agents/skills/README.md`](./.agents/skills/README.md) for the verified open-source tool-license registry and activation examples.

## License

- Studio source code & skills: Open for your documentary production and future expansion.
- GSAP (`3.13.0`): Bundled under the Standard "No Charge" GreenSock License (free for personal and commercial use, including bonus plugins since 3.13; no paid subscription or API key required, though not an OSI-approved open-source license).
