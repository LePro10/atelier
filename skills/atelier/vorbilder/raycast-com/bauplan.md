# Raycast – Mac-Starter, rote Strahlen auf Fast-Schwarz
**Warum es wirkt:** Das Logo (rote Schrägstreifen) wird auf Schirmgrösse gezogen und zu Licht. Deshalb wirkt der Hintergrund eigen und nicht wie ein beliebiger Verlauf.
**Erster Bildschirm:** Rund sechs Streifen, ca. 48° geneigt, in der Mitte breit und voll rot, nach aussen zu Haarlinien verjüngt; Diagonale von oben rechts nach unten links über ca. 60 % der Breite. Rand 80 % fast schwarz. Titel 64 px zweizeilig mittig auf dem hellsten Teil, Satz 18 px, Knopf 175×36 px, Meldung 282×70 px. Blick: rote Mitte, Titel, Knopf.
**Schrift:** Inter 600, 64 px / 1.0 / −0.02em. Abschnitte bewusst klein: 20 px / 500, erste Zeile weiss, zweite #6a6b6c. Text 18 px / 1.5 / +0.01em. Mono 12–13 px für Nebensachen. Alles frei verfügbar (Inter, JetBrains Mono).
**Farbe:** #07080a ca. 81 %, Rot #d4152b / #ab0817 / #940813 zusammen ca. 8 %, Kanten mit kaltem Blau, Weiss für Titel, Knopf #e6e6e6.
**Bildsprache:** Shader statt Bild. Jeder Streifen hat auf einer Seite eine harte Kante, auf der anderen zerfällt er in grobes Korn mit blauem Saum. Selbst: Fragment-Shader, UV um 48° drehen, fract() für Streifen, Breite per Gauss vom Zentrum, weiche Seite mit Rauschen schwellen (step(noise, alpha)) statt mit Deckkraft.
**Abfolge:** Hero → nachgebauter Mac-Bildschirm mit bedienbarem Dock, das Rot schimmert unscharf dahinter → Tastatur, deren Tasten die Vorteile tragen → Erweiterungen als Karten (d4) → KI-Fenster → Stimmen.
**Bewegung:** Titel zuerst, dann Knopf und Leiste, dann wachsen die Streifen aus dünnen Splittern. An der Meldungskarte läuft ein Lichtpunkt um den Rand.
**Nimm davon:**
1. Logo als Licht: eine Linie oder ein Winkel aus dem Zeichen, auf 60 % der Breite skaliert, mit Korn statt Weichzeichner aufgelöst.
2. Karten mit eigener Welt (d4): 360×536 px, je eine Farbe aus dem Inhalt (Musik grün, Übersetzung blau) und eine Zeichnung, die den Nutzen zeigt: «Omelett» in 14 Sprachen, Status als vier Leuchtkreise. Keine Symbole im Kästchen.
3. Vorteile in eine passende Form legen: Tastatur für ein Tastaturprogramm, Zellen 178–208×110 px, die übrigen Tasten kaum sichtbar.
**Lass weg:** Schwarz, zentriert, Inter, Kapselkarten: tausendfach kopiert und ohne den Shader austauschbar. Unterhalb viele leere dunkle Schirme.
