# Flighty – Reiseliste als Blatt über dem Globus
**Warum es wirkt:** Oben die Welt, unten die Liste, beide zeigen dasselbe. Der Globus macht aus Daten eine Reise, das Blatt sagt, was in den nächsten Stunden zählt.
**Aufbau:** Breite ca. 400 px (Schätzung, Bild gekippt, 1 Bild-px ≈ 0.59 CSS-px). Globus ca. 45 % der Höhe, Blatt mit Radius ca. 30 px darüber. Links Zustandsspalte ca. 75 px (Icon «In air», grosse Restzeit «4h»), rechts Flugblock. Flugblock ca. 92 px hoch mit 3 Textzeilen, Umsteigezeile 35 px dazwischen. Sichtbar: 3 Flüge + 1 Umstieg.
**Schrift:** Systemschrift; Blatttitel 28 px fett, Strecke 17 px halbfett, Zeiten 16 px, Flugnummer 13 px grau. Städte halbfett, «to» normal. Frei: Inter.
**Farbe:** Globus Satellitenbild auf Schwarz, Blatt Weiss. Route Blau #0890ff, Grün ca. #0f9d58 für pünktlich, Orange #f09c53 für knapp. Künftige Flüge ganz ohne Farbe.
**Was steht wo und warum zuerst:** Der laufende Flug zuerst, mit «Landing in 3h 30m» statt Datum. Künftige zeigen das Datum an derselben Stelle. Die rechte obere Ecke ist also immer «wann betrifft es mich».
**Zustände und Status:** Farbe folgt der Nähe: jetzt = grüne Zeiten und grüne Kreise, später = graue Kreise und schwarze Zeiten. Das Risiko sitzt als eigene schmale Zeile zwischen den Flügen («55m … Tight»), genau dort, wo es passiert.
**Details:** Pfeil schräg hoch = Abflug, schräg runter = Ankunft. Airline-Logo 14 px als einziger Fremdton. Leiste unten durchscheinend, Suche als eigener runder Knopf.
**Nimm davon:**
1. Zwischenzeile für Risiken: 35-px-Zeile zwischen zwei Einträgen mit Dauer links, Urteil + Icon rechts, in Orange.
2. Relativzeit für das Laufende, Datum für das Kommende, an derselben Position.
3. Karte + Blatt: oberes Bild 45 %, Blatt überlappt mit 28–32 px Radius, gleiche Akzentfarbe in Route und Liste.
**Lass weg:** Kippung und Zeitungszitat sind Werbung. Beispieldaten prüfen: Umstieg wäre 45 min in SFO, nicht 55 min in JFK.
