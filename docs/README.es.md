# Lampa Online Mod Autoplay — Plugin de reproducción automática en 1 clic para Lampa

> **Idiomas / Languages:** [Русский](../README.md) | [English](../README.en.md) | [Українська](README.uk.md) | [Беларуская](README.be.md) | [Deutsch](README.de.md) | **Español**

**Lampa Online Mod Autoplay** (`online_mod_autoplay.js`) es un plugin gratuito para el centro multimedia **Lampa** (**Android TV Box, Google TV, LG WebOS, Samsung Tizen y Web**) que automatiza la reproducción con **Online Mod (`online_mod`)** en **un solo clic**.

Al pulsar **Ver (Watch)** en la ficha de una película o serie → el plugin omite el menú lateral de **Fuentes**, abre automáticamente **Online Mod**, elige la **primera traducción de la lista** e inicia el **reproductor** de inmediato.

🌐 **Sitio de documentación:** https://geosub-m.github.io/LampaAutoplay/es/

---

## Características principales

- **Reproducción en 1 clic con el mando de Android TV / Smart TV.**
- **Pulsación automática de «Ver» con ADB / Deep Links** — modo opcional para lanzamientos remotos (p. ej., enlaces de TMDB por ADB a `top.rootu.lampa`) sin afectar la navegación manual del catálogo.
- **Omite el selector de fuentes** y abre `online_mod` directamente.
- **Compatible con todos los balanceadores de `online_mod.js`** (Filmix, HDRezka, Lumex, Collaps, Alloha, etc.).
- **Sin bucles al pulsar Atrás** — al salir del reproductor vuelves a la lista de traducciones para elegir otro audio o balanceador manualmente.
- **Pulsación larga en OK sobre «Ver»** — abre el menú estándar de fuentes (Tráilers, Shots, etc.).
- **Detección inteligente de carpetas (`similars`)** y opción para reanudar el último episodio en series.
- **JavaScript ES5 puro** — máxima compatibilidad incluso en dispositivos Android TV antiguos.

---

## Instalación en Lampa

1. Asegúrate de tener instalado el plugin **Online Mod (`online_mod.js`)**.
2. Abre **Lampa** → **Ajustes** → **Extensiones** → **Añadir plugin**.
3. Introduce una de estas URLs:

   **URL principal (GitHub Pages — recomendada):**
   ```text
   https://geosub-m.github.io/LampaAutoplay/online_mod_autoplay.js
   ```

   **Espejo CDN (jsDelivr):**
   ```text
   https://cdn.jsdelivr.net/gh/geosub-m/LampaAutoplay@main/online_mod_autoplay.js
   ```

4. Reinicia Lampa.

---

## Ajustes en Lampa

Ve a **Ajustes** → **Online Mod Autoplay**:
- **Activar reproducción automática** (por defecto: Activado)
- **Pulsar «Ver» automáticamente al abrir ficha** (por defecto: Desactivado — modos: *Desactivado*, *Solo enlaces externos (ADB / Deep Link)*, *Siempre*)
- **Abrir carpeta única automáticamente** (por defecto: Activado)
- **Series: reanudar último episodio visto** (por defecto: Desactivado)
- **Mostrar notificación al iniciar** (por defecto: Desactivado)
