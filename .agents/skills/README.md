# Antigravity Studio Agent Skills

This directory contains **12 reusable workspace skills** in Antigravity's supported discovery format (`.agents/skills/<skill-name>/SKILL.md`).

Antigravity uses **progressive disclosure**: only each skill's `name` and `description` are kept in context by default. The full `SKILL.md` is loaded only when relevant to a task or when you explicitly ask for it.

## Production Pipeline Map

```mermaid
flowchart LR
    R["youtube-research"] --> F["fact-checking"]
    F --> DS["documentary-storytelling"]
    DS --> SB["storyboard-director"]
    SB --> AD["animation-director"]
    AD --> CA["cinematic-art-direction"]
    CA --> GS["gsap-animation"]
    CA --> HF["hyperframes-production"]
    GS --> AU["audio-design"]
    HF --> AU
    AU --> VR["video-rendering"]
    VR --> DC["design-critique"]
    DC --> QC["quality-control"]
```

## Skill Index

| # | Skill | Purpose |
| --- | --- | --- |
| 1 | [`animation-director`](./animation-director/SKILL.md) | Direct pacing, motion hierarchy, act transitions, and camera feel for 9:16 sequences |
| 2 | [`gsap-animation`](./gsap-animation/SKILL.md) | Build reusable, scrubbable GSAP 3.13+ timelines and primitives for the 1080×1920 stage |
| 3 | [`hyperframes-production`](./hyperframes-production/SKILL.md) | Author HTML-to-MP4 compositions compatible with HyperFrames CLI (optional, not installed) |
| 4 | [`documentary-storytelling`](./documentary-storytelling/SKILL.md) | Structure hooks, narrative arcs, archival framing, and vertical script pacing |
| 5 | [`storyboard-director`](./storyboard-director/SKILL.md) | Convert scripts into shot-by-shot 9:16 visual beat sheets and timing tables |
| 6 | [`design-critique`](./design-critique/SKILL.md) | Audit visual hierarchy, readability, contrast, safe zones, and mobile UX |
| 7 | [`cinematic-art-direction`](./cinematic-art-direction/SKILL.md) | Define dark cinema palettes, typography, grain, depth, lighting, and visual restraint |
| 8 | [`youtube-research`](./youtube-research/SKILL.md) | Analyze public documentary formats, pacing patterns, hooks, and metadata legally |
| 9 | [`fact-checking`](./fact-checking/SKILL.md) | Verify dates, coordinates, quotes, statistics, and source attributions before publishing |
| 10 | [`video-rendering`](./video-rendering/SKILL.md) | Plan deterministic 1080×1920 MP4 rendering workflows with FFmpeg and headless capture |
| 11 | [`audio-design`](./audio-design/SKILL.md) | Plan voiceover, ambience, SFX cues, open-licensed soundbeds, and loudness targets |
| 12 | [`quality-control`](./quality-control/SKILL.md) | Run final mobile-first playback, timing, typography, code, and delivery checks |

## How to Activate Skills

1. **Automatic activation (Antigravity):** Describe your task naturally (for example, *"Design a 30-second lower-third sequence with GSAP"*). Antigravity reads each skill's frontmatter `description` and loads the matching `SKILL.md` automatically.
2. **Explicit activation (best on Android mobile):** Mention the exact skill name in your prompt:
   - `"Use animation-director and storyboard-director to plan Episode 2."`
   - `"Activate fact-checking on this script before we animate any dates."`
   - `"Run quality-control and design-critique on the current studio build."`
3. **Manual reference on mobile:** Open any `.agents/skills/<name>/SKILL.md` directly in the GitHub Android app, Acode, or Spck Editor to follow its step-by-step checklist.

## Verified Open-Source & Free Tool Registry

Every external tool referenced across these skills was checked for canonical repository URL and license. **Only GSAP 3.13.0 and Node.js smoke tests are currently installed in this repository.** All other tools are listed strictly as optional future dependencies—do not assume an integration exists until it is explicitly installed and wired into code.

| Tool | Repository | License | Repo Status |
| --- | --- | --- | --- |
| GSAP 3.13+ | https://github.com/greensock/gsap | Standard "No Charge" GreenSock License *(free incl. bonus plugins; not OSI open source)* | **Integrated** (`src/vendor/gsap.min.js`) |
| gsap-skills *(reference)* | https://github.com/greensock/gsap-skills | MIT | Reference only |
| HyperFrames *(CLI framework)* | https://github.com/heygen-com/hyperframes | Apache-2.0 *(hosted Studio app is proprietary)* | Not installed |
| FFmpeg | https://github.com/FFmpeg/FFmpeg | LGPL-2.1+ *(optional GPL-2+ components)* | Not installed |
| MediaInfo | https://github.com/MediaArea/MediaInfo | BSD-2-Clause | Not installed |
| Playwright | https://github.com/microsoft/playwright | Apache-2.0 | Not installed |
| Puppeteer | https://github.com/puppeteer/puppeteer | Apache-2.0 | Not installed |
| Lighthouse | https://github.com/GoogleChrome/lighthouse | Apache-2.0 | Not installed |
| axe-core | https://github.com/dequelabs/axe-core | MPL-2.0 | Not installed |
| lottie-web | https://github.com/airbnb/lottie-web | MIT | Not installed |
| SVGO | https://github.com/svg/svgo | MIT | Not installed |
| SVG-Edit | https://github.com/SVG-Edit/svgedit | MIT | External tool |
| Inkscape | https://gitlab.com/inkscape/inkscape | GPL-2.0-or-later | External tool |
| Penpot | https://github.com/penpot/penpot | MPL-2.0 | External tool |
| Excalidraw | https://github.com/excalidraw/excalidraw | MIT | External tool |
| Mermaid | https://github.com/mermaid-js/mermaid | MIT | Supported in GitHub Markdown |
| Kdenlive | https://github.com/KDE/kdenlive | GPL-3.0 | External tool |
| Blender | https://github.com/blender/blender | GPL-3.0 | External tool |
| Audacity | https://github.com/audacity/audacity | GPL-3.0 | External tool |
| Kokoro (Kokoro-82M) | https://github.com/hexgrad/kokoro | Apache-2.0 *(open weights)* | Not installed |
| whisper.cpp | https://github.com/ggml-org/whisper.cpp | MIT | Not installed |
| yt-dlp | https://github.com/yt-dlp/yt-dlp | Unlicense | Not installed |
| youtube-transcript-api | https://github.com/jdepoix/youtube-transcript-api | MIT | Not installed |
| Zotero | https://github.com/zotero/zotero | AGPL-3.0 | External tool |

## Maintenance Rules

- Never add paid API keys, paid subscriptions, or unverified dependencies to any skill.
- Keep `name` in YAML frontmatter lowercase, hyphenated, and identical to its folder name.
- Keep instructions concise and mobile-readable (short sections, clear numbered steps, compact Markdown tables).
- Update a skill's **Integration Status** note whenever a tool is actually installed and wired into the studio.
