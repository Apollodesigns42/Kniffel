# 🎲 Kniffel

Das klassische Würfelspiel als Web-App – ohne Abhängigkeiten, läuft direkt im Browser, auf dem Handy auch installierbar und offline spielbar.

## Funktionen

- 1–6 Spieler reihum an einem Gerät
- Bots in drei Stärken: leicht (Ø ca. 160 Punkte), mittel (Ø ca. 225) und schwer (Ø ca. 235, Bonus in ca. 60 % der Spiele). Alle Stufen achten beim Eintragen auf den Bonus und streichen lieber unten als oben Punkte zu verschenken.
- Bis zu 3 Würfe pro Zug, Würfel per Antippen halten
- Spielblock mit Punktevorschau für jedes freie Feld, Streichen mit 0 Punkten
- Automatische Summen inkl. Bonus (35 Punkte ab 63 oben)
- Spielstand wird automatisch gespeichert und kann fortgesetzt werden
- Tipp-Knopf: zeigt den Zug, den der starke Bot machen würde
- Rückgängig für den letzten eigenen Eintrag
- Anzeige, wie viele Punkte bis zum Bonus fehlen; kompletter Spielblock am Spielende
- Bot-Tempo einstellbar (normal/schnell)
- Bestenliste (Top 10, lokal im Browser, nur menschliche Spieler)
- Hell/Dunkel-Modus, Tastatursteuerung (Leertaste = würfeln, 1–5 = halten)

## Maxi-Kniffel (6 Würfel)

Zweite Variante mit 6 Würfeln und 17 Runden. Starten über `maxi.html` (oder `index.html?v=maxi`).

| Feld | Bedingung | Punkte |
|---|---|---|
| Einser bis Sechser | – | Augen der jeweiligen Zahl |
| Bonus | oben mindestens 84 | 50 |
| Dreier-, Vierer-, Fünferpasch | 3 / 4 / 5 gleiche | Summe aller Augen |
| Full House | 3 + 2 gleiche | 20 |
| Drei Paare | 3 verschiedene Paare | 30 |
| Turm | 4 + 2 gleiche | 35 |
| Zwei Drillinge | 2 × 3 gleiche | 40 |
| Kleine Straße | 5 in Folge | 30 |
| Große Straße | 1 bis 6 | 50 |
| Kniffel | 6 gleiche | 100 |
| Chance | – | Summe aller Augen |

Bots bei Maxi-Kniffel: leicht Ø ca. 240, mittel Ø ca. 325, schwer Ø ca. 350 Punkte. Spielstand und Bestenliste werden getrennt vom klassischen Spiel gespeichert.

## Starten

`index.html` direkt im Browser öffnen – oder mit lokalem Server (für Offline-/Installations-Funktion):

```bash
npm start
```

## Tests

```bash
npm test
```
