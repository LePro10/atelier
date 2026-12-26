# Oberflächen bauen: Dashboards, Arbeitsplätze, Handy-Apps

Vorbilder: `vorbilder/ui-*/` (Bild + bauplan.md), Auswahl über `vorbilder/index-ui.jsonl`. Vor dem Entwurf 2–3 passende Bilder in voller Grösse ansehen, auch aus fremden Branchen. Masse sind CSS-px, aus Bildern geschätzt: Startwerte, keine Vorschrift.

## Was gute Oberflächen anders machen
- Sie **antworten**: zuoberst steht ein Urteil oder der nächste Schritt, Zahlen sind der Beleg (ui-resend «Good/Poor», ui-copilot-budget «you'll save $200/mo»).
- Sie sind **ungleich gebaut**: ein Ding ist gross, die Nachbarn sind klein und jeweils anders (ui-mercury: Verlauf, Liste, Zahlenpaar, Balken).
- Sie sind **bewohnt**: echte Namen, abgeschnittene Titel, krumme Beträge, flaue Tage, ein halb fertiger Vorgang (ui-conductor).
- Farbe ist **Bedeutung**: 90–97 % ruhige, neutrale Flächen, der Rest gehört Zustand, Handlung oder Datenreihe. Der Grund ist Weiss, Grau oder Fast-Schwarz mit einem Hauch Ton, nie eine satte Farbe (Tannengrün mit Rosa fiel durch). Was wirklich brennt, ist rot oder orange, und nur das.
- Sie haben **Luft**. Ein Werkzeug, das man den ganzen Tag ansieht, darf eigen sein, aber nicht wild: Wer die Wahl hatte, nahm die hellere Fassung mit mehr Abstand und je Gerät einem eigenen Feld, nicht die dichte auf einem Schirm.
- Die Form kommt **aus der Sache**: Dauer ist Länge (ui-structured), Regen füllt eine Insel (ui-notboring), Reise ist ein Pass (ui-flighty-passport).

## Schritt 1: Drei Sätze, bevor ein Raster steht
1. Wer schaut wann hin, und was entscheidet er in den ersten 5 Sekunden? Daraus wird das grösste Element.
2. Was ist in dieser Welt ein natürliches Bild der Daten (Karte, Kette, Kalender, Regal, Grundriss, Pegel, Beleg)? Daraus wird die Hauptansicht.
3. Wie fühlt sich das Werkzeug an? Material, Licht und Tempo der Branche (Werkstatt, Praxis, Leitstelle, Küche) bestimmen Grundton, Schrift, Radien, Dichte.

## Schritt 2: Grundgerüst wählen (Desktop 1440×900)
**A Lagebild** – «Ist alles gut?» Betrieb, Überwachung, Gesundheit. Leiste 190–220, Inhalt ca. 1000. Zuerst das Gesamturteil als Satz oder Wort (27–40 px), dann 2–3 Bereiche mit je 2–3 Belegzeilen (48–52 px hoch), dann ein breiter Verlauf mit Bezugslinie. Liegt etwas im Argen, bekommt dieser Bereich doppelte Breite und steht vorn. → ui-resend, ui-watchduty
**B Startseite eines Geschäfts** – «Was tue ich heute?» Finanzen, Handwerk, Laden, Praxis. Leiste 195, Inhalt 875 mittig. Titel, Reihe aus 4–6 Aktionen (30 px, eine gefüllt), dann 54/46 (Hauptverlauf + Aufschlüsselung, 325 hoch), dann 3 Arbeitskarten (210 hoch) mit offenen Vorgängen. Senkrecht 36 Abstand, waagrecht 20. → ui-mercury, ui-things
**C Arbeitsplatz** – «Was läuft, was kam heraus?» Agenten, Support, Redaktion, Prüfung. Spalten 255 / 800 / 345, getrennt durch 1-px-Linien, durchgehende Kopfzeile 40. Links Liste (38 px je Zeile), Mitte Gegenstand oder Verlauf (Text 14/24), rechts Ergebnis mit Zustandskopf und einem Knopf. Variante 60/40 ohne Leiste zum Prüfen. → ui-conductor, ui-zed-review, ui-linear-stapel
**D Auswertung** – «Woher kommt das?» Kosten, Verkauf, Messreihen. Eine Diagrammkarte über volle Breite (Höhe 380–460), Kennzahlen als Textzeile in ihrem Kopf, Zeitraum rechts. Darunter 60/40: Tabelle der Verursacher (32–36 px, Mini-Balken in der Zeile) und eine zweite Form (Karte, Trichter). Alle Diagramme teilen Farbe und Tooltip. → ui-linear-ausgaben, ui-attio-berichte, ui-tideguide
**Quer dazu: Karte oder Objekt + Blatt.** Gibt es einen Ort oder Gegenstand, nimmt er 45–65 % der Fläche ein, die Liste liegt als Blatt oder Seitenplatte darüber. → ui-flighty-fluege, ui-watchduty

## Dichte
| | Profi, ganztags | Geschäft, täglich | Privat, kurz |
|---|---|---|---|
| Zeile | 28–32 (Code 19) | 36–40 | 44–70 |
| Text / Nebentext | 13 / 12 | 14 / 12.5 | 16–17 / 13.5–14.5 |
| Hauptzahl | 20–25 | 27–32 | 40–95 |
| sichtbare Datenpunkte | 60–120 | 25–45 | 5–20 |
Zwei Dichten auf einer Seite geben Rhythmus: Festes eng (18-px-Zeilen auf Grau), Bearbeitbares weit (44 px auf Weiss) → ui-things. Abstand innen < Abstand zwischen Gruppen, etwa 1 : 2.5.

## Hierarchie
- Drei Textstufen über Helligkeit tragen mehr als fünf Schriftgrössen. Dunkel etwa #f2f2f0 / #a3a3a0 / #7d7d7a, hell umgekehrt; auch die leiseste Stufe bleibt bei 4.5:1. Die hellste Stufe gehört dem Aktuellen → ui-linear-stapel.
- Zahl + Wort auf einer Grundlinie: «573 sessions», Zahl 25 px, Wort 13.5 px grau → ui-linear-ausgaben.
- Trennen in dieser Reihenfolge: Abstand, 1-px-Linie, Flächenstufe (2–4 % heller), erst dann Karte mit Rand. Inhalt als hellere Platte auf Fenstergrund ersetzt viele Linien → ui-linear-orbit.
- Ziffernsatz: `font-variant-numeric: tabular-nums`, rechtsbündig, Einheit und Cents 60 % gross, alter Wert grau neben neuem Wert dunkel → ui-mercury, ui-copilot-budget.
- In Pfaden und Kennungen nur den unwichtigen Teil kürzen, der Name bleibt ganz → ui-conductor.

## Zustand und Dringlichkeit
- Vier Lautstärken, von leise bis laut: Text gedimmt (erledigt) · Punkt oder 2–4-px-Randstrich (läuft) · getönte Zeile 6–10 % mit Icon und Wort (braucht dich) · gefärbter Kopf oder Block mit Knopf (jetzt). Pro Ansicht höchstens ein Element auf der lautesten Stufe.
- Zustand als Satz mit Folge: «Bereit zum Zusammenführen», «55 min Umstieg, knapp». Warnung dort platzieren, wo sie entsteht, auch zwischen zwei Zeilen → ui-flighty-fluege.
- Ruhe zeigen: eine Entwarnungszeile oben («Alles aktuell, geprüft vor 2 min») statt lauter grüner Etiketten → ui-linear-stapel, ui-watchduty.
- Immer doppelt codieren: Farbe + Form, Muster oder Wort → ui-watchduty. Farbstimmung passt zum Produkt: Licht in der Kartenecke (ui-resend), Gesicht (ui-gentler-streak), Randbalken (ui-zed-review).

## Diagramme
- Form nach Frage: Verlauf = Linie/Fläche, Zusammensetzung über Zeit = Stapel, Schwund = Trichtersäulen, Ablauf = Kette, Dauer = Kapsel, Ort = Karte. Je Seite 2–3 verschiedene Formen.
- Bauwerte: Linie 1.5–2 px, Fläche 8–15 % auslaufend, Balken 45 % des Takts mit 1-px-Fugen, 3–4 Achsenwerte in 11–12 px, Hilfslinien kaum sichtbar, wichtigste Serie unten in Hauptfarbe, Rest Grau.
- Direkt beschriften: Wert an Hoch, Tief und Jetzt; Vergangenes gedimmt, Jetzt-Punkt, Zukunft voll oder gestrichelt → ui-tideguide. Mini-Kurve mit grauem Normalband → ui-gentler-streak.
- Daten zuerst als JS-Array schreiben, Summen, Anteile, Balkenbreiten daraus rechnen. Muster wie im Leben: Wochenende flach, zwei Ausreisser mit Grund. Drei der Vorbilder haben hier sichtbare Rechenfehler, das fällt Fachleuten sofort auf.

## Leben und Bewegung
- Ein laufender Vorgang gehört ins Bild: Zeitzähler, der tickt, Schimmer über «Prüft Lieferscheine…», ein Eintrag, der nach 4–6 s oben einläuft, ein Balken, der wächst → ui-linear-mobil.
- Dauer: Rückmeldung 120–160 ms, Blatt oder Leiste 220–280 ms mit `cubic-bezier(.2,.8,.2,1)`, Diagramm zeichnet sich einmal in 600–800 ms. Zahlen zählen nur bei echter Änderung. `prefers-reduced-motion` zeigt den Endzustand.
- Ein Höhepunkt je Produkt darf gross sein: Datenobjekt mit Teilchen, Rückblick-Schirm, Zustandsbild → ui-notboring, ui-flighty-passport.

## Klickbarkeit im Mockup
Baue einen Weg ganz statt zehn halb. Mindestens: (1) Auswahl in der Liste wechselt den Inhalt der Hauptfläche, mit 3+ echten Datensätzen; (2) Zeitraum oder Filter rechnet Diagramm und Kennzahlen neu; (3) die Hauptaktion läuft durch: Knopf → arbeitet → erledigt → Rückgängig, und Zähler, Liste und Kopf ändern sich mit; (4) ⌘K, Pfeiltasten und Esc funktionieren, Kürzel stehen am Knopf → ui-conductor, ui-zed-review; (5) Hover zeigt Tooltip mit Farbbalken + Wert-Chip → ui-attio-berichte. Was noch nichts tut, bekommt eine kurze ehrliche Rückmeldung oder entfällt. Ein leerer und ein Fehlerzustand sind erreichbar.

## Handy (390–402 breit)
- Neu denken, nicht stapeln: ein Hauptding pro Schirm (oberes Bild 45 %, Blatt darüber mit Radius 28–32), Rand 16–20, Trefferflächen 44+.
- Listen: Avatar 42 mit Abzeichen 16, Zeile 70, zwei Textzeilen, Zeit am Ende → ui-linear-mobil. Tabellen gehen: 3 Spalten, 32-px-Zeilen zum Lesen, Bearbeiten im Blatt; Summe fix unten → ui-copilot-budget.
- Aus der Leiste wird eine schwebende Leiste unten (56–64 hoch, 3–4 Ziele) plus ein runder Hauptknopf. Aus Spalten werden Ebenen: Liste → Detail → Blatt. Arbeitskopf mit Zustand bleibt oben haften.

## An das Produkt anpassen
Aus diesen Vorbildern nimmt man Bauweise, nicht Aussehen. Grundton, Schriftpaar, Radius und Akzent kommen aus dem Auftrag: Marke, Raumlicht am Arbeitsort, Werkzeuge und Papiere der Branche. Mischrezept: Gerüst aus einem Vorbild, Statussprache aus einem zweiten, ein eigener Datengegenstand aus der Sache selbst. Beispiel Bäckerei: Gerüst B, Zeitachse mit Kapseln aus ui-structured für Ofenbelegung, Mehlweiss und Krustenbraun, kräftige Ziffern wie auf dem Preisschild.

## Letzter Blick
Screenshot in 1440 und 390 ansehen: Wohin geht das Auge zuerst, und ist das die Antwort aus Schritt 1? Mit Firmennamen abgedeckt: erkennt man die Branche? Gehen alle Summen auf? Dann das Bild neben das gewählte Vorbild legen und die schwächste Stelle nachbauen.
