# Vorschlag für die GitHub-Einstellungen

Repo: https://github.com/hydrahive/ShipIt-Advent

**Stand 07.12.2026 19:37 CET:** About-Beschreibung, Website und die 20 Topics sind per `gh api` gesetzt (Lead 022, Befehle unten). **Social Preview** lässt sich über die GitHub-API nicht setzen – das Bild muss einmal von Hand hochgeladen werden (Abschnitt 2).

```bash
gh api -X PATCH repos/hydrahive/ShipIt-Advent -f description="<Text aus Abschnitt 1>" -f homepage=https://hydrahive.github.io/ShipIt-Advent/
gh api -X PUT repos/hydrahive/ShipIt-Advent/topics -f 'names[]=threejs' …   # 20 Topics aus Abschnitt 1
gh repo view hydrahive/ShipIt-Advent --json description,homepageUrl,repositoryTopics
```

## 1. About (Zahnrad rechts oben neben „About“)
**Description** (325 Zeichen, erlaubt sind 350; gezählt mit `wc -m`):

```
Ship It Adventure: unsere Beiträge zum KI-Advent-Wettbewerb. Runde 1 „Die Schneekugel“ (begehbares 3D-Diorama), Runde 2 „Nikolausabend“ (3D-Stube mit fünf Minispielen). Three.js, TypeScript, Vite. Gebaut von einem Team aus KI-Agenten, mit vollständigem KI-Nachweis: jeder Prompt, jede Entscheidung, jedes Asset mit Prüfsumme.
```

**Website:** `https://hydrahive.github.io/ShipIt-Advent/`

**Topics** (20 von höchstens 20, nur Kleinbuchstaben, Ziffern, Bindestrich):

```
threejs typescript vite webgl browser-game minigame diorama christmas advent nikolaus game-jam ai-agents ai-generated llm agentic-coding procedural-generation web-audio github-pages 3d hydrahive
```

Häkchen: „Releases“ an, „Packages“ aus, „Deployments“ an (zeigt GitHub Pages).

## 2. Social preview (Settings → General → Social preview → Edit → Upload an image)
Datei: [`docs/social-preview.png`](social-preview.png), 1280 × 640 Pixel, 971014 Byte (GitHub empfiehlt 1280 × 640, unter 1 MB).

Erzeugt aus `runde-2-minigame/media/02-stube.png` (1920 × 1080, GPU-Screenshot), nichts heruntergeladen:

```bash
ffmpeg -i runde-2-minigame/media/02-stube.png -vf "crop=iw:iw/2:0:(ih-iw/2)/2,scale=1280:640:flags=lanczos" /tmp/sp.png
python3 -c "from PIL import Image; Image.open('/tmp/sp.png').convert('RGB').save('docs/social-preview.png', optimize=True)"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 docs/social-preview.png   # 1280,640
stat -c %s docs/social-preview.png                                                                          # 971014
```

Hinweise:
- Das Bild zeigt die Stube **vor** dem Realismus-Block. Nach dessen Merge bitte neu erzeugen.
- Eine Bildprüfung (gpt-5) nennt als Thema „Weihnachten“, nicht „Nikolaus“. Wer den Nikolaus im Vorschaubild will, nimmt die Titelkarte `runde-2-minigame/media/01-titel.png` mit demselben Befehl.

## 3. Pages (Settings → Pages)
Source: „GitHub Actions“ (Workflow `.github/workflows/pages.yml`). Aktiv; Runde 2 ist seit 07.12.2026 19:33 CET live unter https://hydrahive.github.io/ShipIt-Advent/runde-2/.

## 4. Optional: Release-Texte
**r1-abgabe · Runde 1 „Die Schneekugel“**
Begehbares 3D-Diorama im Browser. Abgegeben am 02.12.2026. Spielen: https://hydrahive.github.io/ShipIt-Advent/runde-1/ · Inhalt: siehe CHANGELOG, Abschnitt `r1-abgabe`.

**r2-abgabe · Runde 2 „Nikolausabend“** (Tag gibt es noch nicht)
3D-Stube an Heiligabend, fünf Päckchen, fünf Minispiele. Spielen: https://hydrahive.github.io/ShipIt-Advent/runde-2/ (gültig ab Veröffentlichung) · Inhalt: siehe CHANGELOG, Abschnitt „Runde 2“.
