# Exat – Schriftvorstellung als farbiges Plakatheft
**Warum es wirkt:** Der erste Schirm besteht aus einem Wort und einer Farbe. Das Wort ist so gross, dass es links und rechts genau an den 20-px-Rand stösst. Danach löst jede Farbe die nächste ab, die Schrift bleibt dieselbe.
**Erster Bildschirm:** Fläche orange. «Exat» 1400 px breit (97 vw), Höhe 366–882 px, also untere 57 % des Schirms, 20 px vom unteren Rand. Oben 35 % leer, nur eine Zeile mit 15-px-Text und zwei Strichen als Menü. Nichts ist angeschnitten. Der Blick hat nur ein Ziel.
**Schrift:** Exat 500 überall. 300 px / 0,94 / −0,07 em (Ziffern), 110 px / 0,9 / −0,02 em (Aussagen), 90 px / 1,0 / −0,04 em, Lauftext im Bild rund 15 px / 1,3. Kleintext ist eng gesetzt und mittelfett, nicht grau und dünn.
Frei: Archivo (variabel in Breite und Gewicht) 600 mit −0,05 em, für Kleintext Archivo 500 15 px.
**Farbe:** Hero Orange #ff6200 70 %, Papier #eeefeb 25 %. Danach Fast-Schwarz #1c1d1e (grösster Anteil der Seite), Gelb #ffce2e, Tiefblau #0000cb, Rosa #ff98fb, Waldgrün #1d7511. Immer nur zwei bis drei zusammen, immer flächig, nie Verlauf.
**Bildsprache:** Der Buchstabe ist das Bild. Konstruktionszeichnung eines S mit Kurvenpunkten und Koordinaten (d3), gestapelte Ziffern, ein M als Fläche, ein Raster aus Augenpunkten (d7). Einziges Foto: ein Schwarzweissporträt, 165 px breit. Alles in SVG machbar.
**Abfolge:** Orange Titel → dunkle Geschichte mit grossem Fliesstext und kleinem Porträt → blaues S neben kleinem grünen h → oranger Merksatz mit Pfeil → bildschirmfüllendes S-Raster → gelber Schrifttester → helles Plakatraster → Zeichensatz, Schnitte, Anwendungen.
**Bewegung:** Beim Laden kurze Folge kleiner Schriftplakate (ca. 130–300 px) auf #1c1d1e in der Mitte, dann schiebt sich die orange Fläche von unten herein.
**Nimm davon:**
1. Wort auf volle Breite: Schriftgrösse per Messung so setzen, dass `Breite = 100vw − 40px`, Grundlinie 24 px über der Unterkante, Rest leer lassen. Klappt mit 3–7 Buchstaben.
2. Plakatraster auf vier Spalten mit 20 px Fuge (335 / 335 / 690 px): eine Kachel 1×, eine 2×, dazwischen bewusst leere Zellen, Text nur 15 px daneben (d7).
3. Abschnitt = Strich (2 px, volle Breite) + Punkt + Wort in 15 px, dann 90 px Luft. Ersetzt Dachzeilen und Nummern.
**Lass weg:** 30 000 px Länge lohnt nur bei Schriftproben. Die Regler des Testers sind ohne Schrift als Produkt sinnlos.
