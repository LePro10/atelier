# Eduard Bodak – Portfolio aus einer Schrift und einem Pixelzeichen
**Warum es wirkt:** Drei Farben, eine Schrift, ein Ornament aus Quadraten – und das Ornament kommt überall wieder: als Zeichen, als Kartenrücken, als Seitenzähler. Strenge macht den Witz sichtbar.
**Erster Bildschirm:** Titel 90px (6.25vw), zwei Zeilen, mittig, klebt oben (y 25–200), so breit wie 46 % des Schirms. Darunter viel Creme mit einem 58px-Zeichen in Pink, dann Projektfläche 450×281 schwarz, die nächste ist unten angeschnitten. Vier Ecken mit 24px Rand besetzt: Menü, Sprache, Satz (24px), Ort. Der Blick fällt senkrecht: Titel, Pink, Projekt.
**Schrift:** eine Grotesk, 600, Zeilenhöhe 1, Laufweite −0.08em bei 90 und 160px, −0.07 bei 52, −0.05 bei 14–24. Dazu Mono 11px. Frei: Inter Tight 600 mit −0.05em (dort ist −0.08 zu eng) oder Schibsted Grotesk.
**Farbe:** #f9f4ec Creme (82 % im Hero), #000000 (10 % im Hero, danach 90 %), #ff46e6 Pink unter 1 %: nur Zeichen und Pfeil. Grau ist Creme mit 40 % Deckkraft.
**Bildsprache:** Aufnahmen eigener Arbeiten als laufende Videos, klein auf Schwarz mit 64px Rand, dadurch ein Format für alles. Ornament auf 7×7-Raster, an Kartenecken vierfach gespiegelt. Selbst: SVG aus rect-Elementen oder CSS-Grid; eine Ecke zeichnen, mit scale(-1,1) und scale(1,-1) spiegeln.
**Abfolge:** Creme: Titel + Projekte als senkrechter Stapel, Name und «Öffnen» 52px stehen links und rechts daneben · harter Schnitt auf Schwarz: Satz 52px, aktive Wörter hell · Leistungen als Spielkarten 321×396, Radius 20 · Riesensatz 160px, versetzt mit Mono-Wörtern in den Lücken · Fuss mit einem Bild 280×280.
**Bewegung:** Titel erscheint gross in der Mitte (Wörter kommen nacheinander), schrumpft und fährt nach oben, danach Projekt von unten, Ecken zuletzt. Zeichen zerfällt in Quadrate und setzt sich neu (h0). Karten drehen sich vom Rücken nach vorn, die seitlichen um etwa 30° gekippt.
**Nimm davon:**
- Ein Zeichen auf 7×7-Raster in 3 Varianten, eingesetzt in 58px (Hero), 24px (Kartenecken), 12px (Zähler).
- Auftritt: Titel in 135px mittig, dann (z. B. nach 600ms) auf 90px schrumpfen und an den oberen Rand fahren; so ist der Titel selbst der Ladeschirm.
- Schlusssatz 11vw, jede Zeile mit eigener Startkante (415, 250, 355, 429px bei 1440), kleine Mono-Wörter in den Löchern.
**Lass weg:** Leistungen erst nach Scrollen lesbar, zwei Karten bleiben lange verdeckt. Schwarzer Fuss über mehrere Schirme fast leer.
