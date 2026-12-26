# Poolside – KI-Modelle, gezeichnet wie ein Handbuch
**Warum es wirkt:** Fast alles ist cremefarbenes Papier mit feinen grauen Linien; ein Blauviolett taucht nur an winzigen Stellen auf. Schrift bleibt klein (32 px ist das Maximum). Die Seite traut sich, leise zu sein, und bekommt ihre Eigenart aus Zeichnungen statt aus Grösse.
**Erster Bildschirm:** Navigation senkrecht links (80–240 px, sechs Zeilen à 33 px), bleibt beim Scrollen stehen. Inhalt ab 240 px, 1120 px breit. Titel zweizeilig ab 21 % Höhe, 605 px breit, mit zwei Modell-Marken mitten im Satz. Knopf rechts auf der Höhe der zweiten Zeile. Darunter ein Terminal (1040×440 px) auf einem gewebeartigen grauen Feld (1120×520 px), 40 px Rand ringsum. Oben und unten viel Luft.
**Schrift:** Untitled Sans 400 überall: 32 px / 1,3 / −0,04 em, 24 px / 1,5 / −0,03 em, 16 px, 15 px. Terminal JetBrains Mono 12 px / 1,75. Kein einziger fetter Titel.
Frei: Hanken Grotesk 400 mit −0,03 em, JetBrains Mono.
**Farbe:** Papier #fbfaf6 90 %, Kachel #f7f6ef, Linien und Raster #d7d6d1 4 %, Grautext #6f6d69, Schwarz für Text, Blauviolett #4337ff unter 2 %, Magenta #b400ff nur für ein Modell.
**Bildsprache:** Strichzeichnungen mit 1 px in Hellgrau: Höhenlinien mit blauen Quadraten, Sonnenschirm am Beckenrand mit feiner Körnung, Puzzleteile in Isometrie (d3), Würfel, die über ein Kästchenfeld rollen (d1). Motiv Schirm und Becken kommt aus dem Namen. Selbst machen: Blender mit Freestyle-Linien und Körnung, oder SVG und three.js mit Kantenlinien.
**Abfolge:** Satz plus Terminal → zwei Modellkarten → ein breiter Artikel über drei kleinen → drei hohe Bildkarten → Schriftzug aus waagrechten Linien über die ganze Inhaltsbreite (d5). Jeder Abschnitt beginnt mit einem Satz in 24 px, halb schwarz, halb grau.
**Bewegung:** Im Terminal wird ein Auftrag Buchstabe für Buchstabe getippt, dann «Working…». Würfel stehen in den Karten in Kippbewegung.
**Nimm davon:**
1. Abschnittstitel als ganzer Satz: 24 px, das Wichtige schwarz, der Rest #6f6d69. Ersetzt Dachzeile, Titel und Untertitel.
2. Produktmarke im Fliesstext: Pille 56×28 px, linke Hälfte gefüllt («XS»), rechte nur Rand («2.1»), Ecken 5 px; je Produkt eine Farbe, überall gleich.
3. Schlusslogo nur aus Linien: Wortmarke als Maske über `repeating-linear-gradient` (2 px Linie #d7d6d1, 6 px Abstand), 1120 px breit, unten bündig.
**Lass weg:** Drei Artikelkarten ohne Bild sind Standard. Grauer Text auf Creme ist grenzwertig hell. Ohne die Zeichnungen bliebe ein leeres Raster.
