---
name: quality-control
description: >-
  Runs end-to-end technical, visual, mobile UX, timing, accessibility, and
  documentation QA before committing or publishing changes to Antigravity
  Studio. Activate before finishing any feature, pushing a release, or signing
  off on a new sequence or exported video.
---

# Quality Control

## Purpose

Act as the final release gate—catching broken modules, console errors, scrubber/UI glitches, timing drift, licensing issues, and unverified claims before anything is committed to GitHub or published.

## When to Activate

- Before committing and pushing new features, sequences, or visual refactors.
- After fixing a bug (regression check).
- Before delivering a finished documentary sequence or exported MP4.
- When verifying that Android mobile preview works cleanly on GitHub Pages.

## Step-by-Step Instructions

1. **Static & Code Checks:**
   - Run the studio smoke test: `node tests/studio.smoke.test.mjs`.
   - Confirm no stray temp files, broken relative paths, or unexpected external CDN dependencies exist.
   - Verify `.nojekyll` and `manifest.webmanifest` remain intact for GitHub Pages and Android PWA install.
2. **Runtime Console & Loading Check:**
   - Serve the repo locally (e.g., `python3 -m http.server`) and open in a mobile viewport (`390×844`).
   - Confirm zero uncaught JS errors or console errors.
3. **Mobile Layout & Interactive Controls Check:**
   - Verify `html`/`body` have zero horizontal overflow (`390×844` and narrow `360×640`).
   - Verify `#animation-stage` scales exact `1080×1920` inside `#stage-shell`.
   - Test **Play/Pause** (confirm single visible icon swaps cleanly between `||` and `▶`).
   - Test **Scrubber** (confirm thumb overlaps track and tick marks accurately; scrub both forward and backward).
   - Test **Safe-Zone Guide**, **Speed**, **Loop**, **Restart**, **Customize Inspector** (edit + Apply + Reset), and **Cinema Preview** (enter + exit).
4. **Key-Frame Sequence Verification:** Pause at representative frames in every act (`ACT I`–`ACT IV`) and verify text wrapping, contrast, alignment, exact total duration, and clean start/end fade states.
5. **Editorial & License Gate (When Content/Deps Changed):**
   - Confirm factual copy passed `fact-checking`.
   - Confirm any newly added dependency has a verified free/open-source URL and license (no paid API keys or secret tokens committed).
   - Confirm audio/media assets (if any) have documented attribution.
6. **Rendered Video Gate (When Exporting MP4 Later):** Confirm exact `1080×1920`, expected duration, constant fps, `yuv420p`, `faststart`, and loudness (`~-14 LUFS`, `<= -1.0 dBTP`) via `MediaInfo` or `ffprobe`.
7. **Issue a Crisp Pass/Fail Report:** List checks run, exact failures (if any), evidence/screenshots, and clear `GO` / `NO-GO` recommendation.

## Quality Standards

- **Zero** `P0` blockers or uncaught runtime errors allowed on `main`.
- **100%** of automated checks in `tests/studio.smoke.test.mjs` pass.
- Backward scrubbing renders cleanly with no stuck inline transforms.
- No secrets, tokens, paid subscriptions, or unverified dependencies committed.
- Never report a check as "verified" unless it was actually executed—label untested items explicitly as `NOT RUN`.

## Recommended Free Tools

- **Node.js built-in test runner & `assert`** — Built into Node.js (MIT-licensed runtime). **Integrated** via `tests/studio.smoke.test.mjs`.
- **Playwright** ([microsoft/playwright](https://github.com/microsoft/playwright)) — Apache-2.0 License. Automated mobile browser regression testing (not installed).
- **Lighthouse** ([GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse)) — Apache-2.0 License. Performance, mobile UX, and accessibility audits (not installed).
- **axe-core** ([dequelabs/axe-core](https://github.com/dequelabs/axe-core)) — MPL-2.0 License. Accessibility engine (not installed).
- **MediaInfo** ([MediaArea/MediaInfo](https://github.com/MediaArea/MediaInfo)) — BSD-2-Clause License. Rendered video spec verification (not installed).

## Example Prompts

- *"Use `quality-control` to run a full pre-push QA check on the studio."*
- *"Verify whether our new Episode 2 sequence passes mobile layout, scrubber, and backward-scrub checks."*
- *"Check that all new skills and docs follow repository license and Antigravity format rules."*

## Known Limitations

- Automated browser tools may not capture every hardware-specific Android rendering quirk (e.g., OEM WebView differences, notches, refresh rates). Always do a quick spot-check on your physical Android phone after enabling GitHub Pages.
- Cannot verify network requests if a sandboxed browser disables network capture—state that limitation transparently.
- MediaInfo/FFmpeg checks only apply once local video rendering is installed.
