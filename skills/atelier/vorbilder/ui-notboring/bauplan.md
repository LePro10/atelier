# Not Boring Weather – Wetter als Objekt und als Plakat
**Warum es wirkt:** Der Messwert wird Gegenstand: Regen fällt als Zylinder auf eine schwebende Insel, das Wasser steht so hoch, wie es regnet. Die Kacheln machen dasselbe mit Schrift: Zahl als Plakat.
**Aufbau:** Handy, Breite ca. 393–402 px (Schätzung, 1 Bild-px ≈ 0.44 CSS-px). Detailansicht: Objekt 275 px breit im oberen Drittel, 3 Datenzeilen à 22 px, Diagramm 236×79 px, Zeitregler, Umschalter Tag/Woche. Kacheln: 160×160 und 338×160 px, Radius 20 px, Abstand 19 px.
**Schrift:** drei Stimmen: breite fette Grotesk für Titel, Mono-Versalien 11–12 px für Daten, extrem schmale Ziffern bis ca. 95 px hoch. Frei: Familjen Grotesk, JetBrains Mono, Big Shoulders Display 900 oder Six Caps.
**Farbe:** Grau in Stufen (#191919, #363636, #bababa, #f7f7f7) plus zwei reine Töne: Blau #00baff = Wasser, Rot #ff0015 = Sonne. Farbe ist Bedeutung, sonst nichts.
**Was steht wo und warum zuerst:** Objekt (wie ist es?), dann Werte in Zeilen (wie viel?), dann Kurve (wann?). Kacheln: Zahl links oben gross, Ort klein daneben, Bild rechts.
**Zustände und Status:** Gewählter Wert = schwarze Vollpille über die ganze Zeile, die übrigen mit dünner Linie zwischen Name und Wert. Gewählte Stunde sitzt als schwarze Pille auf der Zeitachse. «GOOD» als Bildwort statt AQI-Skala.
**Details:** Jede Kachel anders gebaut: Kugel, Dreiertabelle, Tagesbalken mit Farbabschnitten, Wort, Mond. Zwei Kacheln sind weiss, die übrigen grau. Regler mit Rastpunkten je Stunde.
**Bewegung:** Tropfen in verschiedener Höhe und Spritzer belegen eine laufende Simulation; der Regler steuert Stunde und Szene.
**Nimm davon:**
1. Datenobjekt: ein 3D- oder SVG-Gegenstand, dessen Füllstand, Menge oder Tempo direkt am Wert hängt (Three.js oder Canvas, 12–20 Teilchen).
2. Kachelsatz mit wechselndem Innenleben auf gleichem Mass; eine von drei Kacheln umgekehrt eingefärbt.
3. Datenzeile mit Führungslinie: Name Mono 12 px, Linie, Wert rechts, 22-px-Takt; aktive Zeile als Vollpille.
**Lass weg:** Vier Schriften gehen nur mit so strenger Farbe. Schwebetext «Precip» in 3D ist Hausmarke.
