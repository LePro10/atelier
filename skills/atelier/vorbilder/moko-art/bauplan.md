# Moko – Malprogramm, erklärt in der eigenen Oberfläche
**Warum es wirkt:** Der Werkzeugabschnitt ist kein Feature-Raster, sondern das Programm selbst: Menüleiste, Werkzeugleiste, Statuszeile stehen fest, und jeder Schritt wählt ein anderes Werkzeug aus. Dieser Abschnitt ist das Lehrstück, nicht der Hero.
**Erster Bildschirm (des Abschnitts, d3):** Ein Fensterrahmen füllt fast alles: 1392 × 735 px, Radius rund 32 px. Links die Werkzeugleiste 46 px mit 19 Symbolen. In der Mitte die Leinwand 666 × 417 px mit laufender Aufnahme, rechts Text 400 px breit. Ein von Hand gezogener Kreis um das Werkzeug und ein Pfeil führen zur Leinwand: Werkzeug, Ergebnis, Erklärung, in dieser Reihenfolge.
**Schrift:** Bricolage Grotesque 800 (frei), 44 px / 1,02 / −0,02 em in den Schritten, 58 px bei Abschnittstiteln, 85 px im Hero. Text gut 16 px, Zähler «01 / 06» in Festbreite. Fliesstext frei: Hanken Grotesk.
**Farbe:** #1b1b1c und #232423 rund 75 %, Schrift #f2f3ef. Eine Akzentfarbe je Schritt: #fd819c, #fdb97e, #aaabfe, #da97f5. Sie färbt Kreis, Pfeil, Bildrahmen, Symbolkachel, Zähler und Fortschrittsbalken gleichzeitig.
**Bildsprache:** Echte Arbeitsproben in sehr verschiedenen Stilen (Comicstrich, Perspektivgitter, Landschaft), jeweils mitten im Entstehen. Selbst machen: Bildschirmaufnahme des Produkts, 5–8 s, Schleife; Oberfläche in HTML nachbauen statt als Bild einsetzen.
**Abfolge:** Hero mit Illustration, Vergleich der Farbmischung gegen drei Konkurrenten (Gelb + Blau, nur hier wird Grün daraus), sechs Werkzeugschritte, eigene Pinsel, Fotobearbeitung, Galerie, Stimmen, Preis, Fragen.
**Bewegung:** Der Abschnitt ist 4173 px hoch und bleibt stehen; mit dem Blättern wechseln Werkzeug, Kontextleiste, Video und Farbe. Rechts am Fenster füllt sich ein sechsteiliger Balken. Bei Schritt 5 klappt sogar das Menü auf.
**Nimm davon:**
- Funktionsabschnitt als stehendes Programmfenster (`sticky`, etwa 0,8 Bildschirmhöhen Weg pro Schritt), Leisten bleiben, nur Auswahl, Bild und Text wechseln.
- Eine CSS-Variable `--akzent` pro Schritt, die sechs Stellen zugleich färbt.
- Handgezogener Pfeil als SVG-Pfad (2 px, runde Enden, leicht ungleichmässig) vom Bedienelement zum Ergebnis.
**Lass weg:** Den Hero: Regenbogenverlauf in der Schrift, zwei Menüzeilen übereinander, Countdown, Pille «Soft launch», Text quer über der Figur. Auch das Kartenkarussell der Stimmen ist Durchschnitt.
