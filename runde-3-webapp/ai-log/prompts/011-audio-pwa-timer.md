# 011 · Offline (PWA) + Timer-Seite Feinschliff (M2) – 14.12.2026 00:55 CET
Empfänger: schneekugel-audio · Worktree `_wt/r3-audio-pwa` (neu, von main `f41bcd7`), Branch `r3/audio/pwa` · Log `04-audio.md`
Abnahme: T5, Z1, Z2, T4

## Ziel A – PWA (T5: „Offline nach dem ersten Besuch, installierbar, in der Küche ohne WLAN nutzbar“)
- `public/manifest.webmanifest`: Name „Die Weihnachtsbäckerei“, Kurzname „Bäckerei“, `start_url: './'`, `scope: './'`, `display: standalone`, `theme_color #b3122e`, `background_color #0f3d22`, `lang de`. Icons: `./bilder/app/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (liefert parallel schneekugel-realismus in Auftrag 012). Trag die Pfade schon ein. Fehlen die Dateien im Test, gilt das nicht als Fehler, aber im Bericht melden.
- `public/sw.js` (ohne Bibliothek): Beim `install` die App-Hülle vorab cachen. Die Liste der gebauten Dateien erzeugt ein kleines **Vite-Plugin** in einer eigenen Datei `pwa/vite-plugin-sw.ts`, das beim Build `dist/sw-manifest.json` schreibt (alle Dateien in `dist/` außer großen Rezeptfotos). Rezeptfotos, Musik und andere Bilder kommen **beim ersten Abruf** in den Laufzeit-Cache (stale-while-revalidate). Cache-Name mit Build-Kennung, alte Caches beim `activate` löschen. Navigationsanfragen bekommen offline `index.html`. Die Bereiche `/runde-1/` und `/runde-2/` dürfen **nicht** abgefangen werden (Scope `./` reicht, prüfen).
- Registrierung in `src/pwa/index.ts` (`init()`): `navigator.serviceWorker.register('./sw.js', { scope: './' })` nur in Produktion (`import.meta.env.PROD`). Bei neuer Version einen dezenten Toast „Neue Rezepte im Ofen – neu laden?“. `timer:fertig` nutzt `registration.showNotification` (dein Timer-Modul hat schon einen Rückfall dafür).
- **Lead-Dateien:** Für das Plugin muss `vite.config.ts` geändert werden und für das Manifest `index.html` (`<link rel="manifest">`, `apple-touch-icon`). Diese Änderung darfst du hier ausnahmsweise **minimal** committen (nur diese Zeilen), im Bericht ausdrücklich nennen. `main.ts` hängt der Lead ein. Zum Testen lokal ergänzen, nicht committen.

## Ziel B – Timer-Seite (Befund Lead-Rundgang `_work/qa/r3-rundgang-1/handy-timer.png`)
- „Meine Eieruhren“ ist zu 70 % leer und die Eingabezeile ist auf dem Handy gequetscht. Abhilfe: **Schnellwahl** (5, 8, 10, 12, 15, 20, 30 min als Lebkuchen-Knöpfe), Eingabe auf zwei Zeilen, bei leerer Liste eine Eieruhr-Illustration (SVG) mit Elfenspruch und eine Liste „Typische Backzeiten“ (Plätzchen 8–12 min, Lebkuchen 15–20, Stollen 50–60, Bratapfel 25–30), jeweils antippbar.
- Die Rezept-Timer-Karten sitzen eng: kompakter (2 Spalten ab 700 px) und der Rezeptname gut sichtbar.

## Besitz
`public/sw.js`, `public/manifest.webmanifest`, `pwa/**`, `src/pwa/**`, `src/timer/**`, `tests/pwa.mjs`, `tests/timer.mjs`; minimal `vite.config.ts` und `index.html` (siehe oben).

## Lieferung
Branch und Hashes. `tests/pwa.mjs` (Produktions-Build über `preview()`): Service Worker aktiv → `context.setOffline(true)` → Neuladen zeigt das Kochbuch, eine schon besuchte Rezeptseite mit Foto lädt offline, 0 Konsolenfehler; Manifest gültig (Felder vorhanden). `tests/timer.mjs` grün. **GPU-Bilder** Timer-Seite leer und mit 3 Uhren auf Handy und Desktop.

## Pflicht (alle R3-Aufträge)
Siehe `ai-log/prompts/_pflicht.md`, `<thema>` = `audio-pwa`.
