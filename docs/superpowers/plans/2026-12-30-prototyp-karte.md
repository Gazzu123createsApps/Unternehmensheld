# Plan Stufe 1 (Ausführung: direkt in der Sitzung, ohne Unteragenten)

Bauplan: docs/superpowers/specs/2026-12-30-prototyp-karte-design.md

| Datei | Aufgabe |
|---|---|
| game.js | Rechnungen: Bauen, Arbeiter, Zeit, Verkauf, Ereignisse (getestet) |
| events.js | 20 Ereignisse |
| map.js | Karte zeichnen (Tag/Nacht), Feld unter dem Finger finden |
| index.html | Oberfläche, Zoomen, Speichern (`uh.`) |
| sw.js, manifest.webmanifest, icon-*.png | PWA |
| tests/game.test.js | `node --test tests/` |

Reihenfolge: 1. Tests + game.js, 2. events.js, 3. map.js, 4. index.html + PWA,
5. Prüfung im Browser in Handygröße.

Fälle, die nicht schiefgehen dürfen: Handyuhr wird zurückgestellt; kaputter
Speicherstand; Geld reicht nicht für Lohn; Lager voll; Text mit HTML-Zeichen.
