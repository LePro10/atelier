# Immersive Garden – Studio-Portfolio als graue Gipswand
**Warum es wirkt:** Der Hintergrund ist kein Ton, sondern ein Material: eine Putzwand, aus der Pflanzen, Tiere und Tücher als Relief wachsen. Farbe gibt es nur in den Arbeiten, darum leuchten sie.
**Erster Bildschirm:** Nach dem Ladebild (hellgrau, eine Zeile: Logo, Satz, Zähler 0–100) liegt links oben ein vierzeiliger Satz (550 px breit, ab x 135), darunter ein Relief ca. 700 px breit, unten schiebt sich das erste Video trapezförmig gekippt herein (945 px breit, unten angeschnitten). Rechts oben nur «Menu» und Wappen, links unten «See all projects». Über 60 % der Fläche ist leere Wand. Blick: Satz → Relief → dunkles Video.
**Schrift:** PSTimes 400, gemessen 56/44/36/28 px (3,9 bis 1,9 vw), Zeile 1,1–1,2, Laufweite 0, Schwarz #030303; Bedienung HelveticaNeue 14 px. Frei: Newsreader (optische Grösse gross, 300–400, −0,02 em) plus Inter 14 px.
**Farbe:** Wand #bbbbbb–#c5c6c6 ca. 80 %, Schrift #030303 ca. 3 %, Ladebild #e8e8e8; alles andere kommt aus Projektbildern (Rostorange, Aquarellgrün, Himmelblau).
**Bildsprache:** Flaches Relief in Wandfarbe, Licht streifend von links oben, Ränder laufen in die Fläche aus. Selbst: Blender, Ebene plus eingesunkene Objekte (Pflanzen, Tuch) mit Remesh/Smooth verschmelzen, ein Material Grau Roughness 0,9 mit feinem Noise-Bump, Sonne 15–20° flach; als grosses Standbild mit weicher Maske setzen. Shader nicht nötig.
**Abfolge:** Satz links → Video mittig (933 px) → Ansatz zentriert, 36–44 px → Projekte: Querbild 680×375 links mit Text rechts, dann Hochbild 460×610 rechts, dann Querbild rechts und Hochbild links. Links/rechts und quer/hoch wechseln, das Motiv im Putz passt sich an (Vogel, Rose).
**Bewegung:** Wörter und Buchstaben blenden von links nach rechts von Hellgrau zu Schwarz ein (auftritt, d1). Videos kippen beim Hereinkommen leicht in die Perspektive.
**Nimm davon:**
1. Reliefwand statt Hintergrundfarbe: ein Render 2400 px breit in genau #bfbfbf, Kontrast höchstens ±15 % Helligkeit, Rand per mask-image: radial-gradient ausblenden, hinter den Inhalt legen.
2. Projektbilder überlappen das Relief, sodass Blätter und Federn am Bildrand hervorschauen (20–60 px).
3. Projekttext nur ein Satz in 36 px Serife, 330 px breit, neben dem Bild; Name und Art in 12 px weiss unten links im Bild.
**Lass weg:** Mauspunkt mit «Click to enable sound» quer über dem Relief; langes Ladebild mit Zähler (Handy hing nach dem Laden noch bei 58).
