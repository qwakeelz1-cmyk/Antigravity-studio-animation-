---
name: youtube-research
description: >-
  Guides structured, compliant research of public YouTube documentary videos,
  titles, pacing, hooks, chapter structures, and topic demand without paid APIs.
  Activate when analyzing documentary channel patterns, studying title/hook
  conventions, or collecting public video metadata and transcript references.
---

# YouTube Research

## Purpose

Extract actionable editorial insights from public YouTube documentaries and Shorts—hooks, visual pacing, chapter structures, and audience questions—using free, transparent methods without copying protected content.

> **Integration Status:** Neither `yt-dlp` nor `youtube-transcript-api` is **currently installed** in this repository. They are documented as optional free CLI tools if the user chooses to run them on a local/Termux/desktop host.

## When to Activate

- Studying how top documentary creators frame openings in the first 3–15 seconds.
- Researching topic gaps, audience questions, or documentary series packaging.
- Gathering public metadata (titles, durations, chapter markers, publish dates) for competitive reference.
- Planning reference benchmarks before writing a new script with `documentary-storytelling`.

## Step-by-Step Instructions

1. **Define the Research Question:** Specify the exact niche, format (`Shorts 9:16` vs. long-form `16:9`), and 3–5 concrete questions (e.g., *hook length, title phrasing, chapter count, pacing per visual cut*).
2. **Collect Public Reference Links:** Gather 5–10 relevant public YouTube URLs using manual search or built-in web search. Never scrape private/unlisted content or bypass login/bot walls.
3. **Log Structured Observations:** Record for each reference video:
   - URL, channel, publish date, duration, view snapshot date.
   - Hook pattern in the first `3s` / `15s` (question, contradiction, archival coordinate, quote).
   - Visual grammar (typography style, map usage, cut cadence, lower-third design).
   - Core unanswered viewer questions (from public topic framing—never copy comments verbatim as facts).
4. **Optional CLI Metadata/Transcript Step (Only If Approved & Installed):**
   - Use `yt-dlp` (`--dump-json --skip-download`) to inspect public metadata/chapters without downloading copyrighted video files.
   - Use `youtube-transcript-api` only on public videos with captions where permitted, strictly for analytical summarization.
5. **Synthesize Original Patterns:** Distill *structural principles* (e.g., "most high-retention Shorts place a location card within 1.5s")—never plagiarize scripts, wording, or unique visual assets.
6. **Hand Off Verified Questions to `fact-checking`:** Treat **all** claims heard in YouTube videos as **unverified leads**, never as primary sources.

## Quality Standards

- Every referenced video includes its direct URL and observation date.
- Strictly analytical—zero copying of copyrighted scripts, thumbnails, music, or footage.
- Clearly distinguishes observed metrics from editorial hypotheses.
- Zero paid API keys or subscription SaaS tools required.

## Recommended Free Tools

- **yt-dlp** ([yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp)) — Unlicense. Open-source CLI for inspecting public video metadata and subtitles (not installed).
- **youtube-transcript-api** ([jdepoix/youtube-transcript-api](https://github.com/jdepoix/youtube-transcript-api)) — MIT License. Python library for fetching public captions/transcripts; note it relies on undocumented YouTube endpoints (not installed).
- **whisper.cpp** ([ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp)) — MIT License. Local transcription for your **own** recorded audio/interviews (not installed).

## Example Prompts

- *"Use `youtube-research` to analyze the opening 15-second hook structure across these 5 documentary Shorts."*
- *"Create a lightweight research matrix comparing title conventions for vertical history explainers."*
- *"List 5 topic angles my next documentary Short could explore based on these public reference links."*

## Known Limitations

- **No YouTube tools are installed** in this repository yet.
- Undocumented transcript/metadata tools can break whenever YouTube changes its frontend or rate-limits requests.
- Automated downloading/scraping may be subject to YouTube's Terms of Service and local copyright law—prefer metadata inspection and lawful commentary/analysis only.
- In remote environments without interactive sign-in, authenticated YouTube Studio analytics are inaccessible.
