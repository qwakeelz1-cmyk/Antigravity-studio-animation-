---
name: cinematic-art-direction
description: >-
  Defines cohesive visual identity, color grading, typography pairings, texture,
  lighting depth, and negative space for dark documentary animations. Activate
  when creating new visual themes, color palettes, title lockups, background
  layers, or SVG compositions inside the 1080x1920 stage.
---

# Cinematic Art Direction

## Purpose

Maintain a gallery-grade, archival documentary aesthetic across every frame of the studio—avoiding generic templates, neon gimmicks, and cluttered visuals.

## When to Activate

- Designing a new episode theme, accent palette, or typography pairing.
- Creating SVG illustrations, terrain silhouettes, maps, archival frames, or background light treatments.
- Updating CSS tokens in `src/css/tokens.css` or visual layers in `src/css/stage.css`.
- Resolving visual inconsistency across multiple sequences in a series.

## Step-by-Step Instructions

1. **Choose the Visual Mood & Reference Era:** Define three adjectives (e.g., *polar, archival, tactile* or *maritime, weathered, precise*) before picking colors or fonts.
2. **Build a Restrained Dark Palette:**
   - 1 deep base neutral (`#07080a` – `#0c0e12`) for cinema shadow depth.
   - 1 elevated midtone (`#11151d` – `#181c24`) for subtle atmospheric falloff and terrain layers.
   - 1 warm or cool paper ink (`#f2ede4` archival ivory) for primary typography.
   - 1 single restrained accent (such as Brass `#cfa15a`, Glacier `#8fb3c4`, Ochre `#d17f47`, Silver `#c8cdd4`, or Sage `#9ab09a`).
3. **Pair Editorial Typography:**
   - Display serif (`Cormorant Garamond`) for emotional documentary titles and quotes.
   - Clean grotesque sans (`Inter`) for subtitles, chapter slates, and studio UI.
   - Tabular mono (`JetBrains Mono`) for coordinates, reel numbers, dates, and timecodes.
   - Always supply strong system fallbacks so offline Android previews look intentional.
4. **Layer Optical Depth:** Build front-to-back separation using:
   - Subtle radial chiaroscuro lighting (not flat solid black).
   - 2–4 atmospheric parallax silhouettes or cartographic vector contours.
   - Fine procedural 35mm SVG grain (`opacity: 0.05–0.09`).
   - Soft edge vignette directing focus to the central third.
5. **Enforce Restraint:** Keep at least 35–45% of the `1080 × 1920` canvas as calm negative space. Use thin hairline rules (`1px–2px`) rather than heavy boxes or glowing outlines.
6. **Document as Tokens:** Express every color, font, and opacity as CSS custom properties in `src/css/tokens.css` and register new accent palettes in `ACCENT_PALETTES` inside `src/js/config/defaults.js`.

## Quality Standards

- Strong figure-ground contrast on dimmed Android screens (minimum `4.5:1` for body/metadata text, `3:1+` for large display titles).
- No cliché tropes: **no** purple-on-dark neon, **no** glowing colored borders, **no** gradient-filled headlines, **no** pulsing pill badges, **no** busy grid-line overlays.
- Every visual layer earns its place and reinforces the documentary subject.
- Consistent optical tracking (wider uppercase tracking for small mono/kickers, tight optical balance for large serif headlines).

## Recommended Free Tools

- **Penpot** ([penpot/penpot](https://github.com/penpot/penpot)) — MPL-2.0 License. Open-source browser/self-hosted design tool for color systems & frame layouts (external, not installed).
- **Inkscape** ([gitlab.com/inkscape/inkscape](https://gitlab.com/inkscape/inkscape)) — GPL-2.0-or-later License. Desktop vector graphics editor for maps, silhouettes, and emblems (external, not installed).
- **SVG-Edit** ([SVG-Edit/svgedit](https://github.com/SVG-Edit/svgedit)) — MIT License. Lightweight browser SVG editor usable on tablets/mobile (external, not installed).
- **SVGO** ([svg/svgo](https://github.com/svg/svgo)) — MIT License. Optimizes exported SVG files (not installed).
- **Blender** ([blender/blender](https://github.com/blender/blender)) — GPL-3.0 License. Optional 3D pre-renders or depth plates on desktop (external, not installed).

## Example Prompts

- *"Use `cinematic-art-direction` to propose a dark desert-archaeology palette and SVG motif to add to `ACCENT_PALETTES`."*
- *"Critique the visual hierarchy and lighting balance of our Act III title lockup."*
- *"Design minimal cartographic vector layer specs for an episode set in the Horn of Africa."*

## Known Limitations

- Subjective visual taste still benefits from real human inspection on your target Android OLED/LCD screen at normal brightness.
- External design tools (Inkscape, Penpot, Blender) are desktop/web oriented; on an Android phone, CSS/SVG editing in code or Penpot web works best.
- Google Fonts require internet access; offline previews gracefully fall back to system fonts, which may alter line wrapping slightly.
