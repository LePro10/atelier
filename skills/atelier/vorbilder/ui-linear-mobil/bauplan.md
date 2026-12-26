# Linear Mobile – Eingang und Agentengespräch am Handy
**Warum es wirkt:** Helligkeit ist die Sortierung: genau ein Eintrag leuchtet, sechs sind abgedimmt. Agenten (Cursor, Codex) stehen als gleichwertige Absender neben Menschen.
**Aufbau:** Breite 402 px (Schätzung, 1 Bild-px ≈ 0.58 CSS-px). Titel + Aktionspille, Segment-Pillen 35 px hoch, Liste ohne Linien, Zeilentakt 70 px (dreizeilig 87 px). Avatar 42 px, Abzeichen 16 px. 7 Einträge sichtbar. Schwebende Leiste unten 56 px, getrennt davon ein runder Agentenknopf 56 px.
**Schrift:** Titel 24 px halbfett, Eintrag 16 px mittel, Zusatz 14.5 px. Frei: Inter.
**Farbe:** Grund #18181a, Blase #303030, Eingabefeld #202020, ungelesen Blau #1c92fc, Wischfläche #7985ff. Farbe insgesamt unter 5 %, ausser beim Wischen.
**Was steht wo und warum zuerst:** Tab «Priority 1» trennt Wichtiges vom Rest. Zeile 1 = worum es geht, Zeile 2 = wer was getan hat, Zeit am Ende. Rückfrage des Agenten steht wörtlich da («proceed with option 1 or option 2?»), man kann entscheiden, ohne zu öffnen.
**Zustände und Status:** Ungelesen = blauer Punkt + weisser Text. Gelesen = Text ca. 55 % Helligkeit, Avatar bleibt farbig. Im Gespräch: «Thinking…» mit wanderndem Lichtschimmer und darunter ein Satz, was gerade geprüft wird.
**Details:** Abzeichen am Avatar sagt die Ereignisart: Zitat, @, Haken, Puls, Code. Lange Zusatzzeilen laufen in den Grund aus statt mit Punkten zu enden. Frage trägt das Ticket als Chip mit Fortschrittskreis.
**Bewegung:** belegt: Wischgeste legt eine farbige Fläche mit Icon und Wort frei (ca. 130 px); Schimmer im Wort «Thinking».
**Nimm davon:**
1. Avatar 42 px + Abzeichen 16 px (2-px-Rand in Grundfarbe) statt Textetikett für Ereignisarten.
2. Schimmertext: Verlauf 90 Grad, `background-clip: text`, `background-position` in 1.6 s durchlaufen lassen, dazu ein konkreter Satz.
3. Eine gezogene Zeile im Mockup zeigen: beweist Bedienbarkeit und bringt die einzige Farbfläche.
**Lass weg:** Gelesene Texte sind knapp im Kontrast, mindestens 4.5:1 halten. Tastatur im zweiten Bild nicht nachbauen.
