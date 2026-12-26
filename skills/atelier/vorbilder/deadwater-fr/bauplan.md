# Deadwater – Webstudio, Name als Plakat, Arbeiten als Liste
**Warum es wirkt:** Ein Wort trägt den Schirm, ein kleiner Film daneben beweist die Arbeit. Beide liegen sich diagonal gegenüber, dazwischen bleibt es schwarz.
**Erster Bildschirm:** Wortmarke unten links, 1031 px breit (72vw), 323 px hoch (36 % der Höhe), Unterkante 24 px über dem Rand. Rechts daneben auf gleicher Grundlinie der Satz in 32 px, vier Zeilen, darüber «DEPUIS 2012» im Oval. Oben rechts ein 16:9-Film, 691×389 px (48vw, 21 % der Fläche). Oben links Menü als kleiner Kasten 289×56 px. Die Schrift bedeckt rund 18 %, der Rest ist leer. Diagonale von rechts oben nach links unten.
**Schrift:** Humane (sehr schmal, Versalien) 184/24 px, Zeilenhöhe 0.7, dazu Wortmarke gezeichnet. Inter 32 px, 300, Zeilenhöhe 1.25; Abschnittssätze etwa 40 px, 300; Text 16 px, 1.6; Menü 14 px. Frei: «League Gothic» oder «Six Caps» für die Liste, «Anton» für die Wortmarke.
**Farbe:** #111111 Grund (58–80 %), #CFCFCF Schrift statt Weiss, #616161 Nebentext, #FFFFFF nur für aktive Zeile und Kernsatz. Farbe kommt allein aus den Projektfilmen.
**Bildsprache:** Bildschirmfilme eigener Projekte, schnell geschnitten, randlos im Rahmen mit 6 px Ecken. Porträts vor dunkelgrünem Grund mit Seitenlicht. Selbst: 6–8 Ausschnitte zu je 1.5 s aneinanderhängen, stumm, als Schleife.
**Abfolge:** Plakat → Projektliste → Leistungen → Dienste als Textspalten → Auszeichnungen → Team. Ab der Liste gilt ein festes Schema: Marke links (x=24), Inhalt ab x=377.
**Bewegung:** Buchstaben steigen nacheinander von links nach rechts aus der Unterkante. Der Filmrahmen wächst dabei von ca. 90 % auf volle Grösse, das Menü öffnet sich aus einem Quadrat zur vollen Breite. Danach läuft der Film.
**Nimm davon:**
- Wortmarke steht auf dem unteren Rand, der Beschreibungssatz (32 px, 300) schliesst auf derselben Grundlinie rechts an und füllt die Restbreite.
- Projektliste als Tabelle: Name schmal in Versalien (Versalhöhe 57 px, Zeilenabstand 72 px), Art und Jahr in 14 px. Alle Namen #616161, nur die Zeile unter dem Zeiger weiss, dazu Vorschau 334×182 px rechts.
- Auftritt je Buchstabe: `translateY(100%)` auf 0, 60 ms Versatz, abgeschnitten durch den Bildschirmrand.
**Lass weg:** Leistungskarten mit Rand und Kreiszeichen (d2, d3) sind austauschbar, ebenso die lange Textspalte. Neben-Grau #616161 ist auf #111 zu schwach für Fliesstext.
