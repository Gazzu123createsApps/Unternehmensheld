# KI-Ereignisse (Entwurf, noch nicht gebaut)

## Ziel
Einmal am Tag ordnet eine KI (Claude-API) die Geschäftsideen der Spieler einer
Branche zu und schreibt neue, passende Ereignisse.

## Wege
1. **GitHub Actions (gewählt):** täglicher Lauf, Schlüssel in GitHub Secrets,
   kein Server, kostenlos bei öffentlichem Repository. Nachteil: nur einmal am Tag.
2. Firebase Functions: braucht Bezahlkarte beim Kursheld-Projekt.
3. Ohne KI: kostenlos, aber feste Texte.

## Ablauf
- Das Spiel speichert die Idee angemeldeter Spieler in `uh_ideas/{uid}` (`idea`, `updatedAt`).
- Regeln: Jeder schreibt nur seine Idee; lesen darf außer ihm nur das Konto `uhbot`.
- `uhbot` wird vor dem Veröffentlichen der Regeln angelegt. Name, Passwort und
  KI-Schlüssel liegen nur in GitHub Secrets.
- Neue oder geänderte Ideen: KI wählt genau eine Branche aus einer festen Liste:
  Essen, Getränke, Kleidung, Möbel und Holz, Technik, Fahrzeuge, Spielzeug, Sonstiges.
- Für jede Branche mit Spielern schreibt die KI 5 Ereignisse. Sie bekommt dafür
  nur den Branchennamen, nie Spielertext.
- Prüfung vor dem Speichern: feste Form (2 Wahlmöglichkeiten), begrenzte Länge,
  keine Links, Geld höchstens ±10 %, Preis höchstens ±30 %. Fehlerhafte fallen weg.
- Ergebnis wird als `ki.json` ins Repository geschrieben (Branche je Spieler und
  Ereignisse) und ist damit sofort online. Vorher liest es niemand gegen.
- Das Spiel zeigt KI-Ereignisse der eigenen Branche, gemischt mit den festen.
  Fehlt `ki.json` oder schlägt der Lauf fehl, bleibt alles beim Alten.

## Nicht dabei
Keine KI-Anfragen aus dem Spiel, kein Chat, keine Texte von Spielern an andere.

## Offen
Modell: Claude Haiku 5.5 (billig) oder Claude Opus 5.6 (bessere Texte, teurer).
