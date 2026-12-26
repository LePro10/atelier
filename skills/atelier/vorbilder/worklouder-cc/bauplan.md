# Work Louder – Tastaturen, jede in eigener Kulisse
**Warum es wirkt:** Schwarze Seite, darin abgerundete Bühnen mit 10 px Rand. Auf jeder Bühne schwebt genau ein Gerät in einer eigenen Lichtstimmung, Titel, Zusatz und Kaufknopf sitzen immer an derselben Stelle.
**Erster Bildschirm:** Bühne 1420×880 px, Ecken ca. 20 px, Verlauf Himmelblau zu fast Weiss mit angeschnittenen Wolken links oben und rechts unten. Zwei gekippte Geräte überlappen sich auf der Diagonale: 720 px breit (50vw), 525 px hoch, ca. 25 % der Fläche. Titel 56 px links oben, Zusatz 19 px rechtsbündig rechts oben, Kaufpille 316×55 px unten mittig. Die Mitte gehört nur dem Produkt.
**Schrift:** HK Nova Medium 56 px (3.9vw), 500, Zeilenhöhe 1.1, −0.03em; Laufband HK Nova Bold 136 px, −0.06em, und 88 px, −0.09em; Text 19/16 px. Frei: «Outfit» 500/700 oder «Urbanist».
**Farbe:** #000000 Rahmen, Himmel #89C8FE → #D1E6FB → #F5F5F5, Folgebühnen Grau #E0E0E0 → #2A2A2A und Tiefblau → Schwarz. #EEFF00 nur für Warenkorb und Knöpfe (unter 2 %), #065BFF einmal im Fuss.
**Bildsprache:** Saubere 3D-Render, freigestellt, 15–30° gekippt, weiches Studiolicht, bunte Tasten als einzige Farbe. Varianten: gestapelt, Explosionsansicht mit Schrauben, gerollte Matte. Selbst: Blender, drei Lichtflächen, Film transparent, je Produkt eine andere Pose; Wolken als freigestellte Fotos.
**Abfolge:** Himmel mit zwei Farben → Laufband 136 px → Vollbühne Grau → Vollbühne Blau-Schwarz → zwei halbe Bühnen → Laufband → Bühne mit gelbem Bogen und schrägen Karten → Fuss, in dem Logoteile und Pillen auf dem Laufband liegen.
**Bewegung:** Hero steht beim Laden. Laufbänder laufen (d5 bis d7 verschoben). Titel erscheinen wortweise mit Verlauf in der Deckkraft (d2). Ob die Geräte schweben, ist nicht belegt.
**Nimm davon:**
- Bühnensystem: `body` schwarz, Abschnitte `margin:10px; border-radius:20px`, je Bühne ein senkrechter Verlauf; feste Plätze: Titel links oben, Zusatz rechts oben, Pille unten mittig.
- Kaufpille: halbdurchsichtige graue Hülle mit Produktname, darin gelber Knopf «buy now →». Name und Handlung in einem Element.
- Zwei Farbvarianten überlappend auf der Diagonale zeigen, dazu Umschalter mit Farbpunkt und Namen.
**Lass weg:** Weisse Schrift auf hellgrauem Verlauf (d3) und hellblauem Himmel ist deutlich zu schwach; Verlauf oben abdunkeln oder dunkle Schrift nehmen.
