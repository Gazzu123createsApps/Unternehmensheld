# Tägliche Aufgabe 2: Ereignisse schreiben (läuft MIT Repository, liest keine Spielertexte)

1. `git fetch origin main && git checkout main && git pull`
2. Schreib `/tmp/neu.json` mit 2 neuen Ereignissen je Branche:
   `essen, getraenke, kleidung, moebel, technik, fahrzeuge, spielzeug, sonstiges`.
   Form: `{"essen": [{"title": "...", "text": "...", "choices": [{"label": "...", "money": -3, "price": 10, "result": "..."}]}]}`
   - einfaches Deutsch, für Schüler, freundlich, ohne echte Marken oder Personen
   - title bis 40 Zeichen, text bis 200, label bis 40, result bis 160, keine Links
   - 2 oder 3 Wahlmöglichkeiten; money ganze Zahl -10 bis 10; price ganze Zahl -30 bis 30
   - `{firma}` und `{prod}` stehen für Firmen- und Produktname
   - jede Wahl hat Vor- und Nachteile; nicht dieselben Ideen wie in `ki.json`
3. `node ki/schreiben.js /tmp/neu.json` und `node --test tests/*.test.js`
4. Nur `ki.json` committen ("KI-Ereignisse") und nach `main` pushen. Keine andere Datei ändern.
