# Changelog

All notable changes to **Lampa Online Mod Autoplay** (`online_mod_autoplay.js`) are documented in this file.

## [1.1.0] - 2026-12-29

### Added
- **Auto-press Watch on card open** setting (`online_mod_autoplay_card_open`) with three modes:
  - `off` (default): wait for manual Watch press.
  - `deeplink`: automatically press Watch only when a card is opened via external/ADB deep link (`window.start_deep_link`, URL `card=`/`media=` parameters, or minimal deep-link card objects).
  - `always`: automatically press Watch on every opened card.
- Deep-link watcher and `Lampa.Activity.push` / `full` card listener integration with an 8-second wait timeout for the `online_mod` button to appear on the card.
- Multilingual documentation and GitHub Pages site (`RU`, `EN`, `UK`, `BE`, `DE`, `ES`).

## [1.0.0] - 2026-12-29

### Added
- Initial release of `online_mod_autoplay.js` (pure ES5, zero dependencies).
- Automatic interception of Lampa's Source selector (`Lampa.Select.show`) to launch `online_mod` in one click.
- Automatic selection of the first translation/stream in `online_mod` without back-button loops.
- Long-press `OK` on the Watch button to open the standard Source menu (Trailers, Shots, manual Online Mod).
- Smart single-folder (`similars`) auto-entry (`online_mod_autoplay_single_folder`, default: on).
- TV series resume option for the last viewed episode (`online_mod_autoplay_serial_resume`, default: off).
- Optional autoplay notification toast (`online_mod_autoplay_noty`, default: off).
- Master enable/disable toggle (`online_mod_autoplay_enabled`, default: on).
