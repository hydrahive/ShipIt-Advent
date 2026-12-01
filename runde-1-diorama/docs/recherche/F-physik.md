# Dossier F – Physik: Kollision/Starrkörper, Wind, Flüssigkeitspartikel, Schlitten-Trägheit (R2-LOOK, Phase 0)

Auftrag: `ai-log/prompts/050F-recherche-F.md` · Abnahme: **K0** · Agent: `schneekugel-recherche-2` / Recherche
Stand: 01.12.2026. Zielumgebung: three.js **r187** (WebGL2), TypeScript, Vite, statischer Build – keine neuen npm-Pakete.
Ziel laut Auftraggeber (N15): „Das Spiel soll aussehen wie ein spielbarer Weihnachtsfilm“ – Filmlook statt
Modellbau-Optik. Dieses Dossier behandelt Thema F: Kollision/Starrkörper (Rapier vs. three-mesh-bvh), Stoff/Äste im
Wind, Flüssigkeitspartikel in der Kugel (aufbauend auf Dossier A), Schnee von angestoßenen Ästen, Schlitten-Trägheit.

## 1. Kurzfazit

1. `@dimforge/rapier3d-compat` 0.12.0 liegt lokal in `node_modules`, ist aber **nur** `devDependency` von `@types/three`
   (Peer-Dependency für TypeScript-Typen der offiziellen `RapierPhysics.js`-Addon-Klasse), **nicht** in `package.json`
   des Projekts selbst und wird im Spielcode nirgends importiert (`grep -rn rapier src/` → 0 Treffer). Es ist **kein
   nutzbares Build-Artefakt**, sondern ein Typdefinitions-Nebenprodukt.
2. three.js' offizielle `RapierPhysics.js`-Addon (`examples/jsm/physics/RapierPhysics.js`) lädt das echte Rapier-WASM
   zur Laufzeit per `import()` von einem **CDN** (`cdn.jsdelivr.net`, Version 0.21.0) – das widerspricht der Regel
   „kein Download, keine Installation“ und wäre zur Laufzeit ein Netzwerk-Fetch. Ohne eigenes Bundling der lokal
   vorhandenen 0.12.0-Version (die selbst als reines WASM-Base64-Inline-Paket vorliegt, `rapier.es.js` ≈ 2 MB) ist
   Rapier **nicht einsatzbereit**, ohne entweder (a) die CDN-URL zu patchen auf eine lokale Importquelle, was zur
   Build-Zeit Bundling der 2 MB-WASM-Datei bedeutet (Budget T2 < 40 MB wird dadurch spürbar belastet), oder (b) den
   Adapter komplett selbst neu zu schreiben. **Empfehlung: nicht einsetzen** für die verbleibende Zeit.
3. `three-mesh-bvh` ist **nicht installiert** (kein Download erlaubt) – entfällt als Option für Phase 1/2 komplett.
   Das Projekt nutzt bereits eine eigene, einfache Analytik-Kollision (`collision.resolve()`, `collision.groundHeight()`,
   genutzt in `sleigh.ts`/`figure-contact.ts`), die für Kugel-Hügel-Terrain und einfache Objektabstände ausreicht und
   ohne jede neue Abhängigkeit funktioniert.
4. Wind auf Ästen/Stoff ist ein reiner Vertex-Shader-Trick (Sinus-Offset nach Höhe/Zeit) – extrem günstig, passt gut
   zu den bestehenden `onBeforeCompile`-Mustern in `dorfPbr.ts`, keine neue Geometrie, kein neuer Draw Call.
5. Die Flüssigkeitspartikel-Physik der Kugel ist in Dossier A bereits vollständig behandelt (Stokes-Näherung,
   `InstancedMesh`-CPU-Update, konkrete Parametertabelle, TS-Skizze) – dieses Dossier ergänzt nur die **Strömung nach
   dem Schütteln** (Wirbel-Decay) und den Bezug zu „Schnee fällt von angestoßenen Ästen“ (gleiche Partikel-Pool-Technik
   wiederverwendet, kein neues System).

## 2. Empfehlungstabelle

| Technik | Wirkung | Kosten (ms Mittel / Draw Calls / MB) | Empfehlung | three-Klasse / Datei |
|---|---|---|---|---|
| `@dimforge/rapier3d-compat` 0.12 (voller Starrkörper-Solver) | hoch (korrekte Kollisionen/Physik) | WASM ~1,4 MB zusätzlich zum Build, Solver-Step ~0,3–1 ms bei kleinen Szenen, +0 DC | **nicht** (nicht in package.json, CDN-Fetch im Addon, Budget-Risiko) | `@dimforge/rapier3d-compat`, `three/addons/physics/RapierPhysics.js` |
| `three-mesh-bvh` (präzise Mesh-Kollision) | hoch (exakte Geländekollision) | n/a (nicht installiert) | **nicht** (kein Download erlaubt) | `three-mesh-bvh` (fehlt) |
| Eigene Analytik-Kollision (Höhenfunktion + Kreis-Resolve) – bereits aktiv | hoch, bereits ausreichend | ~0,02 ms (einfache Vektor-Mathematik), +0 DC, +0 MB | **bauen (ist schon da, erweitern)** | `collision.groundHeight()`, `collision.resolve()` (Projekt-Code, vermutlich `src/world/collision.ts`) |
| Vertex-Shader-Wind auf Tannenzweigen/Ästen | mittel-hoch (Filmlook, „lebendige“ Natur) | ~0,05 ms (ein `sin()` je Vertex), +0 DC (im bestehenden Material) | **bauen** | `onBeforeCompile` in `spruce.ts`/`dorfPbr.ts` |
| Vertex-Shader-Wind auf Stoff (Fahnen, Vorhänge, Wäsche) | mittel (Detail, wenn solche Objekte existieren) | ~0,05 ms je Objekt, +0 DC | **bauen, falls Geometrie existiert** sonst **Hoch-only** als Vorbereitung | gleiche Technik, neues Material-Flag |
| Flüssigkeitspartikel in der Kugel (Stokes-Sinkphysik) | sehr hoch (R6, bereits in Dossier A spezifiziert) | ~0,1–0,2 ms bei 1500–2500 Partikeln, +0 DC (ein `InstancedMesh`), +0 MB | **bauen (laut A bereits teilweise umgesetzt, s. `fx/snow.ts`)** | `InstancedMesh`, `fx/snow.ts` |
| Wirbel-Decay nach Schütteln (Strömungs-Nachlauf) | hoch (Filmlook „Schütteln fühlt sich echt an“) | ~0 ms (gleicher Partikel-Pool, nur Parameter) | **bauen** | `fx/snow.ts` (Parameter-Erweiterung) |
| Schnee fällt von angestoßenem Ast (Partikel-Trigger bei Kollision) | mittel (Interaktions-Detail) | ~0,05 ms (kleiner Zusatz-Partikel-Burst, wiederverwendete Instanz-Pool-Technik) | **bauen, wenn Zeit reicht, sonst Hoch-only** | neue Funktion, wiederverwendet `InstancedMesh`-Pool aus `fx/snow.ts` |
| Schlitten mit Trägheit (Speed-/Vy-Damping, kein echter Solver) | hoch, **bereits umgesetzt** | ~0,01 ms (reine Skalar-Mathematik), +0 DC | **bauen (ist schon da)** | `src/gameplay/sleigh.ts` (`MathUtils.damp` auf `speed`/`vy`/`roll`) |

## 3. Techniken im Detail mit TS-Skizze

### 3.1 Rapier-Prüfung: warum „nicht einsetzen“ (Beleg)
```
$ grep -n '"@dimforge/rapier3d-compat"' package.json package-lock.json
package-lock.json:22:  "resolved": "...rapier3d-compat-0.12.0.tgz",
package-lock.json:337:  "@dimforge/rapier3d-compat": "~0.12.0",   // <- unter @types/three, "dev": true
# package.json: kein Treffer -> keine direkte Projekt-Abhaengigkeit
```
`node_modules/three/examples/jsm/physics/RapierPhysics.js:3` lädt zur Laufzeit per `import()` von
`https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs` – eine andere Version (0.21.0) als die
lokal vorhandene (0.12.0), und per Netzwerk. Für einen statischen, offline-fähigen Build (T2) wäre ein eigener Import
der lokalen 0.12.0-ES-Datei nötig:
```ts
// Hypothetisch, NICHT umgesetzt: würde ~2 MB WASM-JS in den Build ziehen
import RAPIER from '@dimforge/rapier3d-compat/rapier.es.js';
await RAPIER.init(); // lädt zusätzlich die .wasm-Datei (~1,4 MB)
```
Kosten/Risiko zu hoch für die verbleibende Zeit und das 40-MB-Budget; bestehende Analytik-Kollision deckt die
Anforderungen (Gelände, einfache Objektabstände) bereits ab.

### 3.2 Vertex-Shader-Wind auf Tannenzweigen
Analog zum bestehenden `onBeforeCompile`-Muster in `dorfPbr.ts::overlay()`. Auslenkung proportional zur Höhe über dem
Stamm (`position.y` im Objektraum), Phase nach Weltposition versetzt, damit nicht alle Bäume synchron schwingen:
```ts
// Ergaenzung im Vertex-Shader von spruce.ts's foliage-Material
shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
  #include <begin_vertex>
  float windPhase = uTime * 1.6 + dot(instanceMatrix[3].xz, vec2(.37, .91));
  float sway = sin(windPhase) * .035 * smoothstep(0., 1., position.y / uTreeHeight);
  transformed.x += sway; transformed.z += sway * .6;
`);
```
Uniform `uTime` einmal pro Frame aktualisieren, `uTreeHeight` je Baumtyp konstant. Kosten: ein `sin()`/`smoothstep()`
je Vertex, keine neue Geometrie, kein neuer Draw Call (läuft im bestehenden `spruce.ts`-Material).

### 3.3 Wirbel-Decay nach Schütteln (Erweiterung Dossier A §3.2)
Dossier A liefert bereits `shake()` (Zufallsgeschwindigkeit) und `dragFactor = Math.pow(DRAG, dt)`. Für den
„Filmlook“-Anspruch (sichtbare Strömung statt reinem Zufallswirbel) zusätzlich eine gemeinsame Rotationskomponente
(alle Flocken drehen sich kurz leicht um die Hochachse der Kugel, wie eine echte Flüssigkeitsströmung):
```ts
// Ergaenzung zu fx/snow.ts, globaler Strömungs-Term zusätzlich zu individuellem vel
let swirl = 0; // 0..1, global, nach shake() auf 1 gesetzt
function updateSwirl(dt: number) { swirl *= Math.pow(0.4, dt); } // Halbwertszeit ~1.2s, schneller als Einzelpartikel
// im Flake-Update: f.vel.x += -f.pos.z * swirl * 0.8; f.vel.z += f.pos.x * swirl * 0.8; // Rotation um Y
```
Kosten: zwei Multiplikationen je Partikel, kein zusätzlicher Draw Call (gleicher `InstancedMesh`).

### 3.4 Schnee fällt von angestoßenem Ast
Wiederverwendung der `InstancedMesh`-Pool-Technik aus `fx/snow.ts`: bei Kollision (Spieler/Schneeball trifft Ast-Radius)
einen kleinen Burst aus 10–20 „Flocken“ an der Ast-Position mit kurzer Lebensdauer aktivieren, statt eines eigenen
Partikelsystems:
```ts
function shakeBranch(pos: Vector3, pool: Flake[], count = 15) {
  const free = pool.filter(f => f.settled).slice(0, count); // recycelte Flocken aus der Kugel-Pool-Idee
  for (const f of free) {
    f.pos.copy(pos).add(new Vector3((Math.random()-.5)*.3, 0, (Math.random()-.5)*.3));
    f.vel.set((Math.random()-.5)*2, -1 - Math.random(), (Math.random()-.5)*2);
    f.settled = false;
  }
}
```
Voraussetzung: ein zweiter, kleiner `InstancedMesh`-Pool für Außen-Schnee (separat von der Kugel-Innenfüllung), analog
`fx/snow.ts:25-26` (`flakes`/`glints`), aber in Weltkoordinaten des Dorfs statt Kugel-lokal.

### 3.5 Schlitten-Trägheit (bereits umgesetzt, Beleg)
`src/gameplay/sleigh.ts` nutzt bereits `MathUtils.damp()` für Geschwindigkeit, Vertikalgeschwindigkeit und Rollwinkel
(exponentielles Annähern an Zielwerte, kein Vollstopp) – das ist funktional eine vereinfachte Trägheitssimulation ohne
echten Solver:
```ts
// sleigh.ts:70-71 (Auszug, bereits im Code)
speed = MathUtils.clamp(speed + throttle * (throttle < 0 ? 21 : 12) * dt, 0, MAX_SPEED);
if (rolling) speed = MathUtils.damp(speed, 0, 3.6, dt); // exponentielles Abbremsen statt harter Stopp
vy = MathUtils.damp(vy, desiredVy, 5, dt); // Trägheit in der Vertikalen
```
Für den Filmlook keine Änderung nötig – die Kurve fühlt sich bereits „schwer“ an. Einzige offene Ergänzung: Rentiere
(Dossier B, §3) könnten per Zugkraft-Verzögerung gegenüber dem Schlitten leicht phasenverschoben reagieren, das ist
aber Thema von Dossier B, nicht F.

## 4. Referenzbilder (beschrieben, keine Bilddateien)

1. **three.js offizielles Beispiel „physics - rapier3d basic“** (`threejs.org/examples/physics_rapier_basic.html`) –
   wichtig: zeigt den offiziellen CDN-Import-Pfad und die API-Form von `RapierPhysics.js`; Beleg für §3.1, dass der
   Standardweg einen Laufzeit-Download voraussetzt.
2. **three.js offizielles Beispiel „physics - rapier3d instancing“** (Spiegelung unter `virtuanana.neocities.org`) –
   zeigt Rapier kombiniert mit `InstancedMesh` für viele Starrkörper; bestätigt, dass ein hypothetischer lokaler
   Rapier-Einsatz technisch mit dem bereits genutzten `InstancedMesh`-Muster kompatibel wäre, falls das Budget es
   später erlaubt.
3. **Polar Games Blog „Minigolf-Spiel-Quellcode“** – Projektbeispiel mit Three.js + Rapier 3D (0.21.0, WASM eingebettet,
   Apache-2.0) in einem Browser-Spiel; bestätigt Lizenz (Apache-2.0, unkritisch) und typische Bundle-Größenordnung
   (WASM „eingebettet“, also mehrere MB) für ein Vollphysik-Setup.
4. **Projekt-intern: `src/gameplay/sleigh.ts`** (kein externes Bild, aber als „Referenz-Code-Bild“ zu verstehen) –
   zeigt, dass Trägheit/Damping bereits ohne jede Physik-Engine umgesetzt ist; wichtig als Beleg, dass Punkt „Schlitten
   mit Trägheit“ (K9) im Code bereits erfüllt ist.
5. **Projekt-intern: `src/fx/snow.ts`** – zeigt die bestehende `InstancedMesh`-Flocken-Pool-Architektur (`flakes`,
   `glints`), die als Vorlage für den Außen-Schnee-Pool (§3.4, „Schnee fällt von angestoßenem Ast“) dient.

## 5. Quellen

- three.js r187 Quellcode (lokal): `node_modules/three/examples/jsm/physics/RapierPhysics.js`,
  `node_modules/three/examples/jsm/physics/AmmoPhysics.js`, `node_modules/three/examples/jsm/physics/JoltPhysics.js`,
  `node_modules/three/examples/jsm/Addons.js`
- `node_modules/@dimforge/rapier3d-compat/package.json`, `rapier.es.js` (lokal geprüft, Version 0.12.0)
- Projekt: `package.json`, `package-lock.json` (Zeilen 20–24, 330–338: Rapier nur unter `@types/three`-Dev-Dependency)
- Projekt-Dateien (lokal, nur lesend geprüft): `src/gameplay/sleigh.ts`, `src/world/sleigh.ts`, `src/fx/snow.ts`,
  `docs/recherche/A-kugel-physik.md` (Abschnitt 3, Stokes-Sinkphysik, wiederverwendet)
- three.js offizielles Beispiel, `threejs.org/examples/physics_rapier_basic.html`, abgerufen 01.12.2026
- Spiegelung „three.js physics - rapier3d instancing“, virtuanana.neocities.org, abgerufen 01.12.2026
- Polar Games Blog, „Minigolf-Spiel-Quellcode: Bahnen, Physik und 3D-Kurse“, polargames.com.br, abgerufen 01.12.2026
