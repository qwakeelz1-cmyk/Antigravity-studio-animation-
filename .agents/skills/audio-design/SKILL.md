---
name: audio-design
description: >-
  Plans documentary voiceover, ambient soundbeds, sound-effect cues, pacing
  sync, loudness targets, captions, and open-licensed audio workflows. Activate
  when scoring an animation sequence, syncing narration/SFX timestamps to GSAP
  acts, or choosing free audio/TTS/transcription tools.
---

# Audio Design

## Purpose

Give every documentary sequence authoritative sound—clear narration, restrained atmospheric beds, intentional transition SFX, and platform-ready loudness—using strictly free, open-source, or properly licensed audio tools.

> **Integration Status:** **No audio engine, TTS model, or sound assets are currently installed in this repository.** The studio stage currently runs silently. Do not claim automated audio playback/mixing exists until explicitly added.

## When to Activate

- Planning sound design cues for a sequence timeline (whooshes, mechanical shutters, room tone, low drones).
- Writing a narration cue sheet aligned with `ACT_MARKERS` or GSAP labels.
- Setting up free local voiceover synthesis (TTS) or speech-to-text captions.
- Checking loudness, clipping, ducking, and music licensing before publishing.

## Step-by-Step Instructions

1. **Map Audio Layers to Timeline Acts:** Plan up to 4 clean stems:
   - *VO (Voiceover):* Center foreground, intelligible on small phone speakers.
   - *AMB (Ambience):* Subtle location bed (wind, ocean, archive room tone, low tape hiss).
   - *SFX (Accents):* Precise hits tied to key visual beats (e.g., shutter close @ `7.2s`, hairline draw @ `8.75s`, beam sweep @ `3.45s`).
   - *MUS (Score):* Minimal atmospheric underscore that supports without overpowering narration.
2. **Design for Mobile Speakers:**
   - Avoid relying exclusively on deep sub-bass (`< 80 Hz`) that vanishes on Android phone speakers.
   - Duck music/ambience `-6 dB` to `-12 dB` beneath voiceover.
   - Leave clean silence or breathing gaps (`0.4s–0.8s`) before major title reveals.
3. **Verify Audio Licensing Strictly:**
   - Only use self-recorded audio, CC0 / public domain, or CC-BY (with exact attribution logged in `CREDITS.md` and video descriptions). Never grab copyrighted commercial tracks or unverified clips.
4. **Target Safe Delivery Loudness:**
   - Online/YouTube/mobile target: approximately `-14 LUFS` integrated, true peak `<= -1.0 dBTP`.
   - Export working stems as `48 kHz` / `24-bit` (or `16-bit`) WAV; encode final delivery as AAC `192k` `48 kHz`.
5. **Plan Accessible Captions:** Generate accurate timecoded SRT/VTT captions for every narrated sequence (essential for muted mobile autoplay).
6. **Output a Timestamped Audio Cue Sheet:** List `Time`, `Stem`, `Cue`, `Duration`, `Gain/Duck`, and `License/Source`.

## Quality Standards

- Every SFX cue lands within `±1–2` frames (`±40–80ms` at 24fps) of its visual motion trigger.
- Zero clipping (`0 dBFS` peaks), distracting hiss, or abrupt loop pops.
- Narration remains crystal-clear on a mono phone speaker at 50% volume.
- 100% of third-party audio assets have documented, verifiable open/free licenses.

## Recommended Free Tools

- **Audacity** ([audacity/audacity](https://github.com/audacity/audacity)) — GPL-3.0 License. Free open-source audio editor for noise reduction, EQ, ducking, and stem mixing (external desktop app, not installed).
- **FFmpeg** ([FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg)) — LGPL-2.1+ *(optional GPL-2+ components)*. CLI loudness normalization (`loudnorm`), resampling, and video/audio muxing (not installed).
- **Kokoro (Kokoro-82M)** ([hexgrad/kokoro](https://github.com/hexgrad/kokoro)) — Apache-2.0 License *(open weights)*. Optional local TTS without paid API keys (not installed).
- **whisper.cpp** ([ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp)) — MIT License. Local speech-to-text for generating SRT/VTT captions from your own narration (not installed).

## Example Prompts

- *"Use `audio-design` to build a timestamped SFX and ambience cue sheet for our 15-second `SILENT FRONTIERS` intro."*
- *"Plan an open-source, zero-subscription voiceover + caption workflow for a 60-second documentary Short."*
- *"Check what FFmpeg `loudnorm` target settings we should document for mobile streaming."*

## Known Limitations

- **No audio files or Web Audio synchronization are implemented in this repo yet.**
- Mobile browsers block unmuted autoplay until the user taps the page—any future browser audio feature must include a tap-to-unmute gesture.
- Local TTS (Kokoro) and STT (whisper.cpp) require Python/C++ toolchains and storage best suited to desktop or cloud runners rather than constrained Android phones.
- The agent cannot directly *listen* to audio waveforms; always audition the final mix on real headphones and a phone speaker.
