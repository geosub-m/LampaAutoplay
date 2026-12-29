# Lampa Online Mod Autoplay — Ein-Klick-Wiedergabe-Plugin für Lampa

> **Sprachen / Languages:** [Русский](../README.md) | [English](../README.en.md) | [Українська](README.uk.md) | [Беларуская](README.be.md) | **Deutsch** | [Español](README.es.md)

**Lampa Online Mod Autoplay** (`online_mod_autoplay.js`) ist ein kostenloses Plugin für das **Lampa** Media Center (**Android TV Box, Google TV, LG WebOS, Samsung Tizen und Web**), das Filme und Serien mit **nur einem Klick auf „Ansehen“ (Watch)** startet.

Drücken Sie auf einer Filmkarte auf **Ansehen** → das Plugin überspringt das rechte **Quellen-Menü**, öffnet automatisch **Online Mod (`online_mod`)**, wählt die **erste Übersetzung/Tonspur in der Liste** aus und startet sofort den **Player**.

🌐 **Dokumentations-Website:** https://geosub-m.github.io/LampaAutoplay/de/

---

## Funktionen

- **Echte 1-Klick-Wiedergabe per TV-Fernbedienung** für Android TV Boxen und Smart TVs.
- **Automatisches Drücken von „Ansehen“ bei ADB-/Deep-Links** — optionaler Modus für Remote-Starts (z. B. TMDB-Links per ADB in `top.rootu.lampa`), ohne das normale Stöbern im Katalog zu stören.
- **Überspringt das Quellen-Menü** und startet `online_mod` direkt.
- **Kompatibel mit allen Balancern in `online_mod.js`** (Filmix, HDRezka, Lumex, Collaps, Alloha usw.).
- **Keine Endlosschleife beim Zurück-Drücken** — beim Beenden des Players kehren Sie normal zur Übersetzungsliste zurück.
- **Langer Tastendruck auf OK bei „Ansehen“** öffnet weiterhin das reguläre Quellen-Menü (Trailer, Shots usw.).
- **Intelligente Ordner-Erkennung (`similars`)** und optionale Fortsetzungsfunktion für Serien.
- **Reines ES5-JavaScript** — funktioniert auch auf älteren Android TV WebViews.

---

## Installation in Lampa

1. Stellen Sie sicher, dass das Plugin **Online Mod (`online_mod.js`)** bereits installiert ist.
2. Öffnen Sie **Lampa** → **Einstellungen** → **Erweiterungen** → **Plugin hinzufügen**.
3. Fügen Sie eine der folgenden URLs ein:

   **Primäre URL (GitHub Pages — empfohlen):**
   ```text
   https://geosub-m.github.io/LampaAutoplay/online_mod_autoplay.js
   ```

   **CDN-Mirror (jsDelivr):**
   ```text
   https://cdn.jsdelivr.net/gh/geosub-m/LampaAutoplay@main/online_mod_autoplay.js
   ```

4. Starten Sie Lampa neu.

---

## Einstellungen in Lampa

Unter **Einstellungen** → **Online Mod Autoplay**:
- **Autoplay aktivieren** (Standard: Ein)
- **„Ansehen“ auf Filmkarte automatisch drücken** (Standard: Aus — Modi: *Aus*, *Nur über Link (ADB / Deep Link)*, *Immer*)
- **Einzelnen Ordner automatisch öffnen** (Standard: Ein)
- **Serien: zuletzt gesehene Episode fortsetzen** (Standard: Aus)
- **Benachrichtigung beim Start anzeigen** (Standard: Aus)
