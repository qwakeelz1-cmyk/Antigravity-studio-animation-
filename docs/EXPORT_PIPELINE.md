# Documentary Video Export Pipeline — Technical Evaluation & Roadmap

> **Current Status:** Automated **MP4 video export is NOT yet implemented** in the browser studio. What **IS** implemented in `v1.1.0` is the **deterministic frame-capture foundation** (`?render=1`, `window.AntigravityStudio.seekFrame(frameIndex, fps)`, `seekExact(seconds)`, `getFrameCount(fps)`, `ready`, and deterministic canvas dust motes in `src/js/core/atmosphere.js`).

## Goal

Produce finished **1080 × 1920** (9:16 vertical), constant-frame-rate **H.264/AAC MP4** videos suitable for YouTube Shorts using **free, open-source tools and zero paid APIs**.

## Option Comparison

| Approach | Real MP4 Output? | Frame-Accurate? | Runs on Android Phone? | Cost | Recommendation |
| --- | --- | --- | --- | --- | --- |
| **Headless Chromium + FFmpeg** (offline script / free CI runner) | **Yes** (`libx264`, `yuv420p`, `+faststart`) | **Yes** (steps `t = i / fps` frame by frame) | No (use desktop Linux/Win/Mac or GitHub Actions runner; Termux only for short tests) | Free | **Primary recommended path** |
| **HyperFrames CLI** (`heygen-com/hyperframes`, Apache-2.0) | **Yes** (wraps Chromium + FFmpeg) | **Yes** | No (Node.js 22.19+ + FFmpeg) | Free (CLI only; hosted Studio is proprietary) | **Optional future wrapper** |
| **Browser `MediaRecorder`** | **No** (produces WebM/VP8/VP9 on Android Chrome, NOT MP4) | **No** (real-time capture drops frames on mobile thermal throttling) | Yes (unreliable timing) | Free | **Draft preview only — do NOT label as MP4 export** |
| **Android Screen Recording** | MP4 (variable framerate) | **No** (captures UI/timing jitter) | Yes | Free | **Quick reference only** |

## Implemented Foundation (`v1.1.0`)

The studio stage already exposes everything an offline Chromium capture script needs:

1. **Isolated Stage Mode:** Load `index.html?render=1` (or call `AntigravityStudio.setRenderMode(true)`).
   - Hides header, transport dock, safe-zone overlay, inspector drawer, and toasts.
   - Stops live `requestAnimationFrame` loops for dust motes and UI sync.
   - Pauses the GSAP timeline at `0.00s`.
2. **Font Synchronization:** `await window.AntigravityStudio.ready` waits for `document.fonts.ready`.
3. **Deterministic Frame Stepping:**
   - `window.AntigravityStudio.getFrameCount(24)` returns `360` for the 15.0s intro.
   - `window.AntigravityStudio.seekFrame(frameIndex, 24)` jumps GSAP timeline, live 24fps timecode, typewriter coordinates, **and** analytical dust-mote positions (`computeMotePosition`) to exact timestamp `t = frameIndex / 24`.
4. **Reproducible Pixels:** Seeking to the same frame index twice produces the exact same visual state (no cumulative drift).

## Reference Encoding Recipe (Once Playwright + FFmpeg Are Available)

1. Launch headless Chromium at a **1080 × 1920** viewport (`deviceScaleFactor: 1`).
2. Open the local static server at `http://127.0.0.1:8000/index.html?render=1`.
3. Wait for `await window.AntigravityStudio.ready`.
4. For `i = 0` to `frameCount - 1`:
   - `await page.evaluate((idx) => window.AntigravityStudio.seekFrame(idx, 24), i)`
   - Wait two animation frames (`requestAnimationFrame`) so DOM transforms and canvas flush.
   - Capture `frames/frame_0000.png` through `frames/frame_0359.png`.
5. Mux frames (plus optional audio mix) with FFmpeg:

```bash
ffmpeg -y -framerate 24 -i frames/frame_%04d.png \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium \
  -movflags +faststart \
  output_1080x1920.mp4
```

When narration/music stems are added later:

```bash
ffmpeg -y -framerate 24 -i frames/frame_%04d.png \
  -i audio/master_mix.wav \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -shortest -movflags +faststart \
  output_1080x1920_with_audio.mp4
```

> **Licensing Note:** Standard FFmpeg builds with `libx264` are GPL-2+. If strict LGPL-only redistribution is ever required, encode with `libvpx-vp9` or `libaom-av1` instead.

## Next Milestones Toward Full Production Studio

1. **Multi-scene project model:** JSON schema holding ordered scenes, durations, transitions, and per-scene configs.
2. **Offline render runner (free GitHub Actions or local script):** Opt-in workflow using Playwright + FFmpeg to render a 1080×1920 MP4 artifact straight from a committed project JSON — letting an Android user trigger renders without needing heavy desktop hardware.
3. **Narration & audio sync:** Local open-weight TTS (e.g., Kokoro-82M) or recorded Android voiceover + Web Audio preview + FFmpeg stem muxing targeting `-14 LUFS` for YouTube Shorts.
4. **Captions / SRT export:** Cue array synced to scene timestamps, burned in via CSS/SVG or exported as `.srt` for YouTube.
5. **Documentary scene templates:** Historical timeline, animated map pin, Ken Burns archival photo card, lower third, data chart, and end-credit roll.
