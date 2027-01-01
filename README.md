# Unternehmensheld

Gründe eine Firma, baue sie auf deiner Insel aus und verdiene Spielgeld.

## Ins Internet stellen
1. Alle Dateien in dieses Repository hochladen.
2. Auf GitHub: **Settings → Pages → Deploy from a branch**, Zweig wählen, Ordner `/ (root)`.
3. Nach ein paar Minuten läuft das Spiel unter
   `https://gazzu123createsapps.github.io/Unternehmensheld/`

## Zahlen ändern
Preise, das Tageslimit und Zeiten stehen oben in `game.js`, die Ereignisse in `events.js`.
Nach Änderungen testen: `node --test tests/*.test.js`

## Konten und Rangliste
Nutzt die Kursheld-Konten. Damit es funktioniert, muss der Inhalt von `firebase-regeln.txt`
einmal bei Firebase in die Regeln von Kursheld eingefügt werden (Projekt `kursheld-320e2` →
Firestore Database → Regeln), direkt vor den letzten beiden schließenden Klammern `}`.
Wenn Kursheld neue Regeln bekommt, muss dieser Abschnitt dabei bleiben.

## KI-Ereignisse
Zwei tägliche Aufgaben im Claude-Konto, siehe `ki/AUFGABE-LESEN.md` und `ki/AUFGABE-SCHREIBEN.md`.
Die erste liest Ideen (ohne Zugriff auf GitHub), die zweite schreibt `ki.json` (ohne Spielertexte).
