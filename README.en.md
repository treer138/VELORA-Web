# VELORA Web

[한국어](README.md) · [Download the 1.0.0-beta.1 build](https://github.com/treer138/VELORA-Web/releases/download/v1.0.0-beta.1/VELORA-Web-1.0.0-beta.1.zip)

![VELORA Web popup with example EQ settings](docs/images/velora-web.png)

VELORA Web adjusts audio in a playing HTTPS tab on desktop Chrome, Edge and ego lite. The interface is in Korean. It uses a bundled WebAssembly engine, a three-band EQ and optional per-site startup. It does not require a system audio driver.

## Install

1. Extract the release ZIP to a permanent folder. For a source checkout, use the [extension](extension) directory.
2. Open `chrome://extensions` or `edge://extensions`, enable Developer mode and choose **Load unpacked**. Select the folder containing `manifest.json`.
3. Start playback on an HTTPS page. Open VELORA Web and choose **자동 보정** (automatic processing). Use **원음** to compare with the original.

Beta 1 uses device types without external model-specific EQ tables. The internal browser version is 2.1.2 to preserve upgrade order. Updating from VELORA Audio 2.1.0 or Web 2.1.1? Back up the existing folder, replace its contents and reload the extension and your playback tabs. The extension ID and audio engine are unchanged.

## Listening and privacy

Click **Beta 1** to open the blind comparison tool. It processes up to the first 20 seconds of a local mono or stereo file, matches levels and assigns A and B randomly. Your audio stays on your device.

The extension uses activeTab and scripting for playback, storage for preferences, and optional HTTPS permissions for site-specific startup. Opt-in update notifications use alarms and request version metadata from the product website. Check [GitHub Releases](https://github.com/treer138/VELORA-Web/releases) for the latest public build.

Protected media and embedded players may not work. Disable other audio processors before comparing. See [credits](extension/출처.txt) and the separate third-party notices for [historical AutoEq attribution](extension/LICENSE-AutoEq.txt), [KEMAR](extension/LICENSE-KEMAR.txt) and [Blood](extension/LICENSE-Blood.txt). The DSP engine is distributed as compiled WebAssembly.

[Component notices](NOTICES.md)
