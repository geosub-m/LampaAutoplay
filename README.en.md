# Lampa Online Mod Autoplay — One-Click Watch Plugin for Lampa

> **Languages:** [Русский](README.md) | **English** | [Українська](docs/README.uk.md) | [Беларуская](docs/README.be.md) | [Deutsch](docs/README.de.md) | [Español](docs/README.es.md)

[![Version](https://img.shields.io/badge/version-1.1.0-brightgreen.svg)](https://github.com/geosub-m/LampaAutoplay)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Android%20TV%20%7C%20WebOS%20%7C%20Tizen%20%7C%20Web-blue.svg)](https://geosub-m.github.io/LampaAutoplay/en/)
[![Plugin](https://img.shields.io/badge/Lampa-online__mod%20Autoplay-orange.svg)](https://geosub-m.github.io/LampaAutoplay/online_mod_autoplay.js)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-black.svg)](https://geosub-m.github.io/LampaAutoplay/en/)

**Lampa Online Mod Autoplay** (`online_mod_autoplay.js`) is a lightweight, zero-dependency plugin for the **Lampa** media center (**Android TV Box, Google TV, LG WebOS, Samsung Tizen, and Web**) that enables true **one-click playback** with **Online Mod (`online_mod`)**.

Press **Watch** on any movie or TV show card → the plugin skips the right-hand **Source** picker, automatically opens **Online Mod**, selects the **first translation/stream in the list**, and launches the **video player** immediately.

🌐 **Documentation Website (with one-click copy URL):** https://geosub-m.github.io/LampaAutoplay/en/

---

## Before & After

| Step | Default Lampa Workflow | With Online Mod Autoplay |
| --- | --- | --- |
| 1 | Open movie card and press **Watch** | Open movie card and press **Watch** |
| 2 | Select **Online Mod** in the Source drawer | *Automatic (drawer skipped)* |
| 3 | Wait for list and click the first translation | *Automatic → video starts playing* |

---

## Features

- **True 1-click remote control playback** — built for Android TV Boxes and Smart TVs.
- **Auto-press Watch on ADB / Deep Links** — optional mode for remote movie launches into Lampa (e.g., `adb shell am start -a android.intent.action.VIEW -d 'https://www.themoviedb.org/movie/597' -p top.rootu.lampa`): automatically presses **Watch** on the opened card and starts playback without interfering with manual catalog browsing.
- **Instant Source menu bypass** — intercepts the Source selector and launches `online_mod` without flashing the popup.
- **Universal balancer support** — works with all balancers inside `online_mod.js` (Filmix, HDRezka, Lumex, Collaps, Alloha, Kodik, Vibix, etc.).
- **Zero back-button loops** — pressing **Back** in the player returns you to the Online Mod translation list without re-triggering autoplay, so you can easily switch audio tracks or balancers.
- **Long-press escape hatch** — **long-press OK** on the **Watch** button to open the standard Source menu (Trailers, Shots, Add source, or manual Online Mod).
- **Smart folder handling** — automatically enters a single matching folder (`similars`) and plays its first translation; pauses for manual selection if multiple ambiguous folders are returned.
- **TV series resume option** — choose between always playing the first item or resuming the last viewed episode.
- **Pure ES5 compatibility** — works on older Android TV WebViews and regardless of load order relative to `online_mod.js`.

---

## Installation in Lampa

### Prerequisites
- **Lampa** installed on Android TV, Smart TV, or browser.
- **Online Mod (`online_mod.js`)** plugin installed and active.

### Steps
1. Open **Lampa** → **Settings** (gear icon).
2. Go to **Extensions** (Plugins).
3. Click **Add plugin**.
4. Paste one of the URLs below:

   **Primary URL (GitHub Pages — recommended):**
   ```text
   https://geosub-m.github.io/LampaAutoplay/online_mod_autoplay.js
   ```

   **CDN Mirror (jsDelivr):**
   ```text
   https://cdn.jsdelivr.net/gh/geosub-m/LampaAutoplay@main/online_mod_autoplay.js
   ```

5. Confirm and **restart Lampa**.

---

## Settings

Go to **Settings** → **Online Mod Autoplay**:

| Setting | Default | Description |
| --- | --- | --- |
| **Enable autoplay** | On | Master toggle for automatic Online Mod launch and first-item playback. |
| **Auto-press Watch on card open** | Off | **Off**: wait for manual Watch press. **Deep links only (ADB / URL)**: auto-press Watch only when a card is opened via external/ADB link (e.g., TMDB URL), leaving normal browsing untouched. **Always**: auto-press Watch on every opened card. |
| **Auto-enter single folder** | On | Automatically enters a single folder returned by a balancer before starting playback. |
| **TV series: resume last viewed episode** | Off | Off: always plays the first list item. On: resumes the last watched episode for series. |
| **Show toast on autoplay** | Off | Displays a brief notification toast when autoplay triggers. |

---

## Remote Control Shortcuts

- **Short press OK on Watch** → Online Mod → 1st translation → Player.
- **Long press OK on Watch** → Standard Source menu (Trailers, Shots, manual Online Mod).
- **Back from Player** → Translation list (autoplay does not repeat).

---

## FAQ

### How do I open Trailers or Shots?
Long-press **OK** on the **Watch** button to display the standard **Source** menu.

### How do I auto-start playback when opening a movie via ADB or external link?
In **Settings → Online Mod Autoplay**, set **Auto-press Watch on card open** to **Deep links only (ADB / URL)**. When you launch a movie via ADB (for example `adb shell am start -a android.intent.action.VIEW -d 'https://www.themoviedb.org/movie/597' -p top.rootu.lampa`), the plugin waits for Online Mod on the card, presses **Watch**, and plays the first translation immediately while keeping manual catalog browsing normal.

### Does plugin load order matter?
No. You can install `online_mod_autoplay.js` before or after `online_mod.js`.

### What happens if the current balancer has no results?
Autoplay disarms cleanly for that session so you can switch to another balancer manually without unexpected playback triggers.

---

## Project Structure

```text
.
├── online_mod_autoplay.js   # Main plugin (pure ES5, zero dependencies)
├── README.md                # Russian documentation
├── README.en.md             # English documentation
├── docs/                    # Translated READMEs (UK, BE, DE, ES)
├── index.html, en/..es/     # GitHub Pages documentation site
├── assets/                  # Documentation site styles and scripts
├── CHANGELOG.md             # Release history
└── LICENSE                  # MIT License
```

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full release history.

## License

Licensed under the [MIT License](LICENSE). Pull requests and issues are welcome on [GitHub](https://github.com/geosub-m/LampaAutoplay).
