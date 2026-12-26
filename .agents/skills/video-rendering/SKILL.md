---
name: video-rendering
description: >-
  Plans deterministic 1080x1920 MP4/WebM video export pipelines using FFmpeg
  and headless browser capture or optional HyperFrames CLI. Activate when
  designing offline render scripts, configuring H.264/AAC encoding parameters,
  troubleshooting color/framerate issues, or planning export automation.
---

# Video Rendering

## Purpose

Establish reliable, repeatable, zero-subscription recipes for converting Antigravity Studio's `1080 × 1920` browser animations into broadcast-clean MP4 files ready for YouTube Shorts, Reels, TikTok, or archival playback.

> **Integration Status:** **No video renderer is currently installed or wired into this repository.** FFmpeg, Playwright/Puppeteer, Kdenlive, and HyperFrames are optional future tools—do not claim automated MP4 export works in this repo yet.

## When to Activate

- Planning or building a frame-accurate render script to export MP4/WebM from the HTML stage.
- Selecting codec, pixel format, bitrate/CRF, framerate, and audio muxing settings for vertical video.
- Diagnosing frame drops, washed-out colors, audio drift, or giant file sizes in rendered exports.
- Deciding between headless capture + FFmpeg vs. HyperFrames CLI vs. desktop editing in Kdenlive.

## Step-by-Step Instructions

1. **Choose the Right Export Path for the Device:**
   - *Android phone only:* Keep editing/previewing in-browser via GitHub Pages; for quick drafts, screen recording works only as a rough reference (variable framerate).
   - *Desktop / Linux / CI runner:* Use deterministic headless Chromium frame capture (`1080×1920` PNG sequence at fixed FPS) piped into **FFmpeg**, or use the **HyperFrames** CLI once installed.
   - *Manual finishing / assembly:* Bring rendered clips and voiceover stems into **Kdenlive**.
2. **Guarantee Deterministic Frames Before Capture:**
   - Disable or seed-sync live `requestAnimationFrame` dust loops (`src/js/core/atmosphere.js`) so each frame `i` renders at exact timestamp `t = i / fps`.
   - Hide studio UI chrome (`.studio-header`, `.transport-dock`, `.layer-safezone`).
   - Wait for `document.fonts.ready` before capturing frame `0`.
3. **Use Platform-Safe Encoding Defaults (`1080×1920`, H.264 MP4):**
   - Video codec: `libx264` *(note: GPL component in FFmpeg builds)*, or LGPL alternatives like `libvpx-vp9` / `libaom-av1` if strict LGPL-only builds are needed.
   - Pixel format: `yuv420p` (required for broad Android/iOS/YouTube compatibility).
   - Framerate: constant `24`, `30`, or `60` fps (`24` matches `STAGE_CONFIG.fps`).
   - Fast start: `-movflags +faststart` for instant mobile streaming.
   - Audio (when present): AAC-LC (`aac`), `48 kHz`, stereo, `192k` (or lossless `pcm_s16le` during intermediate editing).
4. **Verify Render Output:** Inspect container specs, exact resolution (`1080×1920`), duration (`15.00s`), constant frame rate, and audio sync using `ffprobe` or `MediaInfo`.
5. **Document Storage & Cleanup:** Clean up temporary PNG frame folders immediately after muxing so disk space stays small.

## Quality Standards

- Output dimensions match `1080 × 1920` exactly with square pixels (`SAR 1:1`, `DAR 9:16`).
- Zero dropped or duplicate frames caused by real-time screen capture lag.
- Duration matches timeline spec within `±1` frame.
- Playback verified on both mobile Chrome/Android gallery player and desktop players (`yuv420p` + `faststart`).
- Clear note on GPL vs. LGPL implications if distributing FFmpeg binaries alongside software.

## Recommended Free Tools

- **FFmpeg** ([FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg)) — LGPL-2.1+ *(optional components such as `libx264` are GPL-2+)*. **Not installed**.
- **MediaInfo** ([MediaArea/MediaInfo](https://github.com/MediaArea/MediaInfo)) — BSD-2-Clause License. Verifies container/codec/framerate/color metadata (not installed).
- **Playwright** ([microsoft/playwright](https://github.com/microsoft/playwright)) — Apache-2.0 License. Headless Chromium frame-by-frame capture (not installed).
- **Puppeteer** ([puppeteer/puppeteer](https://github.com/puppeteer/puppeteer)) — Apache-2.0 License. Alternative headless Chrome automation (not installed).
- **HyperFrames CLI** ([heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)) — Apache-2.0 License. HTML-to-MP4 pipeline (not installed).
- **Kdenlive** ([KDE/kdenlive](https://github.com/KDE/kdenlive)) — GPL-3.0 License. Desktop non-linear editor for multi-clip assembly (external, not installed).

## Example Prompts

- *"Use `video-rendering` to design a safe, zero-paid-API headless capture + FFmpeg script plan for our 15-second intro."*
- *"Check what encoding flags we should use so a 1080×1920 H.264 MP4 plays smoothly on all Android phones and YouTube Shorts."*
- *"Outline what needs to change in `atmosphere.js` before deterministic frame-by-frame PNG capture works."*

## Known Limitations

- **No export button or render pipeline is implemented in this repo yet.**
- Headless Chromium + FFmpeg rendering is CPU/RAM intensive and generally unsuitable directly on budget Android phones (use a desktop, Termux only for short clips, or a free CI/cloud runner).
- Do not install large browser/FFmpeg binaries on mobile storage without user approval.
- Web Audio / HTML `<audio>` elements require explicit mixing or FFmpeg muxing during offline PNG capture.
