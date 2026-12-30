# Unternehmensheld – Bauplan Stufe 1: die Karte

## Worum es geht
Jeder gründet eine eigene Firma mit eigener Geschäftsidee und baut sie auf einer
2D-Karte aus. Später (nicht in Stufe 1) liegen alle Firmen online, und eine KI
ordnet einmal am Tag jede Idee einer Branche zu und erfindet passende Ereignisse.
Ziel von Stufe 1: herausfinden, ob Bauen, Verdienen und Entscheiden Spaß macht.

## Wege, die zur Wahl standen
1. **Erst Karte, nur auf dem Handy (gewählt):** schnell spielbar, keine Einrichtung.
2. **Alles auf einmal:** Idee sofort komplett, aber erst sehr spät testbar.
3. **KI zuerst:** das Besondere früh da, braucht aber sofort Firebase und KI-Schlüssel.

## Was Stufe 1 kann
Deine Entscheidungen: Karte bleibt, Firma mit eigener Geschäftsidee, erst die
Karte, selbst geschriebene Ereignisse, noch keine Konten und keine KI.
Alles Folgende ist **Vorschlag von Claude** – streiche oder ändere, was nicht passt.

**Gründung:** Firmenname, Geschäftsidee (Text, für die KI später), Name deines
Rohstoffs und deines Produkts (z. B. „Mehl“ und „Brot“).

**Karte:** 12 × 12 Felder. Leeres Feld antippen = bauen. Gebäude antippen = Infos
und abreißen (halber Preis zurück). Jedes Gebäude ist ein Feld groß.

| Gebäude | Preis | Wirkung | braucht Arbeiter |
|---|---|---|---|
| Rohstoffquelle | 8.000 € | 60 Rohstoff pro Stunde | 2 |
| Produktion | 12.000 € | macht aus 60 Rohstoff 30 Produkte pro Stunde | 4 |
| Lager | 5.000 € | +500 Platz | 0 |
| Wohnhaus | 6.000 € | Platz für 6 Arbeiter | 0 |

**Werte:** Start 50.000 € · Lagerplatz ohne Lager 200 (Rohstoff und Produkte
zusammen) · Lohn 30 € pro Arbeiter und Stunde · Verkaufspreis 80 € pro Produkt.
Alle Zahlen stehen an einer Stelle im Code und werden beim Testen angepasst.

**Arbeiter:** Mit + und − einstellen oder entlassen, höchstens so viele wie
Wohnplätze. Zu wenige = alle Gebäude laufen entsprechend langsamer.

**Verkaufen:** Produkte landen im Lager, du tippst auf „Alles verkaufen“.
Ist das Lager voll, steht die Produktion.

**Geld:** wird nie negativ. Kannst du die Löhne nicht zahlen, ruht die Produktion.

**Zeit:** Die Fabrik läuft weiter, wenn die App zu ist, höchstens 8 Stunden
(auch Löhne nur für diese Zeit). Berechnet wird beim Öffnen aus dem Zeitstempel.

**Ereignisse:** Alle 4 Stunden eines, höchstens 3 warten auf dich. 2–3 Antworten.
Zum Start 20 Stück. Grenzen: Geld höchstens ±10 % des Firmenwerts, Preise
höchstens ±30 % und nur für 4 Stunden.
Firmenwert = Geld + Kaufpreise aller Gebäude + Produkte × 80 €.

**Aussehen (von dir gewählt: A und C zusammen, mit aufwendigen Texturen):**
Schräge Insel-Ansicht mit Texturen (Ziegel, Dachpfannen, Holz, Gras, Pflaster,
Wasser). Tagsüber hell, abends dunkel mit leuchtenden Fenstern und Laternen.
Vorschlag von Claude: Nacht von 18 bis 6 Uhr nach Handyzeit; Karte mit zwei
Fingern vergrößern und verschieben, damit man Felder gut antippen kann.
Bäume, Wasser, Straße und Laternen sind fester Schmuck, dort kann man nicht bauen.

**Bedienung:** Handy zuerst. Oben Geld, Rohstoff, Produkte, Arbeiter. Unten
Leiste: Karte, Ereignisse, Firma. Nur Deutsch.

## Nicht in Stufe 1
Konten, Rangliste, KI, Rohstoffmarkt, Straßen, Verbindung zu Kursheld.

## Technik
- Eine Seite als PWA (`index.html`, `manifest.webmanifest`, `sw.js`), kein
  Build-Schritt, GitHub Pages.
- Speichern in `localStorage`, alle Schlüssel beginnen mit `uh.` (Kursheld liegt
  auf demselben Ursprung).
- Die Rechnung (Produktion, Zeit, Ereignisse) ist von der Anzeige getrennt und
  wird automatisch getestet.
- Spielertexte werden nur als Text angezeigt, nie als HTML.

## Dem Bauenden überlassen
Farben, Symbole, Texte der Ereignisse, Aufbau des Codes.

## Später
Stufe 2: Konten und Rangliste (Firebase). Stufe 3: tägliche KI-Ereignisse,
möglichst über GitHub Actions (vorher prüfen: Kosten, Grenzen, Schutz vor
Schummel-Texten). Noch offen: Verbindung zu Kursheld.

## Erweiterung: Produktionsketten (deine Wünsche)
30 Grundstoffe, weiterverarbeitete Waren in mehreren Stufen, je Gebäude wählbar,
was entsteht; Sägewerk nur im Wald, Fischerhütte am Wasser; Gebäude Stufe 1–3;
eigenes Produkt aus 2 Waren. Jede Ware hat ihren eigenen Lagerplatz. Alte Firmen
beginnen neu (Name und Idee bleiben). Die Listen stehen oben in `game.js` und
gelten anstelle der Gebäudetabelle weiter oben.
