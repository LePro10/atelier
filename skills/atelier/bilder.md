# Bilder: suchen, auswählen, auf eine Serie bringen

Ein echtes Foto mit echtem Licht nimmt einer Seite sofort das Künstliche; in 30 blinden Entscheiden eines Menschen war das der häufigste Grund für den Sieg. Ein beliebiges Foto macht sie zur Vorlage. Darum: erst das Bild beschreiben, dann suchen. Such lieber drei Runden länger nach dem richtigen, als das Ding nachzubauen. Ein gutes Bild darf stehen, wie es ist: mit Wand, Strasse und Tisch darum herum.

## 1. Bildliste vor der Suche
Schreib in `konzept.md` je Platz einen Satz wie für einen Fotografen: **Motiv · Ausschnitt · Licht · wo die ruhige Fläche liegt · Grundfarbe**. «Hobelspan rollt aus dem Hobel, ganz nah, Seitenlicht von links, oben rechts dunkel und leer.» Eine Seite braucht meist ein Hauptbild, zwei bis vier Nahaufnahmen, ein weites Bild und eines für den Fuss. Hände, Werkzeug, Stoff, Dampf, Spuren sagen mehr als lächelnde Gesichter.

## 2. Suchen
`node <S>/werkzeug/foto.mjs suche "<englische Begriffe>" --anzahl 12 [--form quer|hoch|quadrat] [--farbe warm|kalt|dunkel|hell] [--art archiv] [--lizenz frei] --bogen entwurf/bogen-1.jpg`
Vier bis sechs sichtbare Dinge in die Suche, keine Gefühle: «carpenter hand plane shavings dark workshop» statt «quality craftsmanship». Den Bogen mit Read ansehen. Drei verschiedene Suchen je Platz, bevor du dich entscheidest; der erste Treffer ist der, den alle nehmen. `--art archiv` findet Tafeln, Stiche, Karten, alte Drucke: gut für alles mit Geschichte und als Gegenstück zu etwas grellem Heutigem.
`node <S>/werkzeug/foto.mjs hole <kennung> --aus entwurf/foto/<name>.jpg --breite 2400`

## 3. Auswählen: nur, was alle fünf Fragen besteht
- Hat es **eine** Lichtrichtung und echte Schatten? (Gleichmässig hell ausgeleuchtet: weg.)
- Gibt es eine ruhige Fläche für den Text, mindestens ein Viertel des Bildes?
- Hält es 100 vw aus? Ausschnitt in Originalgrösse ansehen.
- Sieht man etwas, das man so noch nicht gesehen hat: nah, von oben, angeschnitten, im Gegenlicht?
- Passt es zu Land, Gewerbe und Text? Erkennbare Seen, Gipfel und Gebäude, Pflanzen und Jahreszeit müssen zur Adresse gehören: Den Oeschinensee erkennt in der Schweiz jeder. Keine fremden Logos, Schilder, Wasserzeichen, erkennbaren anderen Läden, keine amerikanischen Steckdosen beim Schreiner im Emmental.
Agenturhaft gestellte Gesichter, Handschläge, Leute vor Laptops nie. Findet sich nichts: ein Bild weniger und das beste riesig, oder das Ding in Blender bauen.

## 4. Aus Einzelbildern eine Serie machen
Fotos aus verschiedenen Quellen verraten sich nebeneinander. Gemeinsame Farbwelt, gleicher Schwarzpunkt, gleiches Korn:
`node <S>/werkzeug/veredeln.mjs serie entwurf/foto --aus ausgabe/bild --look film|warm|kalt|neutral|matt|nacht [--ton "#hex"] [--staerke .5]`
Den Bogen vorher/nachher ansehen; Haut und Essen dürfen nicht kippen. Reicht das nicht, machen Drucklooks aus jeder Sammlung eine Serie und geben ihr Haltung: `--look sw | duoton | raster | riso | stich` mit `--farbe "#dunkel,#hell"`.
`node <S>/werkzeug/veredeln.mjs schnitt <bild> --aus <datei> --form 16:10|4:5|9:16 --fokus x,y` schneidet für Desktop und Handy getrennt.

## 5. Freistellen
`node <S>/werkzeug/veredeln.mjs frei <bild> --aus <datei.webp> [--schatten]`: Motiv ohne Hintergrund, etwa um Schrift dahinter laufen zu lassen, einen Gegenstand über die Kante ragen zu lassen oder Collagen zu bauen. Kontrollansicht in 100 % prüfen: Haare, Dampf und Glas gehen selten sauber. Ein freigestelltes Ding braucht wieder einen Schatten, der zum Licht der Seite passt.

## 6. Einsetzen
- Das Bild trägt den Bildschirm: randlos, angeschnitten oder riesig. Kein Bild in einem mittelgrossen gerundeten Kasten neben Text.
- Titel in die ruhige Fläche des Bildes legen; notfalls das Bild verschieben, nicht einen Schleier darüber.
- Seitenfarbe aus dem Bild nehmen (Randfarbe), dann gehört beides zusammen.
- Leben: langsamer Zoom aus einem grösseren Ausschnitt, Tiefe mit freigestelltem Vordergrund (`technik/scroll-ebenen.html`), Bildwechsel per Shader (`technik/licht-bilduebergang.html`).

## 7. Ehrlich bleiben
`hole` führt neben dem Bild eine `BILDER.md`; übernimm die Zeilen der verwendeten Bilder nach `ausgabe/BILDER.md`: Datei, Quelle, Lizenz, ob es vor einer Veröffentlichung ersetzt werden muss («Lizenz ungeklärt, nur Demo»). Für Seiten, die online gehen, nur Bilder mit Vermerk «frei» nehmen oder mit `--lizenz frei` suchen; am saubersten mit einem kostenlosen Pexels-Schlüssel in `PEXELS_API_KEY`. Ein fremdes Bild heisst nie «unsere Werkstatt», «unser Team», «unser Produkt».
