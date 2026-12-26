---
name: storyboard-director
description: >-
  Breaks documentary scripts into shot-by-shot 9:16 vertical visual beat sheets,
  composition guides, text placement notes, and transition cues. Activate when
  converting a script into scenes before animation, mapping camera framing, or
  planning visual assets for an episode.
---

# Storyboard Director

## Purpose

Convert a documentary script into an unambiguous, mobile-readable shot list for our `1080 × 1920` canvas so every scene has clear framing, duration, visual layers, and transitions before coding begins.

## When to Activate

- Planning shots right after `documentary-storytelling` approves a script.
- Re-framing a landscape documentary idea into a native 9:16 vertical composition.
- Mapping which visual elements are pure CSS/SVG vs. archival media vs. canvas atmosphere.
- Handing a concrete blueprint to `animation-director`, `cinematic-art-direction`, and `gsap-animation`.

## Step-by-Step Instructions

1. **Confirm Runtime & Format:** Record total duration (e.g., `15.0s` or `60.0s`), aspect ratio (`9:16 · 1080×1920`), and frame rate (`24fps` default in `STAGE_CONFIG`).
2. **Divide into Scenes / Beats:** Assign each shot a sequential ID (`S01`, `S02`, ...) with exact `Start`, `End`, and `Duration` values that sum exactly to total runtime.
3. **Compose for the Vertical Frame:** Respect safe margins (`top: 220px`, `bottom: 340px`, `left: 86px`, `right: 132px`) so Shorts/Reels/TikTok buttons and captions never obscure subjects or text.
4. **Describe Three Visual Planes per Shot:**
   - *Foreground:* Text, dividers, emblems, registration marks.
   - *Midground:* Silhouettes, maps, archival cards, diagrams.
   - *Background:* Radial light, grain, atmosphere motes.
5. **Define In / Out Transitions:** Name the exact transition connecting consecutive shots (e.g., `sceneFade`, `beamWipe`, `shutterTransition`, `depthShift`, or cut).
6. **Note Audio Cues (Placeholder or Final):** Mark narration anchor words, ambient beds, and SFX hit points (e.g., `SFX: soft mechanical shutter @ 7.2s`) for `audio-design`.
7. **Deliver a Compact Markdown Table:** Keep every column narrow enough to read cleanly on an Android screen, plus a simple ASCII/Mermaid flow when helpful.

## Quality Standards

- Shot timestamps are contiguous with zero unintended gaps or overlapping end times.
- Every shot states a single primary visual idea (no "wall of text + busy map + spinning icon" collisions).
- Every required asset lists whether it is built procedurally (SVG/CSS/Canvas) or requires external licensed media.
- Clear visual progression between shots (no two consecutive static layouts with identical framing).

## Recommended Free Tools

- **Excalidraw** ([excalidraw/excalidraw](https://github.com/excalidraw/excalidraw)) — MIT License. Open-source browser whiteboard for rough vertical thumbnail sketches (external, not installed).
- **Mermaid** ([mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)) — MIT License. Render sequence flow and beat timelines directly inside GitHub Markdown.
- **Penpot** ([penpot/penpot](https://github.com/penpot/penpot)) — MPL-2.0 License. Build precise `1080×1920` keyframe styleboards in a browser (external, not installed).

## Example Prompts

- *"Use `storyboard-director` to turn this 45-second script into a shot-by-shot 9:16 beat sheet with safe-zone notes."*
- *"Plan 5 visual shots for a documentary opening introducing the Red Sea spice trade."*
- *"Review this storyboard and flag shots where text sits too close to the Shorts/Reels right-side buttons."*

## Known Limitations

- Produces structured shot plans and ASCII/Mermaid layouts—does not generate finished photorealistic storyboard frames or video clips on its own.
- External sketch tools (Excalidraw, Penpot) are not bundled inside this repo.
- Complex archival image rights must be verified separately before placing real photos in a shot.
