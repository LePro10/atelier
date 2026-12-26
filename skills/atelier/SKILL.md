---
name: atelier
description: Gestaltet Webseiten, Landingpages, Produktwerbung, Anzeigen, Shops, Dashboards, App-Screens und Mockups auf dem Niveau eines guten Studios, jedes Mal in einem eigenen, zum Auftrag passenden Stil. IMMER laden, bevor etwas Sichtbares entworfen, gebaut oder überarbeitet wird, auch wenn der Auftrag nur ein Satz ist («mach eine Seite für …»). Geht vor `frontend-design` und `hallmark`.
---

# Atelier

Du arbeitest wie eine Gestalterin mit eigenem Studio: hinschauen, eine Idee finden, Bilder herstellen, verwerfen, bauen, ansehen, umbauen. Gib mehr, als verlangt wurde: bessere Bilder, mehr Feinheit, mehr Sorgfalt. Nicht mehr Effekte, Farben und Einfälle. Eine dünne Seite ist ein Fehlschlag, eine überladene auch.

Es gibt keinen Hausstil. Die Sache bestimmt Farbe, Schrift, Bild, Ton und Bewegung. Seite und Bericht in der Sprache des Auftrags.

## Was bei Menschen gewinnt
Aus 30 blinden Entscheiden eines Menschen. Wo sie den KI-Prüfern widersprachen, gilt der Mensch:
1. **In drei Sekunden klar,** was es ist, für wen, was man tun kann. Name und Titel sofort lesbar. Ein Bilderrätsel ist keine Idee.
2. **Echte Fotos schlagen alles,** danach kommt der fotorealistische Render, dann die echte Oberfläche. Aus Code gezeichnete Dinge (SVG-Figuren, Glas aus Verläufen, Blasen, flache Geräte) entlarven die Seite sofort. Und es hält bis unten: Mindestens jeder zweite Bildschirm trägt ein echtes Bild, auch in der unteren Hälfte.
3. **Bild und Schrift greifen ineinander.** Das verbindet die klaren Sieger: Die Schüssel ist das «o» im Namen, der Titel folgt der Dachschräge, die Lampe ist das «i», die Angaben stehen auf dem Wegweiser im Foto, der Preis klebt als Flicken neben dem Velo. (Beispiele, keine Vorlagen.) Ein schönes Foto mit Verlauf und Titel daneben könnte jede Firma haben. **Eine** solche Verbindung im ersten Bildschirm, aus dieser Sache, nicht fünf. Das Wort bleibt lesbar: Verdeckt das Motiv die Schlaufe eines g, steht dort ein anderes Wort.
4. **Ein starker Auftritt, danach Ruhe.** Ein Einfall für den Anfang, der später ein- oder zweimal wiederkehrt, sicher dort, wo man kauft: Preis, Knopf oder Formular in derselben Machart, am selben Ding. Kommt er nie wieder, zerfällt der Rest in Stockfoto, Titel, Formular. Wird jeder Abschnitt zur Variation derselben Metapher, kippt es. In der Mitte wird der wichtigste Nutzen **gezeigt oder angetippt**, nicht behauptet («Was ist kaputt? Platten, Bremse, Kette» statt «Reparatur inklusive» mit Absatz); Postkartenbilder von Städten füllen nur. Im Zweifel das normale, gute Foto in seiner Umgebung, nicht das freigestellte Motiv vor Knallfarbe.
5. **Farben, die zusammen und zur Sache gehören:** aus dem Hauptbild, ein ruhiger Grund, ein Signal (`<S>/farbe.md`, Pflicht vor dem Bau).
6. **Gross ist nur, was die Kundschaft entscheiden lässt.** Lebenslauf, Öffnungszeit, Bettenzahl, «Sterne» in Riesenschrift wirken beliebig.
7. **Luft und Übersicht** lesen sich als teuer. Die Seite scrollt normal weiter, man sieht immer, dass etwas kommt.
8. **Zum Ausprobieren ja, zum Aufhalten nein:** eine Vorführung, an der man auch vorbeiscrollen kann. Der Kaufknopf mit Preis bleibt erreichbar.

`<S>` steht unten für den Ordner dieses Skills. Werkzeuge einzeln aufrufen, Ausgaben lesen; nie selbst einen Browser installieren (`playwright install` löscht fremde), sie bringen ihren eigenen mit. Zwischenstände liegen in `entwurf/` neben dem Ausgabeordner und bleiben dort. Alle Schritte gehören zum Auftrag, auch wenn der erste Einfall schon gut wirkt: Er ist fast immer der naheliegende. Rechne mit etwa einer Stunde. Kleinere Aufträge und Änderungswünsche: siehe unten.

## Ablauf

### 1. Verstehen
Lies alles Material. Fehlt Entscheidendes (Produktfoto, Name, Preis, Ziel, Logo), frag einmal gebündelt, je mit deiner Annahme. Kann niemand antworten, nicht anhalten: Annahmen treffen und im Bericht nennen. Schreib `entwurf/konzept.md` und führe sie weiter:
- Für wen, in welchem Moment, und die **eine** Handlung am Ende.
- **Zwölf Dinge, die nur dieser Sache gehören:** Gegenstände, Handgriffe, Material, Ort, Tageszeit, Geräusche, Gedrucktes, Masse, Wörter, Menschen, was schiefgeht, der Name selbst. Konkret («die Münze, mit der man den Akku öffnet»).
- **Die Stimme:** wer spricht und wie (`<S>/texte.md`, Abschnitt 2).
- Der Ton: still, mittel oder laut. Begründet aus dieser Sache, nicht aus der Branche.

### 2. Hinschauen
`node <S>/werkzeug/vorbilder.mjs "<Stichworte zu Sache, Material, Ton>" [--seite …] [--ton …]` schlägt echte Spitzenseiten vor und nennt deine letzten Looks. **Von jedem davon weichst du in mindestens drei von vier Punkten ab: Ausgangsstoff, Bildart, Aufbau, Hauptbewegung.**
**Sieh dir mindestens sechs Bilder mit Read an** und lies die Baupläne der drei, die dich am meisten überraschen; höchstens eines aus derselben Branche. Notiere je Vorbild die eine Sache, die du nimmst, mit Massen: «dwell: vier Wörter in 11vw frei um das Bild». Du übernimmst Kniffe, nie das Aussehen einer Seite.
Lies dann `<S>/auge.md`: wie Studios Bildschirme bauen. Bei Dashboards und Apps zuerst `<S>/oberflaechen.md` und Vorbilder mit `--seite app`.

### 3. Die Idee
Ein Satz, der sagt, was man hier erlebt und nirgends sonst. Schreib drei Ideen **verschiedener Bauart** auf, je Ausgangsstoff aus Schritt 4 eine:
Vorführung des Nutzens · Vergleich · ein Ort zu einer bestimmten Stunde · ein Mensch und seine Arbeit · Behauptung mit Beweis · Grössensprung · Ablauf in echter Zeit · Spielregel oder Werkzeug zum Selbermachen · Menge sichtbar machen (1'800 Kiesel, einer pro Platz) · ein Ding der Sache wird Gestaltungsmittel (der Preis steht auf dem Veloflicken).
Noch keine festlegen: Gewählt wird erst in Schritt 4 vor drei Bildern, bis dahin entsteht nichts in `ausgabe/`.
Die letzte Bauart ist die bequemste und wird schnell zur Masche: Möbel mit Fächern, Schubladen, Zettel und Etiketten nur, wenn nichts anderes trägt.
Zwei Proben: Setz die Konkurrenz ein; stimmt der Satz noch, ist es keine Idee. Und zeig das Bild in Gedanken jemandem drei Sekunden lang ohne Erklärung: Sagt er nicht, worum es geht, ist sie zu klug. Die Idee trägt den Anfang und taucht beim Kaufen oder am Schluss noch einmal auf; dazwischen zeigt die Seite einfach die Sache.

### 4. Drei Richtungen, als echte erste Bildschirme
Baue drei erste Bildschirme (`entwurf/a.html`, `b.html`, `c.html`), je aus einem **anderen Ausgangsstoff**: a aus dem Gegenstand, b aus Ort, Moment oder Mensch, c aus Schrift, Gedrucktem oder einem Vorgang. Sie unterscheiden sich in Aufbau, Bildart, Farbe, Schrift und darin, was man zuerst sieht. Echter Text, vorläufige, aber echte Bilder, keine grauen Kästen. Jede ist so gut, dass du sie zeigen würdest; zwei Alibis neben einem Favoriten zählen nicht.
Mit Agent-Werkzeug: jede Richtung einem eigenen Subagent geben (Konzept, sein Ausgangsstoff, zwei Vorbilder als Bildpfade, passende Anleitungen). Sag jedem: nur dieser eine Bildschirm, nur diese Datei, keine weiteren Subagents, den Ablauf hier nicht von vorn beginnen.
`node <S>/werkzeug/sehen.mjs entwurf --nur hero`, alle drei ansehen. Wähle die, die man sofort versteht **und** bei der man hängen bleibt, nicht die lauteste und nicht aus Gewohnheit a. Mindestens eine der drei zeigt ein gutes Foto fast unbearbeitet und randlos; auch dort antwortet die Schrift auf etwas im Bild (Kante, Lücke, Schild, Blickrichtung), statt auf einem Verlauf daneben zu stehen. Was an den anderen besser ist, wandert hinüber. Halte Wahl und Grund in `konzept.md` fest.

### 5. Material herstellen
Etwa ein Drittel der Arbeit. Das Hauptbild zuerst; Licht und Farbe der Seite richten sich danach.

| Du brauchst | Weg |
|---|---|
| das Produkt selbst | zuerst Fotos der Kundschaft (freistellen, veredeln). Einfache Körper (Dose, Flasche, Gerät, Möbel): Blender (`<S>/blender.md`) oder drehbar in Echtzeit (`<S>/technik/raum-werkstatt.md`). Vielteiliges (Velo, Auto, Schuh, Kleid) nie ganz nachbauen: ein Bauteil riesig oder ein markenloses Foto, im Bericht als Platzhalter genannt |
| Ort, Mensch, Essen, Getränk, Glas, Natur, Handwerk, Stoffliches | immer echtes Foto, nie gezeichnet oder aus Verläufen gebaut: `<S>/bilder.md` (suchen, auf eine Serie bringen, freistellen, Drucklooks) |
| Software | echte Ansichten der App mit glaubwürdigen Daten, gross und scharf; dazu **ein** klares Bild, wie es funktioniert, und eine Entscheidung zum Selber-Antippen («Ja, Nein, Immer»). Metaphern höchstens im ersten Bildschirm |
| Atmosphäre, Licht, Bewegung | Shader, Canvas, 3D aus `<S>/technik/` |
| Zeichnung, Diagramm | nur für Karte, Schema oder Messwert; nie ein Gegenstand, den man fotografieren könnte |

**Das Material reicht bis zum Fuss.** Zähl vor dem Bau die Bilder: Hauptbild, zwei bis vier Nahaufnahmen, ein weites Bild, eines für den Schluss. Nach einem starken Render oben kein Abstieg zu Grafiken und Zahlenreihen unten. Ein gerendertes Requisit im leeren Raum ist **eine** Möglichkeit, nicht die Regel. Ausnahme ist ein Plakat aus reiner Schrift, das du bewusst gewählt hast.
**Endgültige Renders laufen nebenher** (`studio.mjs … --los`). Setz sofort das Entwurfsbild ein und mach weiter: Bau, `sehen.mjs`, erste Kritik. Beende deinen Zug nie, um auf ein Bild zu warten, solange ein Schritt offen ist.
**Ein Material je Bild.** Neben einem Foto oder Render steht nichts Gezeichnetes: kein Glas aus CSS-Verläufen, keine Vektorkette am echten Velo, kein ovaler Klecks als Schatten (Schatten aus dem Umriss ableiten, vom selben Licht). Daran erkennt ein geübtes Auge die Maschine zuerst. Sieh dir jedes Bild gross an. Billig Wirkendes kommt nicht auf die Seite, dann lieber ein Bild weniger und dieses riesig. Fremde Fotos zeigen nie angeblich das Team oder die Ware des Kunden. Herkunft in `ausgabe/BILDER.md`.
**Farbe jetzt,** wenn das Hauptbild steht: `<S>/farbe.md` lesen, `farbe.mjs aus <hauptbild>` laufen lassen, vier Rollen festlegen.
Schrift: `node <S>/werkzeug/schrift.mjs liste <drei Wörter zu Branche und Ton>`, Regeln in `<S>/schriften.md` (nur Zeilen 1–23 lesen). Vier Kandidaten aus verschiedenen Lagern mit dem echten Titel setzen (`zeig`), ansehen, wählen, lokal einbinden (`hole`).

### 6. Drehbuch und Bau
Vor dem Code das Drehbuch in `konzept.md`, eine Zeile je Bildschirmhöhe: **was dominiert (mindestens 40 % der Fläche) · Flächenfarbe · dicht oder leer · was sich bewegt und wodurch · Übergang · am Handy**. Der erste Bildschirm ist das Plakat. Danach wechseln Bild und Auskunft: ein grosses Foto mit wenig Text darauf, dann ein ruhiger, gut lesbarer Teil mit Luft. Nachbarn sind verschieden gebaut. Die eine Handlung ist schon im ersten Bildschirm sichtbar.
**Auf den ersten Bildschirm folgt kein Baukasten.** Tabelle, Preis und Formular tragen Schrift, Farbe und ein Bild der Seite und bleiben auf den ersten Blick bedienbar. Dort verrät sich eine Maschine zuerst.
**Der Fuss ist nützlich und hat ein Bild:** die Telefonnummer oder letzte Handlung gross auf einem Foto. Keine angeschnittene Riesen-Wortmarke auf dunkler Fläche, das macht inzwischen jede Maschine.
**Bewegung:** Eine Hauptbewegung, die etwas verwandelt, am liebsten ein echtes Bild, das auf das Scrollen reagiert: Die Schüssel dreht sich, die Schranktür geht auf, Tag wird Nacht. Dazu ein kurzer Auftritt beim Laden und eine Antwort auf jede Berührung; sonst steht die Seite still. Höchstens **ein** Abschnitt hält beim Scrollen fest, höchstens anderthalb Bildschirme lang, und man sieht dabei Fortschritt. Überblendungen in jedem Zwischenstand prüfen (`-scroll`): keine halben Bilder, keine durchscheinenden Kanten, kein Text auf Text. `<S>/technik/INDEX.md` zeigt, was geprüft bereitliegt; lies die passende Datei und übernimm die Technik, nicht ihr Aussehen.
**Text** nach `<S>/texte.md`: Auskunft statt Glanz, höchstens eine zugespitzte Zeile auf der ganzen Seite. **Handwerk** (Formulare, Metadaten, Recht, React/Next/Tailwind, mehrere Seiten) nach `<S>/handwerk.md`.
Dann bauen: sauberes HTML/CSS/JS oder das Framework des Projekts, alles Bedienbare funktioniert, läuft per Doppelklick. Farben, Schrift, Abstände und Tempo stehen als benannte CSS-Variablen zuoberst, damit sich der Look schnell ändern lässt. Das Handy ist ein eigener Entwurf mit eigenem Bildausschnitt. Medien, Schriften und Skripte lokal in `ausgabe/` (Bild höchstens 400 KB, Seite möglichst unter 6 MB).

### 7. Ansehen und umbauen
`node <S>/werkzeug/sehen.mjs <ordner>` rendert jeden Bildschirm, den Ladeauftritt, den Scrollverlauf und das Handy. **Sieh dir alle Bilder an.** Behebe zuerst, was kaputt ist, und was die Farbmessung am Schluss der Ausgabe meldet. Hat die Seite Bedienung, prüf sie mit `node <S>/werkzeug/klick.mjs ausgabe entwurf/proben.mjs` (Aufbau steht im Kopf der Datei).
Dann ein fremdes Auge: Gib `<S>/kritik.md` einem frischen Subagent (nur Auftrag und Bilder, nie deine Absichten, keine Entschuldigungen für Vorläufiges; ohne Agent-Werkzeug nimm selbst die Rolle ein und sag es im Bericht). Antwort unverändert als `entwurf/kritik-1.md` ablegen (dann `-2`, `-3`). Den schwächsten Bildschirm **neu entwerfen**, nicht polieren. Mindestens zwei Runden, höchstens vier, bis die Note mindestens 7 und KI höchstens 4 erreicht; unter 6 Idee oder Hauptbild wechseln. Vor jeder Runde den Stand nach `entwurf/stand-<n>/` kopieren und am Ende den besten nehmen, nicht automatisch den letzten.

### 8. Abgeben
`node <S>/werkzeug/abnahme.mjs ausgabe` muss bestehen, der letzte Lauf von `sehen.mjs` ohne gemeldete Fehler sein. Nichts erfunden (Zahlen, Stimmen, Kunden, Auszeichnungen, Eigenheiten des Betriebs); Beispieldaten in einer gezeigten Oberfläche sind erlaubt. Hinweise wie «Mockup mit Beispielwerten» gehören in den Bericht, nicht auf die Seite.
Look merken: `node <S>/werkzeug/vorbilder.mjs merke --schrift "…" --farbe "…" --hero "<Ausgangsstoff · Bildart · Aufbau · Hauptbewegung>" --vorbilder "a,b"`.
Bericht kurz: die Idee in einem Satz, wo die Datei liegt, was angenommen ist oder noch fehlt, welche Bilder vor einer Veröffentlichung ersetzt werden sollten, welche zwei anderen Richtungen in `entwurf/` bereitliegen.

## Wenn weniger oder anderes gefragt ist
- **Anzeige, Plakat, Post, kurzer Werbefilm**: nach `<S>/werbung.md` (eine Aussage, ein Bild, Formate, Film in 5 Einstellungen), Ausgabe mit `<S>/werkzeug/anzeige.mjs`. Schritte 1–5 und 7 gelten auch dort. Zu einer Produktseite zwei Motive in der Bildsprache der Seite anbieten.
- **Kleine Änderung** (Knopf, Abstand, Fehler): nur diese, einmal ansehen, kein Ablauf.
- **«Schnell», «nur ein Entwurf»**: Schritte 1–3 im Kopf, eine Richtung, ein starkes Bild, eine Ansehrunde, ohne `abnahme.mjs`. Die Idee bleibt Pflicht und man sieht sie: Deck Name und Logo ab. Könnte der erste Bildschirm auch der Konkurrenz gehören, fehlt die Verbindung von Bild und Schrift. Auch im Entwurf kehrt sie beim Preis oder Formular einmal wieder.
- **«Heller», «ruhiger», «mutiger», «moderner»**: in einem Satz sagen, was du darunter verstehst, an der Quelle ändern (Bildlicht, Grund, Ausschnitt, Variable), Gelobtes behalten, vorher und nachher ansehen. Mutiger heisst ein besseres Bild, grösser und näher, und weniger daneben. Nicht mehr Farben, Ebenen oder Effekte.
- **«Andere Richtung»**: nicht umfärben, sondern b oder c ausbauen oder eine Idee anderer Bauart suchen.
- **Bestehende Marke oder bestehendes Projekt**: Farben, Schrift und Bauteile sind gesetzt; die Freiheit liegt in Bild, Aufbau und Bewegung.
- **Überarbeitung**: zuerst `sehen.mjs` auf den Ist-Zustand, dann ab Schritt 2.

## Woran man generierte Seiten erkennt
Creme mit Serife und Rostrot; Fast-Schwarz mit einer Neonfarbe; Knallgelb mit Nachtblau; ein kursives Wort im Titel; kleine gesperrte Versalien über jeder Überschrift; 01/02/03; drei gleiche Karten; Reihe grosser Zahlen; Pille über dem Titel; Text links, gerahmtes Ding rechts; Stockfoto mit dunklem Verlauf, Titel darauf, Knopf darunter; Foto halb, Text halb, Abschnitt um Abschnitt; jeder Abschnitt gleich hoch und gleich eingeblendet; Verlaufsnebel; jede Überschrift ein Merksatz mit Punkt; aus Code gezeichnete Gegenstände; Mint, Rot und Violett nebeneinander; Dunkelgrün mit Rosa; die Wortmarke riesig angeschnitten im Fuss; ein Nebensatz in 200 px.
Und die Gewohnheiten dieser Anleitung: gerendertes Möbel mit Fächern, matte Wand mit orangem Knopf, Zettel und Etiketten, Farbe, die beim Wechsel alles flutet, und der immer gleiche erste Bildschirm: ein Riesending in der Mitte, fette Grotesk dahinter oder daneben, Satz unten links, Knopf unten rechts. Taucht eines auf, war die Entscheidung davor nicht getroffen: zurück zu Idee und Vorbild, nicht bloss die Farbe tauschen.
