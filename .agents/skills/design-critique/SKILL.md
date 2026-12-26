---
name: design-critique
description: >-
  Audits visual hierarchy, typography readability, contrast, 9:16 safe zones,
  mobile touch targets, layout alignment, and design restraint across both the
  documentary stage and studio interface. Activate when reviewing screenshots,
  evaluating a new sequence design, or polishing UI before a release.
---

# Design Critique

## Purpose

Deliver honest, specific, prioritized visual feedback—catching subtle alignment flaws, contrast gaps, crowding, and mobile ergonomics problems before they reach viewers.

## When to Activate

- After completing a new sequence, theme palette, or studio UI change.
- Reviewing screenshots rendered at Android phone dimensions (e.g., `360×800` or `390×844`).
- Investigating why a frame looks "cheap," cluttered, cramped, or hard to read.
- Comparing alternative title lockups or layouts before locking an episode.

## Step-by-Step Instructions

1. **Inspect at True Mobile Size:** Review the `9:16` stage and studio chrome at portrait phone width (`360–412px`)—not just a large desktop monitor.
2. **Audit Hierarchy (3-Second Squint Test):** Confirm what the eye sees 1st, 2nd, and 3rd. Flag competing elements with similar size, weight, or brightness.
3. **Check Typography & Readability:** Verify font scale, optical tracking, line wrapping, orphaned words, and contrast against the darkest and brightest parts of the background.
4. **Verify 9:16 Safe Zones:** Toggle `#btn-safezone` mentally or visually to confirm titles, subtitles, and chapter slates avoid Shorts/Reels/TikTok top headers, right-side icons, and bottom caption bars.
5. **Inspect Studio Chrome & Touch Targets:**
   - All buttons and switches are `>= 44×44px` or comfortably spaced for thumbs.
   - No horizontal overflow, clipped drawers, misaligned slider thumbs, or overlapping icons.
   - No accidental text selection highlights or unreadable low-contrast controls.
6. **Categorize Findings by Severity:**
   - `P0 (Blocker)` — Broken layout, unreadable text, clipped/hidden key content.
   - `P1 (Polish)` — Alignment drift, weak contrast, tight breathing room, inconsistent spacing.
   - `P2 (Taste/Future)` — Optional refinements to elevate cinema craft.
7. **Provide Concrete Fixes:** Pair every critique with exact CSS/layout/timing changes (file path + property + target value).

## Quality Standards

- Grounded in observable evidence from actual screenshots, bounding boxes, or CSS rules—never vague praise.
- Prioritizes viewer clarity and mobile usability over flashy effects.
- Explicitly flags cliché tropes if introduced (purple-on-dark neon, glowing colored borders, gradient-text headlines, pulsing pill badges, cluttered grids).
- Ends with a concise top-3 prioritized action list.

## Recommended Free Tools

- **axe-core** ([dequelabs/axe-core](https://github.com/dequelabs/axe-core)) — MPL-2.0 License. Automated accessibility & contrast rules engine (not installed).
- **Lighthouse** ([GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse)) — Apache-2.0 License. Mobile usability, accessibility, and performance audits (not installed).
- **Playwright** ([microsoft/playwright](https://github.com/microsoft/playwright)) — Apache-2.0 License. Headless multi-viewport screenshot verification (not installed).

## Example Prompts

- *"Use `design-critique` to review the Act III hero title lockup and bottom transport dock on a 390×844 phone screenshot."*
- *"Critique our new chapter card layout for mobile readability and 9:16 safe-zone collisions."*
- *"Rank the top 3 visual fixes that would make this sequence feel more cinematic."*

## Known Limitations

- Cannot experience real physical viewing conditions (outdoor sunlight glare on an Android LCD, true color-gamut differences across OLED panels).
- Aesthetic judgment includes subjective trade-offs—always confirm final creative calls with the director/user.
- Automated contrast tools cannot always evaluate text over moving gradients or layered SVG noise reliably; inspect keyframes visually.
