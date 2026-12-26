---
name: documentary-storytelling
description: >-
  Crafts compelling documentary hooks, narrative arcs, concise vertical scripts,
  chapter titles, and archival voiceover copy tailored for 9:16 short-form and
  episodic documentary films. Activate when brainstorming episode concepts,
  writing title sequence copy, structuring scripts, or tightening narration.
---

# Documentary Storytelling

## Purpose

Shape verified facts into crisp, emotionally resonant documentary narratives suited for vertical (`9:16`) viewing—where the opening 3 seconds earn attention and every word earns screen time.

## When to Activate

- Developing a new documentary concept, episode outline, or series premise.
- Writing on-screen title cards, prologue quotes, cold-open coordinates, or chapter slates.
- Tightening long narration scripts for 15s, 30s, 60s, or 3-minute vertical edits.
- Finding the core human, historical, or scientific tension inside research notes.

## Step-by-Step Instructions

1. **Identify the Central Question:** Write one sharp question the episode answers (e.g., *"How did a forgotten radio station survive an Antarctic winter?"*).
2. **Anchor with Time & Place:** Start with a concrete verifiable detail—date, coordinates, place name, or archival excerpt—to ground the viewer immediately (like Act I of our demo sequence).
3. **Draft a 4-Beat Vertical Arc:**
   - *Hook / Cold Open (0–20%):* Intriguing location, fact, or visual contradiction.
   - *Setup / Stakes (20–45%):* Why this matters in human or historical terms.
   - *Turn / Revelation (45–80%):* The turning point, discovery, or key evidence.
   - *Resolve / Echo (80–100%):* Memorable closing thought or bridge to the next chapter.
4. **Write for the Eye AND the Ear:**
   - Keep on-screen headlines to `1–3` punchy words per line.
   - Keep prologue/quote lines under `~44` characters so they never wrap awkwardly on `1080 × 1920`.
   - Use active verbs and concrete nouns; remove throat-clearing clichés (*"In a world where..."*, *"Since the dawn of time..."*).
5. **Flag Every Factual Claim:** Tag dates, coordinates, quotes, and numbers with `[VERIFY]` until reviewed by `fact-checking`.
6. **Output Ready-to-Use Studio Fields:** Provide copy formatted cleanly for `src/js/config/defaults.js` (`locationMeta`, `quoteLine1`, `quoteLine2`, `titleLine1`, `titleLine2`, `subtitle`, `chapterLabel`, `creditLine`) so it drops straight into the live Inspector.

## Quality Standards

- Opening hook earns curiosity inside the first `3.0s` without clickbait exaggeration.
- Zero invented quotes, fabricated coordinates, or misleading composite anecdotes.
- On-screen reading density fits comfortably at `~2.5–3.0` words/second for vertical mobile viewers.
- Tone remains grounded, authoritative, and respectful of the subject matter.

## Recommended Free Tools

- **Markdown + Git** — Plain-text scripts versioned directly in this repository (mobile-friendly in GitHub, Acode, and Spck Editor).
- **Mermaid** ([mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)) — MIT License. Visualize narrative arcs and chapter branching inside Markdown.
- **Zotero** ([zotero/zotero](https://github.com/zotero/zotero)) — AGPL-3.0 License. Free open-source reference manager for organizing primary sources (external app, not installed).

## Example Prompts

- *"Use `documentary-storytelling` to write the 4-act copy for a 15-second vertical intro about the ancient port of Zeila."*
- *"Tighten this 220-word voiceover draft into a crisp 60-second vertical documentary script."*
- *"Give me three non-cliché prologue quotes inspired by these verified expedition notes."*

## Known Limitations

- Does not independently verify historical accuracy—always run `fact-checking` before publishing any script or title card.
- Cannot guarantee viral reach or platform algorithm outcomes.
- Cultural nuance and sensitive topics deserve careful human editorial review.
