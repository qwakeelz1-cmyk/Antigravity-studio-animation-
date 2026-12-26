---
name: animation-director
description: >-
  Directs motion choreography, pacing, act rhythm, easing mood, and visual focus
  for 9:16 documentary animation sequences. Activate when planning animation
  timing, redesigning sequence flow, reviewing pacing, or translating a
  storyboard into kinetic direction before writing GSAP or CSS code.
---

# Animation Director

## Purpose

Translate documentary intent and storyboards into restrained, intentional motion choreography on the studio's `1080 × 1920` (9:16) vertical stage. Ensure every movement serves comprehension, mood, and viewer retention—never random decoration.

## When to Activate

- Starting a new title sequence, chapter bumper, lower-third, map callout, or end-credit card.
- Fixing animations that feel rushed, chaotic, robotic, or too slow on a mobile screen.
- Deciding how acts connect (wipe, shutter, dissolve, depth push, or hard cut).
- Reviewing whether viewers have enough hold time to read text comfortably.

## Step-by-Step Instructions

1. **Define the Emotional Register:** Pick one dominant pacing mode for the sequence (for example: *measured archival*, *investigative tension*, or *quiet epilogue*). Document it in one sentence.
2. **Assign Motion Hierarchy:** Group elements into three tiers so the eye always knows where to look:
   - *Hero:* Primary title, statistic, or focal graphic (highest contrast, cleanest entrance).
   - *Supporting:* Rules, frames, subtitles, metadata labels (enters slightly after or softer than Hero).
   - *Ambient:* Light shafts, terrain parallax, dust motes (slow, continuous, low-opacity).
3. **Budget Act Timings:** Allocate explicit `start`, `build`, `hold`, and `exit` windows in seconds (for example, matching `ACT_MARKERS` in `src/js/config/defaults.js`). Reserve at least `0.35s` of calm transition breathing room around heavy scene switches.
4. **Apply Readability Holds:** Guarantee text stays stationary and fully legible for:
   - Short labels / titles (1–4 words): minimum `1.6s` hold.
   - Full sentences / quotes (5–12 words): minimum `2.4s–3.2s` hold (roughly `0.28s` per word plus `0.6s`).
5. **Specify Easing Signatures:** Assign consistent easing families:
   - Dramatic documentary entrances: `power3.out` or `power4.out` (confident deceleration).
   - Structural rules & shutters: `expo.inOut` or `power3.inOut` (mechanical precision).
   - Ambient camera drift: `sine.inOut` or `none` (continuous Ken Burns glide).
6. **Plan Vertical Eye Path:** Keep primary beats inside the 9:16 safe title zone (`top: 220px`, `bottom: 340px`, `left: 86px`, `right: 132px`) so Shorts/Reels/TikTok UI never hides key copy.
7. **Hand Off a Timing Sheet:** Output a concise Markdown table (`Time`, `Act`, `Element`, `Motion`, `Ease`, `Hold`) ready for `gsap-animation` or `hyperframes-production`.

## Quality Standards

- Maximum **one** hero focal movement at any timestamp.
- No bouncy or cartoonish springs in prestige documentary sequences unless explicitly requested.
- Transitions between acts feel motivated (shutter closes to reveal title, beam wipe introduces prologue, depth shift opens space for credits).
- Sequence lands cleanly on its intended exact duration (e.g., `15.00s`) with intentional final fade or loop seam.
- Pacing remains comfortable when scrubbed on a small Android phone screen.

## Recommended Free Tools

- **GSAP 3.13+** ([greensock/gsap](https://github.com/greensock/gsap)) — Standard "No Charge" GreenSock License *(free incl. bonus plugins since 3.13; not OSI open source)*. **Integrated** locally at `src/vendor/gsap.min.js`.
- **Mermaid** ([mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)) — MIT License. Useful for act flow diagrams inside Markdown (renders natively on GitHub mobile).
- **Excalidraw** ([excalidraw/excalidraw](https://github.com/excalidraw/excalidraw)) — MIT License. External browser canvas for quick timing sketches (not installed).

## Example Prompts

- *"Use `animation-director` to design the pacing and easing sheet for a 20-second investigative cold open about deep-sea cables."*
- *"Review our 15-second intro timeline and tell me where viewers need more reading hold time on mobile."*
- *"Direct the motion hierarchy for a minimalist archival quote card with zero visual clutter."*

## Known Limitations

- Cannot watch live video playback with human emotion; timing decisions must be verified by previewing in the studio stage (and scrubbing key frames).
- Does not generate audio beats or music cues—pair with `audio-design` when cutting to narration or soundtrack hits.
- Does not implement code directly; hand the approved direction sheet to `gsap-animation`.
