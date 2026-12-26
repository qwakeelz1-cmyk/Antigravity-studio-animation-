---
name: fact-checking
description: >-
  Verifies documentary claims, dates, geographic coordinates, statistics,
  quotes, names, and attributions against primary and authoritative sources.
  Activate before animating any factual text, publishing scripts, or reviewing
  claims drawn from research videos, articles, or drafts.
---

# Fact Checking

## Purpose

Protect the studio's credibility by ensuring every date, coordinate, quote, statistic, and historical claim placed on screen is traceable to reliable evidence—or clearly labeled as uncertain or illustrative.

## When to Activate

- Before locking any script or on-screen text (especially names, years, numbers, locations, and direct quotes).
- Reviewing claims flagged `[VERIFY]` by `documentary-storytelling`.
- Checking claims surfaced during `youtube-research`.
- Auditing archival metadata cards (like `ANTARCTICA · 77°50'S · 1958` in `src/js/config/defaults.js`).

## Step-by-Step Instructions

1. **Extract Atomic Claims:** Break the script or title sequence into individual checkable statements (dates, numbers, coordinates, spellings, cause-effect claims, quotes).
2. **Classify Each Claim:**
   - `CRITICAL` (dates, coordinates, direct quotes, named people, statistics) — requires primary or authoritative secondary verification.
   - `CONTEXT` (broad historical summary) — verify against reputable encyclopedic/academic sources.
   - `CREATIVE` (poetic framing/title) — verify it does not imply a false factual claim.
3. **Trace to Primary / Authoritative Sources:** Prefer peer-reviewed papers, government/scientific agencies, museum archives, official records, or direct primary documents over blogs, wikis, or social posts.
4. **Cross-Check Independently:** Confirm disputed numbers, exact spellings, and dates using at least **two independent** credible sources when feasible.
5. **Verify Direct Quotes Word-for-Word:** Confirm exact wording, speaker, date, and source. Never paraphrase inside quotation marks.
6. **Check Coordinates & Geography:** Confirm latitude/longitude sign (`N/S`, `E/W`), decimal vs. DMS conversion, and modern vs. historical place names.
7. **Assign Verification Status in a Table:**
   - `VERIFIED` — Confirmed with direct URL + retrieval date.
   - `DISPUTED` — Multiple credible sources differ; state the nuance or range.
   - `UNVERIFIED` — Insufficient evidence; **do not animate as fact**—rewrite or cut.
   - `ILLUSTRATIVE` — Fictional/demo placeholder (must be labeled clearly, e.g., demo template copy).

## Quality Standards

- Zero fabricated citations, dead links, or invented page numbers.
- Exact distinction between verified historical facts and demo/fictional placeholder copy (for instance, confirming our demo sequence is clearly marked as a demonstration title unless tied to a specific documented expedition).
- Every `VERIFIED` row includes source title, author/publisher, URL, and date checked.
- Controversial or evolving topics state uncertainty honestly instead of oversimplifying.

## Recommended Free Tools

- **Zotero** ([zotero/zotero](https://github.com/zotero/zotero)) — AGPL-3.0 License. Free open-source citation manager for tracking primary sources (external app, not installed).
- **Primary public archives (web):** Scholarly repositories, national archives, museum catalogs, and scientific agencies accessed via standard browser/search.
- **Markdown Claim Ledger** — Plain-text verification table stored right beside each episode script in Git for mobile review.

## Example Prompts

- *"Use `fact-checking` to verify every date, coordinate, and quote in this 60-second script."*
- *"Check whether this quote is accurately attributed or a common misattribution."*
- *"Build a claim-verification table flagging which lines are ready to animate and which need primary sources."*

## Known Limitations

- Cannot guarantee access to paywalled academic journals or offline physical archives.
- Web search results may be incomplete or outdated—always inspect the underlying authoritative source page when possible.
- AI-assisted checking helps catch errors and gather citations, **not** replace final human editorial judgment on sensitive historical, legal, or medical claims.
