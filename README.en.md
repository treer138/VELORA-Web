<h1 align="center"><img src="docs/cover.svg" width="100%" alt="VELORA Web · Blood 4.0 · Beta 3"></h1>

Beta 3 uses the same extension ID. Reload the existing installation.

<p align="center">
  <a href="LICENSE"><img src="docs/license.svg" width="156" height="24" alt="Apache License 2.0"></a>
</p>

<p align="center">
  <strong>Switch between original and processed audio in the tab you’re listening to.</strong><br>
  Start at Balanced 100% in Chrome or Edge. No driver required.
</p>

<p align="center">
  <a href="https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.3/VELORA-Web-1.0.0-beta.3.zip"><strong>Download extension</strong></a>　·　<a href="#installation-and-updates">Setup</a>　·　<a href="https://velora-audio.afoothaven64.chatgpt.site/">Website</a>　·　<a href="https://github.com/treer138/VELORA-Web/releases/tag/v1.0.0-beta.3">Release &amp; SHA-256</a>　·　<a href="README.md">한국어</a>
</p>

<p align="center">
  <a href="docs/images/velora-web.png"><img src="docs/images/velora-web.png" width="35%" alt="Tab controls"></a> <a href="docs/images/settings.png"><img src="docs/images/settings.png" width="29%" alt="Sound settings"></a> <a href="docs/images/blind-test.png"><img src="docs/images/blind-test.png" width="31%" alt="Blind comparison"></a>
</p>

Press **자동 보정** to hear the effect and **원음** to switch back. Adjust strength in **소리 설정** or try **블라인드 비교** to hear the same passage twice without knowing which version is playing. The controls are in Korean.

For Windows system audio, use [VELORA Desktop](https://github.com/treer138/VELORA-Desktop). Run one processor at a time to avoid applying the effect twice.

## What changed

- Blood 4.0 is a Blood-language port of the public DSP. New filter states warm up before a 20 ms crossfade. See [build and checks](dsp/README.md).
- **소리 설정** offers six presets, 0–200% strength, output level, stereo width, level matching, four effects and a manual device-type override.
- **블라인드 비교** plays up to the first 20 seconds of a local mono or stereo file in randomized order. It compares the original to Balanced at 100% with neutral tone controls. Use a file at least one second long and no larger than 80 MB. Results disappear when the tab closes.

## Device profiles and personal EQ

Since Beta 1, the public extension omits bundled model-specific AutoEq results and SoundGuys graph-derived profiles because redistribution permissions were unconfirmed. It detects speakers, laptop speakers, earbuds or headphones. Choose **소리 설정 → 파일 불러오기** to load your own VELORA preset or Equalizer APO text file with 1–12 active PK, LSC or HSC filters, up to 64 KB. Exported custom presets include filter values. Check the source terms before sharing.

## Installation and updates

Unzip the extension, enable Developer mode in Chrome, Edge or ego lite, and load the folder containing manifest.json. Use the extension subfolder if you downloaded the full repository. When upgrading, back up the existing folder, replace its contents in place, reload the extension and refresh your media tabs. The ID is unchanged. Browser build 4.0.0 corresponds to 1.0.0-beta.3. Half-step tone values round to whole dB.

The extension processes audio locally. Automatic start is optional per site. Optional notifications check the website once a day. Protected media and embedded players may be unsupported. Other apps are outside the extension's scope. Avoid running the desktop processor at the same time.

[SHA-256](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.3/SHA256SUMS.txt)

## License

VELORA Web is licensed under the [Apache License 2.0](LICENSE). Third-party components retain their own licenses. See [notices and sources](NOTICES.md).
