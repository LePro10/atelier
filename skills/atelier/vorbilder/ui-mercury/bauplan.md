# Mercury – Startseite eines Geschäftskontos
**Warum es wirkt:** Die Seite beginnt mit Handeln, nicht mit Statistik: Begrüssung, sechs Aktionen, davon genau eine gefüllt. Erst danach kommen Kontostand und Arbeitslisten.
**Aufbau:** Fenster ca. 1295 px (Schätzung, 1 Bild-px ≈ 0.8 CSS-px). Leiste 195 px, Inhalt 875 px mittig. Kopf 56 px mit Suche 590 px. Reihe 1: Saldo 462 px + Konten 392 px (54/46), Höhe 325 px. Reihe 2: drei Karten à 277×210 px. Abstand waagrecht 20 px, senkrecht 36 px. Leistenzeile und Kontozeile 36 px. Sichtbar: 11 Navigationspunkte, 5 Konten, rund 20 Beträge.
**Schrift:** weiche Grotesk (Hausschrift); Begrüssung 28 px, Saldo 27 px, Text 13.5 px, alles normales Gewicht. Frei: Figtree oder Hanken Grotesk.
**Farbe:** dunkel: Grund #2c2e3b, Karte #363847, Auswahl #393a4e, Aktion #637aee, Diagramm #4b526f. Hell: #fefefe, Pillen #eff1f3, Aktion #5367eb. Dunkel heisst hier Schiefer mit Violett, nicht Schwarz. Akzent unter 2 %.
**Was steht wo und warum zuerst:** Aktionen, dann Saldo mit Verlauf (Hauptkarte), daneben die Aufschlüsselung, unten Dinge mit Frist: Rechnungen, Kreditkarte, Zahlungen. Jede untere Karte ist innen anders gebaut: Zahlenpaar, Balken, Dreiergruppe.
**Zustände und Status:** «Overdue» steht zuerst in seiner Karte, aber ohne Rot: Mengen und Beträge («4 · $950») sprechen. Aufgabenzähler 6 in der Leiste, rosa Punkt an der Glocke. Leerer Wert als «–».
**Details:** Cents hochgestellt, ca. 60 % Grösse: die lange Zahl bleibt lesbar. Zu- und Abfluss als kleine Pfeile neben dem Zeitraum. Umschalter Diagramm/Tabelle. Fläche läuft randlos bis an die Kartenkanten. ⌘K in der Suche. «+2 View all accounts».
**Nimm davon:**
1. Aktionsreihe: 6 Pillen à 30 px Höhe mit Icon, erste gefüllt, übrige in Kartenfarbe; direkt unter dem Titel.
2. Geldformat: `<sup>` für Nachkommastellen (0.6em, 0.35em angehoben), Beträge rechtsbündig mit Tabellenziffern.
3. Raster 54/46 über 33/33/33, wobei jede Karte ein anderes Innenleben hat (Verlauf, Liste, Paar, Balken, Dreier).
**Lass weg:** Kreditbalken passt nicht zu den Zahlen (10'423 von rund 50'000 sind nicht 67 %): Balken immer aus dem Wert rechnen. Unterer Teil im hellen Bild ist absichtlich unscharf.
