# The Symphony of Vines – Weingut als Filmtitel
**Warum es wirkt:** Ein einziges Bild wie die Titelkarte eines Films: Gegenlicht hinter einem Tor, Schrift im hellsten Teil des Himmels. Ein Ort, eine Tageszeit, eine Einladung zum Eintreten.
**Erster Bildschirm:** Dunkle Mauer mit geschwungener Krone füllt rechts zwei Drittel, das leuchtende Tor (530×510 px, 21 % der Fläche) ist unten angeschnitten. Titelblock 600 px breit (41vw), Mitte bei 29 % der Breite, überlappt die Mauerkante. Links unten läuft das Bild in Schwarz aus. Der Blick springt zwischen Titel und Tor, beide gleich hell. Oben nur Name und zwei Kreise, unten 24-px-Satz und Knopf.
**Schrift:** Palace 150 px (10.4vw), 400, Zeilenhöhe 0.8, −0.03em, Versalien; «The» in PalaceItalic 105 px, −0.04em, sitzt mittig über der Zeile und berührt sie fast; Satz Bellefair 24 px, 1.1. Frei: Bellefair ist frei; Titel «Forum» oder «Cormorant Garamond» 400, «The» in Cormorant kursiv.
**Farbe:** Nur ein Ton von Licht nach Schwarz: #F4D4AB Himmel, #CBAD8B Tor, #776853 und #504436 Mauer, #000000 Ecke unten links. Schrift #FFF9E7, Linien Kupfer #9C6E49.
**Bildsprache:** 3D-Szene, die wie altes Filmmaterial aussieht: Korn, Farbsäume an den Rändern, Randabdunklung, Staub in der Luft, Lichtstreifen über der Mauer. In Blender: Torflügel als flache Kurven, Mauer als Silhouette, warme Lichtfläche dahinter, Volumenstreuung 0.02; Korn und Farbsaum danach im Compositor oder als Shader.
**Abfolge:** Nur ein Schirm gesehen, der Rest liegt hinter «Enter experience».
**Bewegung:** Titel ist je nach Aufnahme rechts noch unscharf (d0 nur das letzte S), die Schärfe wandert also von links nach rechts. Staub und Kamera bewegen sich leicht zwischen den Bildern. Auslöser nicht belegt.
**Nimm davon:**
- Titel in das hellste Feld des Bildes setzen und eine dunkle Kante überlappen lassen; Text bleibt hell, Bild unten links auf #000 auslaufen lassen, dort stehen Satz und Knopf.
- Artikel klein und kursiv (70 % des Titelgrads) mittig über Versalien mit Zeilenhöhe 0.8: ergibt sofort eine Titelkarte.
- Schärfe als Auftritt: Kopie des Titels mit `blur(10px)` darunter, scharfe Fassung mit weicher `mask-image`-Kante in 1.5 s von links nach rechts.
**Lass weg:** Eintrittsknopf vor dem Inhalt ist für normale Betriebe eine Hürde; stattdessen direkt weiterscrollen lassen. Kleinschrift mit 9 px ist zu klein.
