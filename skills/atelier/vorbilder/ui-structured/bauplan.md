# Structured – Tagesplan als farbige Kapselkette
**Warum es wirkt:** Zeit wird Länge: 15 Minuten sind ein Kreis, 30 Minuten eine Kapsel. Die Form trägt die Information, die Farbe unterscheidet nur die Lebensbereiche.
**Aufbau:** Handy, Bild ca. 7 Grad gekippt (Schätzung, 1 Bild-px ≈ 0.5 CSS-px). Kopf mit Datum 28 px fett, Wochenstreifen mit 7 Tagen, Blatt mit Griff. Kapselachse links 57 px breit; 15 min = 57 px hoch, 30 min = 81 px. Eintrag im Takt von ca. 80 px. Sichtbar: 5 Einträge, 3 Ganztägige, 7 Tage.
**Schrift:** Systemschrift; Titel 18 px halbfett, Zeit und Dauer 14 px grau darüber. Frei: Figtree.
**Farbe:** Weiss, Lachs #ff9995 als Hausfarbe (Datum, aktiver Tab, Plus-Knopf), dazu Blau #5686ac, Marine, Grün #84bf61, Pflaume. Alle leicht vergraut, deshalb vertragen sich fünf Farben.
**Was steht wo und warum zuerst:** Datum, Woche mit Vorschau, dann der Tag von oben nach unten. Die Dauer steht in Klammern hinter der Uhrzeit, man muss nie rechnen.
**Zustände und Status:** Offen = Ring in der Farbe des Eintrags, rechts am Rand mit 22 px. Heute = gefüllter Kreis im Wochenstreifen. Künftige Kapsel unten läuft schon ins Bild.
**Details:** Verbindungsstriche zwischen Kapseln gehen als Verlauf von einer Farbe in die nächste. Unter jedem Wochentag liegen Mini-Icons überlappend: Tagesinhalt in 40 px Breite.
**Nimm davon:**
1. Länge = Dauer: `height = 33px + 1.6px × Minuten` (so kommt man auf 57 und 81), Mindestmass = Kreis, Icon mittig.
2. Wochenstreifen mit überlappenden 10–12-px-Punkten je Eintrag als Belegungsanzeige.
3. Verlaufsstrich zwischen Stationen: 4 px breit, Farbe A nach B.
**Lass weg:** Kippung, Auszeichnungs-Lorbeer über der Leiste und Beschnitt links sind Werbebild. Bei mehr als 8 Einträgen pro Tag wird es lang.
