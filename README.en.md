# VELORA Web · Beta 2 · Public edition

**[Download Beta 2](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.2/VELORA-Web-1.0.0-beta.2.zip)** · [Website](https://velora-audio.afoothaven64.chatgpt.site/) · [한국어](README.md) · [Notices](NOTICES.md) · [SHA-256](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.2/SHA256SUMS.txt)

> Use **VELORA Web** for one browser tab or [VELORA Desktop](https://github.com/treer138/VELORA-Desktop) for system-wide Windows audio. Enable one at a time to avoid processing the same audio twice.

Start playback in a supported HTTPS tab and press **자동 보정** for Balanced at 100%. Press **원음** to return to the original. The Korean interface keeps fine controls under **소리 설정**. No driver is required.

## What changed

- The web extension now runs the desktop Blood 3.0 DSP at 48 kHz stereo. Its filters and spatial processing replace the earlier 72-band analysis and KEMAR response. The 72 bars on the website show test frequencies.
- **소리 설정** offers six presets, 0–200% strength, output level, stereo width, level matching, four effects and a manual device-type override.
- **블라인드 비교** plays up to the first 20 seconds of a local mono or stereo file in randomized order. It compares the original to Balanced at 100% with neutral tone controls. Use a file at least one second long and no larger than 80 MB. Results disappear when the tab closes.

## Device profiles and personal EQ

Since Beta 1, the public extension omits bundled model-specific AutoEq results and SoundGuys graph-derived profiles because redistribution permissions were unconfirmed. It detects speakers, laptop speakers, earbuds or headphones. Choose **소리 설정 → 파일 불러오기** to load your own VELORA preset or Equalizer APO text file with 1–12 active PK, LSC or HSC filters, up to 64 KB. Exported custom presets include filter values. Check the source terms before sharing.

## Installation and updates

Unzip the extension, enable Developer mode in Chrome, Edge or ego lite, and load the folder containing manifest.json. Use the extension subfolder if you downloaded the full repository. When upgrading, back up the existing folder, replace its contents in place, reload the extension and refresh your media tabs. The ID is unchanged. Browser build 3.0.0 corresponds to 1.0.0-beta.2. Half-step tone values round to whole dB.

The extension processes audio locally. Automatic start is optional per site. Optional notifications check the website once a day. Protected media and embedded players may be unsupported. Other apps are outside the extension's scope. Avoid running the desktop processor at the same time.
