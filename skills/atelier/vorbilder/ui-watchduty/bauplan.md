# Watch Duty – Waldbrandlage auf Karte und Blatt
**Warum es wirkt:** Eine Notlage-App, die sofort zwei Fragen beantwortet: wie nah ist es an meinem Haus, und wie frisch ist die Auskunft. Karte und Haus-Nadel stehen über allem.
**Aufbau:** Breite 402 px (Schätzung, 1 Bild-px ≈ 0.61 CSS-px). Kopf 120 px (mit Statuszeile), Karte 320 px, Blatt darunter mit Radius 18 px und Griff. Kartenknöpfe 55 px mit Wort darunter. Zwei Kennzahlen nebeneinander, 2 Knöpfe à 47 px, dann der Evakuierungsblock. Sichtbar: 1 Ereignis vollständig.
**Schrift:** Inter; Ereignis 20 px halbfett, Ort 16 px, Werte 16 px fett, Etiketten 14 px Versalien, Herkunft 12 px. Frei: Inter.
**Farbe:** Kopf Gelb #fbb92d, Warnblock Rosa #faecec mit Punkt #be3c3a, Umriss Feuer kräftig Rot. Flächen auf der Karte blass, Grenzen schwarz 2 px.
**Was steht wo und warum zuerst:** Name und Ort, Grösse und Eindämmung, dann «Active · Updated 5 minutes ago», dann Handlung, dann Anordnung. In echt gehörte die Anordnung über die Knöpfe.
**Zustände und Status:** Zonen sind doppelt codiert: Farbe plus Muster (Ausrufezeichen, Plus, Häuschen), also auch ohne Farbsehen lesbar. Aktualität ist fett gesetzt, Urheber und Startzeit stehen kleiner darunter.
**Details:** Prozentzeichen kleiner als die Zahl. Kartenknöpfe tragen Wörter (Layers, Legend, Radar). Flamme als grosse Marke mit Schatten, Haus als blaue Nadel mit Namen.
**Nimm davon:**
1. Frischezeile: Zustand fett + «Aktualisiert vor 5 Minuten» fett + Urheber/Startzeit in 12 px grau. In jede Ansicht mit laufenden Daten.
2. Muster zusätzlich zur Farbe: SVG-Pattern mit 6–8-px-Zeichen im 26-px-Raster auf Flächen mit 40–60 % Deckung.
3. Bezug zum Nutzer in der Ansicht verankern (mein Haus, mein Team, mein Auftrag) in einer Farbe, die sonst nicht vorkommt.
**Lass weg:** Gelber Kopf mit zentriertem Namen verbraucht viel Höhe; gilt nur, wenn die Marke Vertrauen stiften muss.
