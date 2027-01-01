# Render Pipeline

This document covers setup, usage, verification, and CI automation for the deterministic video render pipeline in **Antigravity Documentary Studio**.

## Output Specifications

| Property | Target Value |
| --- | --- |
| File path | `output/documentary-short.mp4` |
| Resolution | `1080×1920` (9:16 vertical, SAR `1:1`) |
| Duration | `15.0` seconds |
| Frame rate | Constant `24` FPS (`r_frame_rate=24/1`, `avg_frame_rate=24/1`) |
| Total frames | `360` (`frame_0000.png` through `frame_0359.png`) |
| Video codec | H.264 (`libx264`) |
| Pixel format | `yuv420p` |
| Streaming optimization | MP4 fast-start (`-movflags +faststart`, `moov` atom before `mdat`) |

## Verified Studio Render API

Before relying on browser automation, the existing API in `src/js/main.js` and `src/js/core/atmosphere.js` was verified:

- **`index.html?render=1`**: Enables `body.render-mode`, hides studio UI chrome (`.studio-header`, `.transport-dock`, `.cinema-exit-btn`, `.studio-sheet`, `.sheet-scrim`, `.toast`), stops live `requestAnimationFrame` loops, removes stage viewport padding/border/shadow, and pauses the timeline at frame `0`.
- **`window.AntigravityStudio.ready`**: Promise wrapping `document.fonts.ready`.
- **`window.AntigravityStudio.seekFrame(frameIndex, fps)`**: Pauses and seeks the GSAP timeline to `frameIndex / fps`, updates the live 24 FPS timecode and typewriter text via `onUpdate`, and deterministically redraws the canvas dust motes (`atmosphere.renderAtTime`).
- **`window.AntigravityStudio.getFrameCount(24)`**: Returns `360` for the 15.0-second default sequence (`documentary-intro`).
- **`window.AntigravityStudio.isRenderMode()` / `setRenderMode(bool)` / `getScale()` / `getTimeline()`**: Exposes stage state and geometry for QA checks.

No existing studio runtime files are replaced or modified by this pipeline.

## File Structure

```text
project-root/
├── render.py                         # Headless Chromium capture + FFmpeg H.264 encode
├── verify_video.py                   # ffprobe + MP4 box verification gate
├── browser_qa.py                     # Automated render-mode QA & determinism check
├── output/
│   └── documentary-short.mp4         # Final verified 1080×1920 MP4
├── temp/
│   └── frames/                       # Numbered PNG sequence (frame_0000.png .. frame_0359.png)
├── logs/
│   └── render.log                    # Timestamped render & FFmpeg log
├── .github/
│   └── workflows/
│       └── render-video.yml          # GitHub Actions QA, render, verify & artifact upload
└── docs/
    └── RENDER_PIPELINE.md            # This document
```

## Prerequisites

- **Python** 3.10+ (3.12 recommended)
- **Playwright for Python** + Chromium browser binary
- **FFmpeg** and **ffprobe** (with `libx264` enabled)
- **Node.js** 22+ (for existing `tests/studio.smoke.test.mjs`)

### Install on Ubuntu / Debian

```bash
sudo apt-get update && sudo apt-get install -y ffmpeg
python3 -m pip install playwright
python3 -m playwright install chromium
python3 -m playwright install-deps chromium
```

### Install on macOS

```bash
brew install ffmpeg
python3 -m pip install playwright
python3 -m playwright install chromium
```

### Install on Windows (PowerShell)

```powershell
winget install Gyan.FFmpeg
py -m pip install playwright
py -m playwright install chromium
```

## Usage

Run the full pipeline from the project root:

```bash
# 1. Existing studio smoke tests
node tests/studio.smoke.test.mjs

# 2. Browser QA (page load, API readiness, stage geometry, frame capture, determinism)
python3 browser_qa.py

# 3. Render 360 PNG frames and assemble output/documentary-short.mp4
python3 render.py

# 4. Verify container, resolution, duration, CFR 24 FPS, 360 frames, codec, pixel format, fast-start
python3 verify_video.py output/documentary-short.mp4
```

### Useful Options

#### `browser_qa.py`
- `--save-samples DIR`: Persist the 6 captured act sample PNGs for manual visual inspection.
- `--font-timeout-ms MS`: Timeout for `document.fonts.ready` (default: `5000`). Useful in offline environments.

#### `render.py`
- `--output PATH`: Output MP4 path (default: `output/documentary-short.mp4`).
- `--frames-dir PATH`: PNG frame directory (default: `temp/frames`).
- `--log-file PATH`: Render log path (default: `logs/render.log`).
- `--crf N`: `libx264` constant rate factor (default: `18`).
- `--preset NAME`: `libx264` preset (default: `medium`).
- `--clean-frames`: Remove `frame_*.png` files from `temp/frames/` after a successful encode.
- `--font-timeout-ms MS`: Timeout for `document.fonts.ready` (default: `5000`).

#### `verify_video.py`
- `[video]`: MP4 file path (default: `output/documentary-short.mp4`).
- `--json`: Emit machine-readable JSON verification output.
- `--duration-tolerance SEC`: Duration tolerance around `15.0`s (default: `0.01`).

The script exits with code `0` **only** when every check passes (file existence/size, MP4 container, `1080×1920`, `15.0`s duration, constant `24/1` FPS for both `r_frame_rate` and `avg_frame_rate`, `360` decoded frames via `ffprobe -count_frames`, `h264` codec, `yuv420p` pixel format, and `moov` before `mdat`).

## How It Works

1. **In-process HTTP server**: Both `browser_qa.py` and `render.py` spin up a local `ThreadingHTTPServer` bound to `127.0.0.1:0` with explicit ES module MIME types (`.js`/`.mjs` → `application/javascript`, `.webmanifest` → `application/manifest+json`). No leftover background server is required.
2. **Offline-safe font readiness**: `index.html` links Google Fonts with system serif/sans/mono fallbacks. If external fonts cannot load (e.g., offline or sandboxed CI), `document.fonts.ready` is bounded by `--font-timeout-ms` and a warning is logged instead of hanging.
3. **Deterministic frame stepping**: For each `i` in `0..359`, Chromium calls `window.AntigravityStudio.seekFrame(i, 24)` and waits two `requestAnimationFrame` cycles so CSS transforms, SVG strokes, and `<canvas>` draws flush before taking a `1080×1920` PNG screenshot.
4. **Atomic FFmpeg assembly**: FFmpeg encodes `temp/frames/frame_%04d.png` into a temporary file using `-framerate 24 -frames:v 360 -vf "scale=1080:1920:flags=lanczos,setsar=1" -r 24 -fps_mode cfr -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -movflags +faststart`, and atomically moves it to `output/documentary-short.mp4` only after exit code `0`.

## GitHub Actions CI Workflow

`.github/workflows/render-video.yml` runs on `workflow_dispatch`, pushes to `main`, and pull requests targeting `main` that modify studio or pipeline files. It:

1. Installs Python 3.12, Node.js 22, FFmpeg, Playwright, and Chromium.
2. Runs `node tests/studio.smoke.test.mjs`.
3. Runs `python3 browser_qa.py`.
4. Runs `python3 render.py`.
5. Runs `python3 verify_video.py output/documentary-short.mp4`.
6. Uploads `output/documentary-short.mp4` as the `documentary-short-mp4` artifact (fails if missing) and `logs/render.log` as `render-log` on `always()`.

## Troubleshooting

- **`Missing Python package 'playwright'`**: Run `python3 -m pip install playwright && python3 -m playwright install chromium`.
- **`Failed to launch headless Chromium`**: On Linux/CI, install system libraries via `python3 -m playwright install-deps chromium`.
- **`Missing required dependency 'ffmpeg'` / `'ffprobe'`**: Install FFmpeg via your OS package manager and confirm both binaries are on `PATH`.
- **Stage dimension mismatch**: Ensure the page loads with `?render=1` and no CSS override interferes with `body.render-mode`.
- **Slow or blocked Google Fonts**: Pass `--font-timeout-ms 2000` (or rely on the default `5000`ms timeout); fallback editorial fonts defined in `src/css/tokens.css` are used automatically.
- **Inspecting render failures**: Check `logs/render.log` for full browser errors, warnings, FFmpeg command lines, and FFmpeg stderr.

## Licensing Note

- **Playwright** (`microsoft/playwright`): Apache-2.0
- **FFmpeg** (`FFmpeg/FFmpeg`): LGPL-2.1+ *(standard builds containing `libx264` are GPL-2+; keep that in mind if redistributing FFmpeg binaries)*
