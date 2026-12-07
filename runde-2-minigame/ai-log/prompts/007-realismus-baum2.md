# 007 · Realismus · Baum realistischer (Folgeauftrag zu 003) – 07.12.2026 12:05 CET
Empfänger: schneekugel-realismus · Worktree `_wt/r2-realismus-baum2`, Branch `r2/realismus/baum2` (von main b92f5d4) · Log: wie zuvor nach `_work/r2-realismus-baum-log/…/01-world.md` (#008 ff.), Lead übernimmt
Abnahme: S2 (S1-Anteil Baum)

## Befund Lead (analyze_image auf deinem `baum-detail.png`, wörtlich)
„Der Baum wirkt nicht wie eine echte Tanne, sondern künstlich, da die Äste in regelmäßigen Etagen um einen glatten, zylindrischen Stamm sitzen. … Sichtbare Mängel sind die harten Schatten, ein überbelichteter Lichtfleck in der Baummitte … Für den Realismus vergebe ich 4 von 10 Punkten.“

## Ziel
Gleiche API und Budget (< 40 Calls, < 150k Tris), aber: unregelmäßige Wuchsform (Astlängen/-winkel streuen, Zweige hängen leicht, Lücken, Spitze schlank), Nadeln mit Farbvariation und Transluzenz-Anmutung, Stamm nur unten sichtbar mit Rinde, kein überbelichteter Fleck (Kerzenlichter Intensität/Distanz, Flammen-Bloom begrenzen), weichere Schatten (shadow radius/bias, Kontaktschatten unter dem Baum).

## Messaufbau (fest, vorher und nachher identisch – R-Regel-vorab)
- Bild: deine Detailkamera aus `baum-detail.png` (gleiche Position/Blick/FOV), 1280×720, `?q=high`, GPU Vulkan über Testsperre, nach `waitForGpuPage` + 2 s.
- Frage an `analyze_image` (Modell `openai/gpt-5`), wörtlich: „Beurteile kurz (3–4 Sätze) diesen Weihnachtsbaum aus einer 3D-Szene: Sieht er wie eine echte Tanne aus oder wie ein Kegel/Plastik? Sind brennende Kerzen, Kugeln, Lametta und Stern erkennbar? Sichtbare Fehler? Note 1–10 für Realismus mit Begründung.“ – je Bild **3 Läufe**, Median.
- Vorher-Bild = Stand main b92f5d4 mit genau diesem Aufbau neu aufnehmen (nicht das alte Bild nehmen).
- **Übernahme:** Median nachher ≥ 6 **und** ≥ vorher + 2. Höchstens 2 Versuche, danach bleibt der bessere Stand. Begründungen wörtlich in den Bericht.

## Besitz
nur `src/world/tree*.ts`. ≤ 20 min, nach jedem Schritt committen, Belege danach. Kein Merge/Push. Commit-Trailer `Modell: openai-codex/gpt-6.2-sol`.
