# Werkzeug-Bestandsaufnahme (2026-12-01 00:50 CET)

Geprüft vom Lead-Agenten. Belege: Befehle + Ausgaben stehen in `ai-log/00-lead.md`, Eintrag 002.

## Vorhanden und getestet ✅
| Bereich | Werkzeug | Stand / Beleg |
|---|---|---|
| Laufzeit | Node v22.23.5, npm 10.9.9 | `node --version` |
| Pakete | lokales `npm install` im Projektordner | Probe-Install three@0.187.0 + vite 8.4.0 + typescript OK. **Wichtig:** `export npm_config_cache=/tmp/npmcache-shipit` setzen (Home ist read-only). Globale Installs (`npm -g`) sind gesperrt. |
| Versionen | three 0.187.0, vite 8.4.0 | `npm view` |
| Browser-Test | playwright-core (lokal) + vorhandenes Chromium 156 (`~/.cache/ms-playwright/chromium-1248`) | Headless-Start mit WebGL2 = true (SwiftShader). Chrome nur über Playwright starten, nicht direkt aufrufen (Sicherheitsregel). |
| GPU | NVIDIA RTX 5060 Ti auf dem Server | `nvidia-smi -L` – evtl. für schnelleres Headless-Rendering nutzbar |
| Video | ffmpeg 8.0.1 | Trailer-Schnitt, Encoding 1080p |
| Git | git 2.53, gh 2.106 | Repo lokal angelegt |
| Testseite | HydraHive-Testseite, Port 18104 (`$HH_PREVIEW_PORT`) | **Kanal für alle Meilenstein-Vorschauen.** Läuft (HTTP 200). Später: `vite preview --host 127.0.0.1 --port 18104` auf den Build. |
| Bilder | `generate_image` (OpenRouter: gpt-5-image(-mini), gemini-2.5-flash-image, gemini-3-pro-image), `plugin__minimax-creator__image` | Texturen, Plakate, Ladegrafik, Titel |
| 3D | `image_to_3d` (+ `image_to_3d_status`) → .glb | Bild → GLB, z. B. Nikolaus/Rentier/Schneemann als Ergänzung zur prozeduralen Geometrie |
| Musik | `generate_music` (Lyria 3 Pro/Clip), `openai/gpt-audio` | gemeinfreie Melodien arrangieren lassen; Alternative: selbst per Web Audio/Code synthetisieren (100 % nachweisbar) |
| Sprache | `generate_speech` (inkl. `local/piper`) | optional für Trailer/NPC-Stimmen |
| Video-KI | `generate_video` (hailuo, kling, seedance, veo) | optional für Trailer-Zwischenschnitte |
| Analyse | `analyze_image` (Vision) | Screenshots automatisch prüfen (QA) |
| Recherche | `web_search`, `fetch_url` | Doku/Lizenzen nachschlagen |
| three.js offline | `web3d_vendor` | mitgelieferte three-Version, nur Fallback (wir nutzen npm) |

## Fehlt / Blocker ❌ (braucht den Auftraggeber)
| Was | Warum nötig | Status |
|---|---|---|
| Öffentlicher Deploy-Link (GitHub Pages / itch.io) | Abnahme L2 | ✅ **gelöst 01.12. 01:18:** GitHub-Repo `hydrahive/ShipIt-Advent` (öffentlich, Token mit Admin-Recht) → GitHub Pages. Vorher: **zurückgestellt** (Entscheid Auftraggeber 01.12.): Vorschauen laufen über die HydraHive-Testseite (Port 18104, „Testseite öffnen“). Für die Discord-Abgabe ggf. später klären. |
| Discord-Post | Abgabe selbst | macht der Auftraggeber; wir liefern `media/POST.md` + Screenshots + Trailer |
| Test auf echten Browsern (Firefox/Safari, Mittelklasse-Laptop) | Abnahme „60 FPS“, Zielbrowser | Server testet nur Headless-Chromium mit Software-GL → FPS-Werte dort nicht aussagekräftig. Bitte kurzer Gegentest durch den Auftraggeber. |

## Nicht vorhanden, aber nicht nötig
- Blender, ImageMagick: entfällt (prozedurale Geometrie im Code, Bildbearbeitung über Node/Canvas oder ffmpeg).
- Spezialisten: zu Beginn keine im Projekt → werden vom Lead angelegt (siehe `ai-log/00-lead.md`).
