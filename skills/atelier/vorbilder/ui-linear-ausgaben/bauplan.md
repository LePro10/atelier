# Linear – Agentenkosten als eine einzige Diagrammkarte
**Warum es wirkt:** Kennzahlen und Diagramm sind ein Stück: drei Zahlen als Zeile über den Balken, jede mit ihrem Wort daneben. Man liest «573 sessions, $0.27 average, $153.34 total spend» wie einen Satz und sieht direkt darunter, woher es kommt.
**Aufbau:** Eine Karte ca. 780×417 px (Schätzung, 1 Bild-px ≈ 0.5 CSS-px), Innenabstand 26 px, Radius 12 px. Kopfzeile 78 px, Zeichenfläche 290 px hoch. 7 Balken, 45 px breit im 100-px-Takt (45 % Balken, 55 % Luft). Hilfslinien alle 97 px. Kennzahlen im Abstand von rund 170 px, Filter rechts bündig mit der Achse.
**Schrift:** Inter; Zahl 25 px normal, Wort dahinter 13.5 px grau auf derselben Grundlinie, Achse 12 px. Frei: Inter mit `font-variant-numeric: tabular-nums`.
**Farbe:** Karte #151515 auf #08090b, Hauptserie Violett #7d46d5 (ca. 12 % der Karte), Blau #5d93d3, Rest Grau #828284, dazu dünne Orange-, Magenta- und Grünstreifen.
**Was steht wo und warum zuerst:** Zahlen links oben, Zeitraum rechts oben, Diagramm füllt den Rest. Die grösste Serie liegt immer unten, damit man sie über die Tage vergleichen kann; «Übriges» liegt grau obenauf.
**Zustände und Status:** Keine Warnfarbe, kein Trendpfeil. Ausreisser (Oct 5, Oct 7) treten allein durch Höhe hervor, weil die ruhigen Tage wirklich niedrig sind.
**Details:** 1-px-Fugen in Kartenfarbe zwischen den Segmenten. Gestrichelte Hilfslinien kaum sichtbar, Nulllinie durchgezogen, kleine Striche je Tag. Achse rechts mit nur vier Werten. Die Zahlen stimmen: Balken summieren sich auf rund $153, geteilt durch 573 ergibt $0.27.
**Nimm davon:**
1. Kennzahlzeile ohne Kacheln: `Zahl 25px + Wort 13.5px grau`, 3 Stück, direkt auf der Diagrammkarte.
2. Gestapelte Balken: 45 % Breite, eckige Kanten, 1-px-Fugen, Hauptfarbe unten, Rest grau oben.
3. Beispieldaten rechnen lassen: Summe und Durchschnitt aus denselben Tageswerten ableiten, mit zwei Ausreissern und drei flauen Tagen.
**Lass weg:** Ohne Legende oder Tooltip bleiben die dünnen Streifen unbenannt; beim Überfahren Namen und Beträge zeigen.
