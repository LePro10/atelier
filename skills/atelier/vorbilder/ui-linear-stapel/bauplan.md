# Linear – Kette abhängiger Änderungen als Seitenleiste
**Warum es wirkt:** Eine Abhängigkeit wird als gebaute Kette gezeigt, von unten (main) nach oben (neu). Nur der aktuelle Schritt ist weiss, alles andere steht in Grau: Position und Fortschritt in einem Blick.
**Aufbau:** Spalte ca. 345 px breit, Inhalt 290 px (Schätzung, 1 Bild-px ≈ 0.5 CSS-px). Kopf 48 px. Drei Gruppen (Branch, Stack, Files) mit rund 40 px Abstand, ohne Karten und Linien. Kettenzeile 37 px, Knoten 16×16 px mit 5-px-Punkt, Verbindungsstrich 1×10 px. Sichtbar: 7 Zeilen.
**Schrift:** Inter 13 px überall, Hierarchie nur über Helligkeit. Mono für technische Namen (rideshare#2853, main). Frei: Inter + JetBrains Mono.
**Farbe:** Grund #0f1012 bis #17181a, Etikett «Current» #1d1d1f, Text weiss / ca. #9a9ba0 / ca. #5c5d62. Grün nur in den Punkten.
**Was steht wo und warum zuerst:** Zuerst die Entwarnung («Up to date with main branch»), dann die Kette, dann die Dateien. Wer nur wissen will, ob alles gut ist, liest eine Zeile.
**Zustände und Status:** Erledigt = grüner Punkt auf dunkelgrünem Quadrat, in Arbeit = derselbe Punkt gedimmt, offen = grau, Fundament = leerer Ring. Aktuell = weisser Text plus Etikett «Current».
**Details:** Nummern 4-3-2-1 in dunklerem Grau vor dem Titel. Diff-Zahlen stehen rechtsbündig an derselben Kante wie das Etikett.
**Nimm davon:**
1. Ablauf-Kette: 16-px-Knoten + kurzer Strich + Nummer + Titel, 36–38 px pro Schritt. Passt für Pipelines, Bestellungen, Freigaben, Onboarding.
2. Drei Graustufen statt drei Schriftgrössen; Weiss gehört genau einer Zeile.
3. Entwarnungszeile zuoberst: ein Icon, ein Satz, bevor Details kommen.
**Lass weg:** Den schwarzen Verlauf links (Werbeinszenierung). Das dunkelste Grau ist für kleine Schrift zu schwach, eine Stufe heller nehmen.
