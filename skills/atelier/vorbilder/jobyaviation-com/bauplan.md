# Joby – elektrisches Lufttaxi, erzählt aus der Kabine
**Warum es wirkt:** Gezeigt wird nicht das Fluggerät, sondern der Blick, den man als Fahrgast hat. Man sitzt schon drin, bevor ein Wort erklärt wird; das Produkt kommt erst Bildschirme später von aussen.
**Erster Bildschirm:** Bild 1440×800 px (89 % der Höhe), unten beide Ecken mit 144 px (10vw) gerundet wie ein Kabinenfenster; darunter ein 100-px-Streifen Vollblau mit einer 14-px-Zeile. Zwei Drittel des Bildes sind fast schwarz, das Fenster ist die einzige Lichtfläche (ca. 25 %), Profil der Person links davor. Titel zentriert unten, zwei kurze Sätze. Oben nur Menüstriche, Logo, ein Link.
**Schrift:** jobyDisplay 80 px (5,6vw) Gewicht 550, Zeile 1.0, -0.03em; einmal später 142.5 px (9,9vw). Text jobyText 14–18 px/450/1.4, Begleitsatz ca. 21 px (geschätzt). Frei: Figtree 600, -0.03em.
**Farbe:** Fotodunkel #090201 66 %, Himmelslicht #F8D6AD ca. 10 %, Blau #007AE5 11 % (weiter unten als ganze Flächen), Creme #F5F4DF statt Weiss, selten Orange #EB6110.
**Bildsprache:** Gegenlicht bei tiefer Sonne, Person nur als Kante, Stadt im Dunst; danach helles Rosagrau, Flügel extrem nah und angeschnitten, Propeller verwischt. Selbst machen: Fotosuche «passenger window silhouette golden hour», Tiefen auf fast Schwarz ziehen, Lichter Richtung Pfirsich; oder Blender: dunkler Innenraum, Fensteröffnung, Himmel-Panorama als einzige Lichtquelle.
**Abfolge:** 12 Bildschirme Film am Scroll (innen → Flügel nah → ganzes Gerät klein im Himmel) → Vollblau mit Riesensatz → Bildreihen → cremefarbene Teile. Pro Bildschirm nur ein Satz.
**Bewegung:** Laden: Logo zeichnet sich als eine Linie auf Vollblau. Beim Scrollen wächst das gerundete Bild auf volle Fläche, die Kamera rückt zum Fenster, die Stadt zieht vorbei; der Text bleibt fest unten links, ein 1-px-Strich daneben füllt sich als Fortschritt.
**Nimm davon:**
1. Hero-Bild 89vh hoch, border-radius 0 0 10vw 10vw, darunter Markenfarbe als Boden; beim Scrollen Radius auf 0 und Höhe auf 100vh.
2. Begleittext immer am selben Ort: links 64 px, unten 40 px, max. 340 px breit, 3 Zeilen, daneben 1 px × 75 px Fortschrittsstrich. Nur das Bild wechselt.
3. Nutzen vor Produkt: Bild 1 zeigt den Moment des Kunden, erst Bild 3 das Ding, und dann klein (ca. 28 % der Breite) in viel leerem Himmel.
**Lass weg:** 10 800 px für eine Szene trägt nur mit echtem Film. Cremetext auf hellem Himmel (d7) ist zu schwach im Kontrast.
