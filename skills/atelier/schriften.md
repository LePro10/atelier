# Schriften (Stand 2026-12-26)

60 geprüfte Schriften, 24 Lösungen nach Aufgabe. Daten mit vollen URLs und fertigem CSS (`einbau`): `schriften.json`. Diese Datei nicht ganz laden: `node werkzeug/schrift.mjs liste <wörter>` (mischt jedes Mal anders).

## Ablauf
1. Ton und Branche festlegen, 4–6 Kandidaten aus mindestens drei Lagern nehmen, nie die erste Idee allein.
2. `node werkzeug/schrift.mjs zeig "Cooper*,Boska@900,Tanker+Ronzino@400" --text "Echter Titel" --aus bogen.png` und den Bogen **ansehen**. `@` = Gewicht, `+` = Textschrift.
3. Wählen, was mit *diesem* Titel die beste Wortform gibt (Umlaute, ß, Grossbuchstaben am Anfang), nicht was der Name verspricht.
4. `node werkzeug/schrift.mjs hole "Cooper*" --nach fonts` legt woff2 ab und druckt `@font-face`. `--kursiv`, `--ext` (Polnisch, Türkisch, ẞ), `--gewichte 400,700`.

## Regeln
- **Nicht verwenden** (verraten KI-Seiten): Inter, Space Grotesk, Instrument Serif, Fraunces, Playfair, Schibsted Grotesk, Archivo, DM Sans, Geist. Aus demselben Grund meiden: Syne, Bricolage Grotesque, Cormorant, Clash Display, Satoshi, Outfit, Poppins, JetBrains Mono.
- Dieselbe Titelschrift nicht in zwei Projekten hintereinander. Höchstens zwei Familien; eine Familie mit klarem Grössensprung ist oft stärker.
- **Zeilenhöhe:** Der erste Wert ist gemessen berührungsfrei ohne Ä/Ö/Ü. Steht in Zeile 2 oder später ein grosser Umlaut, gilt der Wert in Klammern (oder Umbruch ändern). `zeig` stellt das selbst um.
- **Versalien:** `text-transform: uppercase` macht aus ß ein SS. Das grosse ẞ braucht `--ext` und fehlt 20 von 60, auch Switzer, Tanker, Pally, Gambetta, Erode, Zodiak, Boska.
- **Schweiz:** «so» ohne Abstand, ss statt ß. Deutschland: „so“. `lang="de-CH"` bzw. `lang="de"` setzen, dazu `hyphens: auto` nur im Lesetext.
- Laufweite gilt ab etwa 56 px, darunter gegen 0. Bei Breiten und Mono zusätzlich `word-spacing: -.08em` probieren.
- **Lizenz:** JD = SIL OFL, frei. FS = ITF Free Font License 2.0: Web-Einbettung und Selbsthosten ausdrücklich erlaubt; verboten sind Umwandeln, Beschneiden (Subset), Weitergeben, öffentliche Repos und wählbare Schrift in Baukästen. Darum liegen hier nur URLs, keine Dateien.

## Lesehilfe
Gross und Text = Gewicht · Zeilenhöhe (mit Umlaut in Folgezeile) · Laufweite in em; b75 = `font-stretch: 75%`. K = echte Kursive, Z = Tabellenziffern von Haus aus, z = per `font-variant-numeric: tabular-nums`.
**JD** `x` → `https://cdn.jsdelivr.net/fontsource/fonts/x-normal.woff2` (feste Version). **FS** `x` → `https://api.fontshare.com/v2/css?f[]=x&display=swap` (die unveränderlich benannten woff2 stehen im JSON).
Geprüft bei allen: ä ö ü Ä Ö Ü ß « » ‹ › und Status 200. Lücken: Cooper* ohne „ (nur mit « » setzen), Bluu Next nur in der Kursiven ohne €.

| Schrift | Lager | Wirkung | Für | Nicht für | Gewichte | Gross | Text | Einbau |
|---|---|---|---|---|---|---|---|---|
| **Switzer** | Grotesk | Schweizer Neutralität mit weicheren Kurven, tritt hinter den Inhalt zurück | Industrie, Ausstellung, Portfolio | deutscher Lesetext unter 20 px: Umlautpunkte laufen auf 1x-Schirmen zusammen | 100–900 K Z | 600 · .98 (1.1) · -.035 | Overused Grotesk 400 | `FS switzer@1,2` |
| **Overused Grotesk** | Grotesk | Helvetica-Klang mit engem, frischem Satz und echter Kursive | Agentur, Produkt, Kultur | Tradition, Gastlichkeit | 300–900 fest K z | 600 · .94 (1.03) · -.04 | 400 · 1.5 · -.005 | `JD overused-grotesk@6.0.0/latin-600` |
| **Familjen Grotesk** | Grotesk | leicht eckige Schultern und einstöckiges a, nordisch und eigen | Möbel, Bildung, Lokalmarke | juristische Strenge | 400–700 K Z | 600 · .98 (1.02) · -.03 | 400 · 1.5 · 0 | `JD familjen-grotesk:vf@6.0.0/latin-wght` |
| **Apfel Grotezk** | Grotesk | magere Kreise, ß mit Unterlänge, wirkt wie Ausstellungsgrafik | Kultur, Architektur, Mode | Dashboards, kleine Interfaces | 400, 500, 700, 900 | 400 · .98 (1.04) · -.03 | 400 · 1.5 · 0 | `JD apfel-grotezk@6.0.0/latin-400` |
| **Ronzino** | Grotesk | sachliche Frühgrotesk mit kleinen Unregelmässigkeiten, hat Kursive | Architektur, Galerie, Handwerk | Kinder, Party | 400, 500, 700 K z | 500 · 1 (1.1) · -.035 | 400 · 1.5 · 0 | `JD ronzino@6.0.0/latin-500` |
| **Special Gothic** | Grotesk | amerikanische Zeitungs-Gothic, per Breitenachse von eng bis breit | Redaktion, Sport, Dashboards | Romantik, Luxus | 400–700 z | 700 b75 · .94 (1.08) · -.02 | 400 · 1.48 · 0 | `JD special-gothic:vf@6.0.0/latin-standard` |
| **Mozilla Headline** | Grotesk | Grotesk mit Serifen an einzelnen Buchstaben: technisch und menschlich | Netzpolitik, Bildung, Software | Luxus, klassische Gastronomie | 200–700 | 600 · .98 (.98) · -.025 | 400 · 1.5 · 0 | `JD mozilla-headline:vf@6.0.0/latin-standard` |
| **Faculty Glyphic** | Grotesk | wie in Stein gehauen, Strichenden laufen flach aus | Hochschule, Kosmetik, stiller Luxus | Dashboards, fette Kampagnen (nur ein Gewicht) | 400 z | 400 · 1.07 (1.29) · -.03 | 400 · 1.5 · 0 | `JD faculty-glyphic@6.0.0/latin-400` |
| **Darker Grotesque** | Grotesk | fett sehr dicht und plakativ, x-Höhe klein, gross setzen | Musik, Mode, Kampagne | Fliesstext unter 20 px | 300–900 | 800 · .8 (.94) · -.035 | 500 · 1.25 · 0 | `JD darker-grotesque:vf@6.0.0/latin-wght` |
| **Special Gothic Expanded One** | Breit | breit, schwer, selbstsicher wie ein LKW-Schriftzug | Kampagne, Motorsport, Baufirma | lange deutsche Komposita, Zartes | 400 | 400 · .94 (1.1) · -.025 | Special Gothic 400 | `JD special-gothic-expanded-one@6.0.0/latin-400` |
| **Zalando Sans Expanded** | Breit | breite, saubere Grotesk ohne Science-Fiction-Beigeschmack | Handel, Finanz-App, Mode | schmale Spalten | 200–900 K z | 700 · .96 (1.14) · -.035 | 400 · 1.5 · 0 | `JD zalando-sans-expanded:vf@6.0.0/latin-wght` |
| **Sporting Grotesque** | Breit | breite Groteske mit schrulligen Details an a, k und & | Mode, Kunst, Magazin | Behörden, lange Texte | 400, 700 Z | 700 · 1.05 (1.26) · -.03 | 400 · 1.5 · 0 | `JD sporting-grotesque@6.0.0/latin-700` |
| **Dela Gothic One** | Breit | japanisches Plakat-Schwarz mit Pinselschwung | Ramen, Spiele, Musik | stille Marken, Text | 400 z | 400 · 1.08 (1.19) · -.015 | Zen Maru Gothic 500 | `JD dela-gothic-one@6.0.0/latin-400` |
| **Tanker** | Eng | versale Plakatschrift, dicht wie ein Frachtcontainer | Getränk, Festival, Streetfood | Zartes, Lesetext | 400 | 400 · 1.05 (1.05) · -.005 | Pilcrow Rounded 500 | `FS tanker@400` |
| **Big Shoulders** | Eng | Chicagoer Industrie, gerade Flanken | Velo, Werkstatt, Sportdaten | Wellness, Luxus | 100–900 | 800 · 1.03 (1.16) · -.015 | DINish 400 | `JD big-shoulders:vf@6.0.0/latin-standard` |
| **League Gothic** | Eng | klassische Zeitungsschlagzeile, Breite stufenlos | Sport, Nachrichten, Film | Kinder, Pflege | 400 | 400 · .94 (1.1) · 0 | Special Gothic 400 | `JD league-gothic:vf@5.3.1/latin-standard` |
| **Sofia Sans Extra Condensed** | Eng | freundlicher als andere Schmale, liest auch in langen Titeln | Verkehr, Event, Preisschild | Luxus | 1–1000 K z | 800 · .89 (1.04) · -.01 | Ronzino 400 | `JD sofia-sans-extra-condensed:vf@6.0.0/latin-wght` |
| **Cossette Titre** | Eng | schwere enge Werbe-Grotesk mit senkrechten Schnitten | Kampagne, Museum, Magazin | Feines, kleine Grade | 400, 700 z | 700 · 1.01 (1.12) · -.03 | Overused Grotesk 400 | `JD cossette-titre@6.0.0/latin-700` |
| **Chillax** | Gerundet | geometrisch offen, runde Ecken ohne Babyton | Wellness-App, Eisdiele, Reisen | Recht, Industrie | 200–700 | 600 · .99 (1.16) · -.025 | 400 · 1.55 · 0 | `FS chillax@1` |
| **Pally** | Gerundet | weich und kräftig, einstöckiges a, fröhlich ohne Comic | Kinder, Spielzeug, Tierarzt | Finanzen, Luxus | 400–700 | 700 · .96 (1.14) · -.025 | 400 · 1.5 · 0 | `FS pally@1` |
| **Pilcrow Rounded** | Gerundet | schmal, kreidig weich, wie Schablonen aus der Werkstatt | Getränk, Velo, Café | Klassik, Recht | 400–900 | 600 · .98 (1) · -.02 | 500 · 1.45 · 0 | `FS pilcrow-rounded@1` |
| **Zen Maru Gothic** | Gerundet | ruhige japanische Rundgotik, sanft und erwachsen | Praxis, Tee, Papeterie | Lautes | 300–900 fest | 700 · 1.06 (1.09) · -.02 | 400 · 1.65 · 0 | `JD zen-maru-gothic@6.0.0/latin-700` |
| **Stack Sans Notch** | Technisch | Grotesk mit gekerbten Innenwinkeln, sieht nach Fräsung aus | Hardware, Robotik, Energie | Gastlichkeit, Tradition | 200–700 z | 600 · .98 (1.13) · -.03 | Ronzino 400 | `JD stack-sans-notch:vf@6.0.0/latin-wght` |
| **Science Gothic** | Technisch | Bank Gothic mit Minuskeln, Achsen für Breite und Gewicht | Synthesizer, Raumfahrt, Labor | Warmes, Kulinarik | 100–900 z | 700 b125 · .98 (1.13) · -.015 | 400 · 1.5 · 0 | `JD science-gothic:vf@6.0.0/latin-standard` |
| **DINish** | Technisch | DIN-Norm: Schild, Zeichnung, Typenplakette | Industrie, Velo, Logistik | Mode, Poesie | 300–900 z | 700 · .96 (1.04) · -.025 | 400 · 1.5 · 0 | `JD dinish:vf@6.0.0/latin-standard` |
| **Gambetta** | Antiqua klassisch | warme Buchantiqua mit spitzen Tropfen, trägt Titel und Text | Kanzlei, Verlag, Weingut | Technik, Kinder | 300–700 K | 500 · 1 (1.07) · -.03 | 400 · 1.55 · 0 | `FS gambetta@1,2` |
| **Sentient** | Antiqua klassisch | breite, ruhige Lesegrade, mager gross besonders schön | Praxis, Stiftung, Essay | Lautes, enge Spalten | 200–700 K | 300 · 1 (1.13) · -.04 | 400 · 1.55 · -.005 | `FS sentient@1,2` |
| **Erode** | Antiqua klassisch | kantig geschnittene Antiqua mit rauem Charme | Gastronomie, Reise, Reportage | Software-Oberfläche | 300–700 K | 500 · .98 (.99) · -.03 | 400 · 1.55 · 0 | `FS erode@1,2` |
| **Newsreader** | Antiqua klassisch | Zeitungsantiqua mit optischen Grössen, Kursive stark | Magazin, Lesetext, Archiv | als alleinige Pointe (viel gesehen) | 200–800 K Z | 400 · .98 (1.14) · -.035 | 400 · 1.5 · 0 | `JD newsreader:vf@6.0.0/latin-standard` |
| **Young Serif** | Antiqua klassisch | schwere, gemütliche Mediäval, nur ein Gewicht | Bäckerei, Hofladen, Kinderbuch | Technik, feiner Luxus | 400 z | 400 · 1.02 (1.21) · -.025 | Bespoke Slab 400 | `JD young-serif@6.0.0/latin-400` |
| **Cooper*** | Antiqua klassisch | der freie Cooper: mager wie Buchdruck, fett wie 1972 | Handwerk, Café, Schallplatten | Behörden, Technik | 400–900 K | 500 · .98 (1.09) · -.03 | 400 · 1.5 · 0 | `JD cooper:vf@6.0.0/latin-wght` |
| **Libre Caslon Condensed** | Antiqua klassisch | schmale Caslon, klingt nach Zeitschrift statt nach Didot | Magazin, Auktionshaus, Hotel | Interface, kleine Grade | 400–700 K z | 400 · 1.08 (1.2) · -.03 | Newsreader 400 | `JD libre-caslon-condensed:vf@6.0.0/latin-wght` |
| **Kaisei Tokumin** | Antiqua klassisch | japanische Mincho mit kräftigen, holzschnittartigen Lateinern | Restaurant, Keramik, Tee | Technik, Rabattaktion | 400, 500, 700, 800 Z | 700 · 1.06 (1.09) · -.02 | 400 · 1.7 · 0 | `JD kaisei-tokumin@6.0.0/latin-700` |
| **Zodiak** | Antiqua scharf | breite Scotch-Antiqua mit dicken Serifen, geerdet | Zeitung, Bank, Brauerei | Zartes, enge Spalten | 100–900 K | 800 · .98 (1.14) · -.035 | 400 · 1.55 · 0 | `FS zodiak@1,2` |
| **Boska** | Antiqua scharf | schmale, scharfe Zeitungsantiqua mit viel Kontrast | Kultur, Oper, Feuilleton | Kinder, Software | 200–900 K z | 700 · .99 (1.11) · -.025 | Ronzino 400 | `FS boska@1,2` |
| **Gambarino** | Antiqua scharf | hohe schmale Buchtitel-Antiqua, sofort literarisch | Verlag, Theater, Wein | Technik, Dichtes | 400 | 400 · 1 (1.14) · -.02 | Erode 400 | `FS gambarino@400` |
| **Melodrama** | Antiqua scharf | dünn-dicke Art-déco-Linie mit Theaterlicht | Parfum, Bar, Film | Text, Behörde | 300–700 | 600 · 1.06 (1.12) · -.015 | Overused Grotesk 400 | `FS melodrama@1` |
| **Mazius Display** | Antiqua scharf | Renaissance mit Zähnen, fett und spitz zugleich | Weingut, Ausstellung, Mode | Interface, Text | 400, 700 K | 700 · 1.05 (1.15) · -.025 | Erode 400 | `JD mazius-display@6.0.0/latin-700` |
| **Nyght Serif** | Antiqua scharf | weiche schmale Bögen, elegant ohne Haarlinien-Klischee | Hotel, Schmuck, Editorial | Dichtes, Technik | 300–800 fest K | 400 · .98 (1.1) · -.035 | Ronzino 400 | `JD nyght-serif@6.0.0/latin-400` |
| **Bluu Next** | Antiqua scharf | gemeisselte Dreiecksserifen, streng und dunkel | Museum, Theater, Geschichte | Freundliches, Handel | 700 K | 700 · .98 (1.16) · -.025 | Apfel Grotezk 400 | `JD bluu-next@6.0.0/latin-700` |
| **Bonny** | Antiqua scharf | sehr schmal mit kalligrafischen Haken, zart und seltsam | Mode, Einladung, Naturkosmetik | kleine Grade, Fakten | 100–700 | 500 · .96 (1.08) · -.01 | Sentient 400 | `FS bonny@1` |
| **Bespoke Slab** | Slab | freundliche Slab mit offenen Formen, tut nicht nostalgisch | Handwerk, Hofladen, Bildung | Luxus, Nachtleben | 300–800 K | 800 · 1.03 (1.19) · -.03 | 400 · 1.55 · 0 | `FS bespoke-slab@1,2` |
| **BioRhyme** | Slab | breite, eigenwillige Slab wie von einer Apothekenflasche | Kaffee, Naturprodukt, Druckerei | enge Spalten, Eile | 200–800 | 700 · 1.02 (1.17) · -.035 | Ronzino 400 | `JD biorhyme:vf@6.0.0/latin-standard` |
| **Chubbo** | Slab | rundliche Schreibmaschinen-Slab mit Schwung im K und G | Bäckerei, Café, Papeterie | Recht, Technik | 200–700 K Z | 700 · 1 (1.15) · -.03 | 400 · 1.5 · 0 | `FS chubbo@1,2` |
| **Telma** | Hand | Pinselschrift mit Tuschekontrast, echter Restaurant-Schwung | Bistro, Getränk, Schallplatten | Versalien, Fakten | 300–900 | 700 · 1.08 (1.11) · 0 | Bespoke Slab 400 | `FS telma@1` |
| **Reenie Beanie** | Hand | echte Kugelschreibernotiz, unperfekt | Randnotiz, Rezept, Skizze | Haupttitel, unter 26 px | 400 | 400 · 1.02 (1.02) · 0 | Ronzino 400 | `JD reenie-beanie@6.0.0/latin-400` |
| **Kapakana** | Hand | feine Spitzfeder ohne Kitschschlaufen | Einladung, Parfum, Confiserie | Versalien, kleine Grade | 300–400 | 400 · 1.05 (1.05) · 0 | Sentient 400 | `JD kapakana:vf@6.0.0/latin-wght` |
| **Climate Crisis** | Display | ultraschwer, schmilzt über die Jahresachse weg | Getränk, Kampagne, Klima | alles Leise, mehr als 3 Wörter | 400 | 400 · 1 (1.13) · -.01 | Overused Grotesk 400 | `JD climate-crisis:vf@6.0.0/latin-full` |
| **Boldonse** | Display | klotzige Plakatgrotesk mit riesiger Kegelhöhe | Musik, Sport, Poster | Text, enge Zeilen | 400 | 400 · 1.5 (1.79) · -.02 | Special Gothic 400 | `JD boldonse@6.0.0/latin-400` |
| **Bagel Fat One** | Display | aufgeblasene runde Fette mit scharfem Innenraum | Snack, Getränk, Kinder | Seriöses | 400 | 400 · .99 (1.14) · -.015 | Pally 400 | `JD bagel-fat-one@6.0.0/latin-400` |
| **Basteleur** | Display | mittelalterlich-weich, zwischen Tarot und Cooper | Käserei, Bar, Folklore | Technik, Neutralität | 300, 400 | 400 · 1.15 (1.26) · -.025 | Ronzino 400 | `JD basteleur@6.0.0/latin-400` |
| **Trickster** | Display | gezackte Kobold-Antiqua, laut und okkult | Festival, Spiele, Craft-Bier | Behörde, Gesundheit | 400 | 400 · 1.05 (1.19) · -.01 | Commit Mono 400 | `JD trickster@6.0.0/latin-400` |
| **Grenze Gotisch** | Display | moderne Fraktur, gut lesbar, neun Gewichte | Brauerei, Metal, Alpines | Textmengen, Behörden, politischer Kontext | 100–900 z | 700 · .92 (1) · 0 | Special Gothic 400 | `JD grenze-gotisch:vf@6.0.0/latin-wght` |
| **Commit Mono** | Mono | ruhige, neutrale Codeschrift | Entwicklerwerkzeug, Tabellen, Etikett | Warmes | 200–700 K Z | 500 · 1.02 (1.16) · -.045 | 400 · 1.55 · 0 | `JD commit-mono:vf@6.0.0/latin-wght` |
| **Martian Mono** | Mono | breite, kantige Mono, per Achse schmaler | Hardware, Daten, Festival | lange Titel | 100–800 Z | 700 b87.5 · 1.1 (1.28) · -.06 | 400 · 1.6 · -.02 | `JD martian-mono:vf@6.0.0/latin-standard` |
| **Sometype Mono** | Mono | Mono mit Schreibmaschinen-Echo und Kursive | Archiv, Ton, Versandschein | Luxus | 400–700 K Z | 600 · 1 (1.1) · -.045 | 400 · 1.55 · 0 | `JD sometype-mono:vf@6.0.0/latin-wght` |
| **Xanh Mono** | Mono | dünne Antiqua-Mono mit Kursive, poetisch | Mode, Lyrik, Parfum | Code, Kleines | 400 K Z | 400 · 1 (1.1) · -.015 | 400 · 1.5 · 0 | `JD xanh-mono@6.0.0/latin-400` |
| **Departure Mono** | Pixel | sauberer Bitmap-Mono, nur auf Vielfachen von 11 px scharf | Terminal, Flugdaten, Musik | Fliesstext, krumme Grade | 400 Z | 400 · 1 (1.1) · -.02 | 400 · 1.5 · 0 | `JD departure-mono@6.0.0/latin-400` |
| **Redaction 35** | Pixel | Zeitungsantiqua, die in Pixel zerfällt | Recherche, Kunst, KI-Kritik | kleine Grade, Handel | 400, 700 K | 700 · 1 (1.16) · -.025 | Newsreader 400 | `JD redaction-35@6.0.0/latin-700` |
| **Handjet** | Pixel | schmales Punktraster, stufenlos von haarfein bis fett | Spiele, Anzeige, Ticket | Lesetext | 100–900 Z | 600 · .91 (1.03) · 0 | Ronzino 400 | `JD handjet:vf@6.0.0/latin-wght` |

## Lösungen nach Aufgabe
Verhältnis = Titelgrösse zu Lesetext am Desktop; mobil etwa halbieren. Schreibweise direkt für `zeig` und `hole` brauchbar.

| Aufgabe | Schriften | Verhältnis | Kniff |
|---|---|---|---|
| Handwerk, warm, ohne Klischee | `Cooper*@500+Ronzino@400` | 7:1 | Titel mager bis mittel statt fett, dazu ein Massblatt: Holzart, Masse, Stunden in Ronzino mit «tnum» |
| Getränk, laut | `Tanker@400+Pilcrow Rounded@500` | 14:1 | Titel läuft randlos über die volle Breite, die Dose steht vor den Buchstaben und verdeckt ein Drittel |
| Technikprodukt, still | `Overused Grotesk@500` | 5:1 | Solo: nur zwei Grade und zwei Grautöne, Hierarchie allein durch Weissraum |
| Dashboard, dicht | `Special Gothic@600` | 2.2:1 | Solo: Breite 75 für Tabellenköpfe, 100 für Text; Zahlen mit «tnum», Kennzahl nur 2 Stufen grösser |
| Restaurant, japanisch | `Kaisei Tokumin@700+Zen Maru Gothic@400` | 6:1 | Gerichte klein in viel Leere, eine Zeile senkrecht (writing-mode: vertical-rl); für Kanji das Google-Stylesheet laden, latin enthält keine |
| Magazin | `Libre Caslon Condensed@400+Newsreader@400` | 10:1 | Vorspann in Newsreader kursiv auf halber Titelgrösse, Rubrik in Special Gothic 13 px |
| Kinder | `Pally@700` | 6:1 | Solo: einzelne Buchstaben um 2–4 Grad drehen und auf die Grundlinie fallen lassen, nie alle |
| Luxus ohne Didot | `Faculty Glyphic@400` | 4:1 | Solo: Titel klein halten (40–56 px), Bild gross; Rang entsteht durch Platz statt Grösse |
| Architekturbüro | `Ronzino@400` | 1:1 bis 12:1 | Solo: alles in einer Grösse, nur die Projektnummer riesig und angeschnitten |
| Kanzlei, Treuhand | `Gambetta@500+Overused Grotesk@400` | 5:1 | Paragrafen und Fristen als Randspalte, Titel linksbündig auf der Textachse statt zentriert |
| Festival, Klub | `Trickster@400+Commit Mono@400` | 16:1 | Programm als Mono-Tabelle über die volle Breite, Trickster nur für Namen der Hauptacts |
| Museum, Ausstellung | `Bluu Next@700+Apfel Grotezk@400` | 9:1 | Titel über den Bildrand laufen lassen, Laufzeit und Ort gleich gross wie der Lesetext |
| Sportklub, Velo | `League Gothic@400+Special Gothic@400` | 18:1 | Breitenachse (75–100 %) beim Scrollen mitziehen: Titel wird mit dem Anstieg schmaler |
| Bäckerei, Café | `Chubbo@700+Chubbo@400` | 5:1 | Solo in zwei Gewichten: Öffnungszeiten so gross wie der Titel, sie sind die eigentliche Nachricht |
| Weingut | `Mazius Display@700+Erode@400` | 8:1 | Jahrgang als grösste Zahl der Seite, Lage und Höhe in Erode kursiv darunter |
| Arztpraxis, Pflege | `Sentient@300+Sentient@400` | 4:1 | Solo: Titel als ganzer Satz mager, Text 19–20 px, Telefonnummer in Titelgrösse |
| Entwicklerwerkzeug | `Martian Mono@700+Commit Mono@400` | 4:1 | Titel als echte Ausgabezeile mit gemessenem Wert, Breite 87.5 hält deutsche Wörter in der Zeile |
| Mode, Avantgarde | `Sporting Grotesque@700+Xanh Mono@400` | 11:1 | Titel in vier Teilen auf die Ecken verteilt, Xanh Mono kursiv als Etikett |
| Kampagne, NGO | `Special Gothic Expanded One@400+Special Gothic@400` | 12:1 | Titelwörter gestapelt und auf gleiche Breite skaliert, Grösse wechselt je Wort |
| Verlag, Buchhandlung | `Gambarino@400+Erode@400` | 8:1 | Erster Satz des Buchs ist der Seitentitel, Autorin in Erode kursiv am Zeilenende |
| Finanz-App | `Zalando Sans Expanded@700+Special Gothic@400` | 6:1 | Saldo in Expanded mit «tnum», Rappen halb so gross und hochgestellt |
| Hardware, Synthesizer | `Stack Sans Notch@600+Sometype Mono@400` | 7:1 | Beschriftung wie auf dem Gehäuse: Mono 11–12 px direkt an den Bauteilen, mit Linien |
| Bar, Bistro | `Telma@700+Bespoke Slab@400` | 9:1 | Titel 4–6 Grad ansteigend wie auf der Scheibe, Karte streng zweispaltig dagegen |
| Recherche, Netzkritik | `Redaction 35@700+Newsreader@400` | 8:1 | Pixelstufe nur auf den geschwärzten Stellen, der Rest des Titels in Newsreader |

## Angesehen und verworfen
Krona One (« und » vertauscht), New Amsterdam (ä erscheint als à), Micro Grotesk und Norwester (keine Umlaute), Halo Rounded (Umrisse kaputt), Sharpie (r liest sich als n), Mourier (unlesbar), Goudy Bookletter 1911 (z stört im Deutschen). Angesehen wurden 230; rund 160 weitere Kandidaten waren gross gesetzt zu brav oder doppelten eine Schrift oben.
