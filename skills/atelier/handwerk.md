# Handwerk: was eine fertige Seite ausser gutem Aussehen braucht

**Immer.** `lang` passend zur Sprache (`de-CH`, kein ß), sprechender `<title>`, Beschreibung, `og:title`/`og:image` (1200×630, eigenes Bild aus der Seite), Favicon aus der Idee. Überschriften in richtiger Reihenfolge, echte `<button>` und `<a>`. Tastatur überall, sichtbarer Fokus im Stil der Seite, Kontrast 4.5:1 für Text, Bildtexte mit Inhalt, Zierbilder `alt=""`. `prefers-reduced-motion` zeigt den Endzustand; was dauernd läuft, lässt sich anhalten.

**Laden.** Hauptbild `fetchpriority="high"`, der Rest `loading="lazy"`, alle mit Breite und Höhe, damit nichts springt. Schriften lokal als woff2, höchstens drei Schnitte, `font-display: swap`. Bewegung nur über `transform`, `opacity` oder Canvas; Zeichenschleifen halten an, sobald sie nicht im Bild sind.

**Doppelklick.** Entwürfe werden mit `file://` geöffnet: keine ES-Module aus Dateien, keine WebGL-Texturen aus lokalen Bildern (Bild als `data:` in einer `.js`-Datei mitgeben), keine absoluten Pfade. `sehen.mjs` prüft das.

**Breiten.** 360, 390, 768, 1280, 1440, 1920. Riesenschrift mit `clamp()` und Obergrenze, Bildbühnen bei 2560 nicht endlos strecken. Am Handy `svh` statt `vh`, Tippflächen ab 44 px. Schwebende Knöpfe und Kaufleisten verdecken auch am Desktop keinen Text: am Rand mit eigenem Platz, ausgeblendet, solange derselbe Knopf gross im Bild steht. `sehen.mjs` meldet Treffer.

**Formular.** Sichtbares Label, passender `type`, `autocomplete` und `inputmode`. Fehlertext am Feld, erst nach dem Verlassen oder Absenden. Drei Zustände gestalten: sendet, angekommen (mit dem, was jetzt passiert), ging nicht. Kein Ziel angegeben: so bauen, dass ein Ziel eingetragen werden kann, und im Bericht nennen.

**Klickprobe** (`klick.mjs`), was fast immer durchrutscht:
- Jeden Regler auf Minimum, Mitte, Maximum: Texte überlappen nicht, der Regler springt nicht weg.
- Formular leer, mit −50, 99999 und «abc» absenden: keine unsinnigen Werte, keine unberührten Vorbelegungen in der Anfrage; danach ein Feld ändern, die Vorschau ändert sich mit.
- Zustände: Solange etwas offen ist, steht nirgends «Alles gut», auch nicht nach Stummschalten oder Abbrechen. Heikles (neu starten, löschen) fragt nach oder lässt sich zurücknehmen.
- Am Handy jedes Wischband bis ans Ende: Titel, Hauptknopf und Menü bleiben erreichbar.
- Lesetext in `rem`, damit eine grössere Grundschrift wirkt.

**Recht und Ruhe (Schweiz).** Keine Tracker, Schriften und Karten lokal; dann braucht es in der Regel keinen Cookie-Hinweis. Impressum und Datenschutz im Fuss verlinken, sobald die Seite veröffentlicht wird. Preise mit CHF, Tausender mit Apostroph, «inkl. MWST» nur, wenn bekannt.

**Bestehende Marke.** `node <S>/werkzeug/vorbild.mjs entwurf/marke <url>` nimmt die heutige Seite auf (Bilder, Farben, Schriften in `daten.json`). Logo nie nachzeichnen.

**React, Next, Tailwind.** Vorhandene Bauteile und Tokens zuerst suchen und benutzen; neue Werte ins Theme, nicht in Klassen verstreuen. Shader, GSAP und Canvas in Effekte mit Aufräumen, im Browser geladen. Zum Ansehen statisch bauen und `sehen.mjs` auf `out` oder `dist` richten.

**Mehrere Seiten.** Flach in `ausgabe/`, ein gemeinsames CSS. Jede Seite bekommt einen eigenen ersten Bildschirm und eigene Drehbuchzeilen; gemeinsam sind Idee, Schrift, Navigation, Fuss. Gehören Seite und App zusammen, teilen sie diese ebenfalls; die App fällt nicht in einen Standard-Dunkelmodus zurück.

**Übergabe.** Klare Dateinamen, Texte leicht zu finden, kein toter Code, keine Kommentare über den Entstehungsweg auf der sichtbaren Seite.
