# Resend – Metrikseite, die zuerst urteilt
**Warum es wirkt:** Die grösste Schrift ist ein Wort: Good, Good, Poor. Das Dashboard nimmt dem Nutzer die Deutung ab und liefert die Zahlen als Beleg darunter.
**Aufbau:** ca. 1280 px breit (Schätzung, Bild 2x). Leiste 193 px, Inhalt 995 px. Drei Karten 314×225 px, Abstand 26 px, Radius 26 px, Innenabstand 23 px; Zeilen darin 51 px mit Haarlinie. Darunter eine Diagrammkarte über die volle Breite. Navigationszeile 36 px, 8 Einträge. Locker: rund 14 Werte sichtbar.
**Schrift:** Inter 13 px; Urteil und Hauptzahl 27 px in leichtem Schnitt; Etiketten 11 px Versalien grau; Seitentitel in einer breiteren Grotesk 21 px halbfett (zweite Stimme). Frei: Inter + Instrument Sans.
**Farbe:** Schwarz #040404–#0a0a0a (ca. 97 %), Rand ca. #1f1f1f, Auswahl #141414. Punkte: Blau, Grün #39d887, Rot #fe6468, Gelb, Violett, Grau; je Ereignis eine feste Farbe.
**Was steht wo und warum zuerst:** Urteil → Beleg (Menge grau, Anteil weiss) → Verlauf. Die Reihenfolge der Karten folgt der Kette: kommt an, schadet nicht, wird gelesen.
**Zustände und Status:** Im zweiten Bild färbt ein weicher Lichtfleck (#1c7c4c, ca. 300 px, stark weichgezeichnet) die Kartenecke im Zustand der Kennzahl; Punkte haben zwei blasse Höfe (Durchmesser 1 : 2.5 : 4.5). Schlechtes Ergebnis ist nur durch das Wort markiert, nicht rot geflutet.
**Details:** Absolutwert und Anteil in fester Reihenfolge rechtsbündig. Diagrammlinie 1.5 px mit eckigen Knicken (echte Messpunkte) und einer gestrichelten Bezugslinie, deren Achsenwert als einziger weiss ist.
**Nimm davon:**
1. Urteilskarte: 11-px-Etikett, 27-px-Wort, 40 px Luft, dann 2–3 Belegzeilen à 48–52 px.
2. Zustandslicht: `radial-gradient` in Statusfarbe, 40–60 % Deckung, in eine Kartenecke gesetzt, Text davor weiss. Ein Schein pro Karte.
3. Bezugslinie im Diagramm: gestrichelt, Beschriftung hell, übrige Achsenwerte sehr dunkel.
**Lass weg:** Beispieldaten widersprechen sich (100 % zugestellt bei 546 Rückläufern, Achse ungleich geteilt). Drei gleiche Karten tragen nur, weil Wörter statt Zahlen darin stehen.
