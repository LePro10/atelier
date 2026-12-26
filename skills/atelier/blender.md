# Fotostudio: Produktbilder mit Blender

Aufruf aus dem Projektordner: `node <S>/werkzeug/studio.mjs bild.py --entwurf`, danach ohne `--entwurf`. Bilder landen neben dem Skript (oder in `$ATELIER_AUS`). Es läuft immer nur ein Blender; weitere Aufrufe warten von selbst. Entwürfe kommen vor endgültigen Bildern. Abbruch nach 6 Minuten, lange Bildfolgen mit `--minuten 15`. Endgültige Läufe mit `--los` in den Hintergrund, nachsehen mit `studio.mjs warte <log>`;  mehrere Fassungen in **ein** Skript legen, das spart Wartezeit. Ist die Grafikkarte belegt, laufen Entwürfe auf dem Prozessor. Gemessen auf dem M4: Entwurf 6–15 s, endgültig 2000 px 45–60 s, Bildfolge 4–6 s je Bild (60 Bilder: `--minuten 12`; abspielen mit `<S>/technik/scroll-bildfolge.html`, Dateien heissen `001.webp` … und sind deckend, darum Seitenfarbe = Randfarbe). Meldet das Studio «Rechnet auf der CPU», einmal `node <S>/werkzeug/studio.mjs vorbereiten` im Hintergrund starten.
Masse in Zentimetern, Produkt steht auf z=0 im Ursprung, Kamera blickt aus -Y, +X ist rechts. Farben als `"#hex"`. Signaturen: `node <S>/werkzeug/studio.mjs hilfe [name …]` statt den Quelltext zu lesen. Eigene Lampen: Watt × 10 000, weil 1 Einheit = 1 cm (5 W → 50 000).

## Ablauf
1. **Ein Satz zum Bild**, bevor Code entsteht: Welches Licht, welcher Untergrund, wo steht der Text? Echte Masse des Produkts nachschlagen.
2. **Form** aus Grundkörpern. Drei bis fünf Einzelheiten machen den Gegenstand glaubhaft: Fuge, Fuss, Knopf, Naht, Schriftzug.
3. **Entwurf** rendern und mit Read ansehen. Zuerst nur das **Licht** beurteilen: Hat jede Fläche einen Verlauf? Steht das Produkt fest auf dem Boden?
4. Dann **Material**, dann **Kamera** (Ausschnitt, Raum für Text), jeweils ein Entwurf. Pro Runde nur eine Sache ändern.
5. **Endgültig** rendern, in voller Grösse ansehen, dazu einen Ausschnitt der Kanten in Originalgrösse.
6. Die gemeldeten **Randfarben** als Hintergrundfarbe der Seite verwenden: Bild und Seite gehen dann ohne Kante ineinander über.

## Bausteine
- **Licht** (genau eines wählen): `licht_fenster` weich von der Seite · `licht_tief` hart, langer Schatten · `licht_dunkel` nur Kanten leuchten · `licht_farbset` hell auf Farbe, `schatten="hart"` für Blitz · `licht_draussen` Himmel oder `hdri=` · `licht_schatten` Muster `blaetter`, `palme`, `jalousie`, `fenster` · `nacht(motiv, foto="fern.jpg")` Dämmerung draussen. Ergänzen mit `softbox`, `sonne`, `aufheller(schwarz=True)`.
- **Grund**: `nahtlos(farbe, motiv)` · `untergrund("marmor|beton|putz|travertin|schiefer|kalkstein|terrazzo|sand|eiche|nussbaum|dielen|tuch|wasser", ziel=motiv)`, mit `platte=(b,t,dicke)` als Tischplatte · `wand(farbe, motiv)` · `podest(b,t,h)`.
- **Material aus Fotos** (Poly Haven, echter Massstab, jede Farbe): `holz("eiche|eiche_hell|raeuchereiche|esche|fichte|nussbaum|kirsche|teak|schwarz|ahorn|sperrholz|dielen|fichtendielen", richtung="X|Y|Z", skala)` · `stoff(farbe, "leinen|jersey|jeans|wolle|boucle|samt|frottee|strick")` · `leder` · `beton` · `gips` · `textur_material("kennung", farbe=)`. **Jedes Brett ein eigenes Objekt**, dann hat jedes seine eigene Zeichnung.
- **Material gerechnet**: `metall(farbe, "gestrahlt|gebuerstet|gedreht|poliert")` · `lack` · `kunststoff` · `gummi` · `keramik(sprenkel=)` · `klarglas` · `opalglas(leuchten=)` · `fluessigkeit` · `papier` · `marmor` · `travertin` · `leuchtet`. Ändern: `setze(mat, Roughness=.4)`.
- **Weiches**: `kissen(b, h, dicke, farbe, art)` und `ueberwurf(b, t, ueber=ding, farbe=)` sind echte Stoffsimulationen, `tuch` ist ein gelegter Untergrund. Kleider, Vorhänge, Menschen, Pflanzen und Essen **nicht nachbauen**: `modell()` nehmen oder weglassen.
- **Form**: `drehkoerper([(radius, z, eckradius)], mat, wand=)` · `quader(b,t,h,radius,fase,mat,hohl=)` · `zug(punkte, breite, dicke, mat, eckig=)` für Kabel, Henkel, Bügel · `kugel` · `netz(punkte, flaechen, mat)` für eigene Formen · `ausschneiden(k, werkzeug)` · `rahmen` · `wort(text, schriftdatei, hoehe, tiefe, mat)` stehende 3D-Buchstaben, einzeln in `g.buchstaben` (einen entfernen, Produkt an dessen `location` setzen) · `schrift` flacher Aufdruck. `leben(teile)` rückt Beiwerk um einen Hauch aus dem Raster.
- **Fertig**: `flasche`, `dose`, `karton`, `tasse`, `geraet`, `rad`; Teile bleiben erreichbar (`p.deckel`). Lage: `ort(p, x, y, z, dreh=(x,y,z))`, zusammenfassen: `Gruppe(name=teil, …)`.
- **Etikett**: `druck(html, breite, hoehe)` macht aus HTML ein PNG für `bild=`, `etikett_flach` oder `etikett_rund`.
- **Kamera**: `kamera(motiv, brennweite=85, azimut, hoehe, fuell, platz="links|rechts|oben|unten", blende)`. `fuell` ist der Anteil am freien Bild. Ohne `blende` wird die Unschärfe passend zur Motivgrösse gewählt; eigene Kameras ohne diese Funktion wirken überall gleich scharf.
- **Ausgabe**: `bild("x.jpg")` · `freigestellt("x.webp", motiv)` Produkt und Schatten getrennt · `bildfolge("ordner", bewegung, bilder=60)` mit `drehung`, `oeffnen`, `fahrt`, `zusammen`.
- **Beiwerk**: `modell("poly-haven-kennung", hoehe=cm)`, Kennungen unter `https://api.polyhaven.com/assets?type=models` (auch `textures`, `hdris`).

## Nacht draussen
Nie Schwarz als Hintergrund. `foto.mjs hole` ein echtes Bild (`city at dusk`, `garden evening`), dann **nach** dem Untergrund `nacht(motiv, "fern.jpg")`: Das Foto liegt unscharf weit hinten, der Himmel läuft vom warmen Horizont ins Blau, der Boden löst sich nach hinten auf, Restlicht hält die Silhouette lesbar (`rest=.4–.8`). Leuchtet das Produkt selbst, `hell=.6`.

Die Beispiele zeigen nur die Reihenfolge der Aufrufe. Farbe, Lichtart, Winkel und Text kommen aus dem Konzept und stehen fest, bevor du das erste Mal renderst.

## Beispiel 1: Duft in hartem Licht
```python
from studio import *
neu(2000, 1250, kontrast="hart")
schild = druck("<div style='height:100%;display:grid;place-content:center;text-align:center;font:190px Didot;color:#2a1a10'>Ondine</div>", 1000, 1000)
p = ort(flasche(6.4, 3.4, 7.6, inhalt="#d98a35", deckel=holz("raeuchereiche", "Z", .4), bild=schild, bild_b=4.6, bild_h=4.6), dreh=-14)
nahtlos("#d6b08c", p)
licht_tief(p, azimut=-88, hoehe=22)
kamera(p, azimut=6, hoehe=9, platz="links", fuell=.72)
bild("duft.jpg")
```

## Beispiel 2: Küchenwecker auf farbigem Set
```python
from studio import *
neu(2000, 1250)
k = quader(9, 5, 9, 2.2, .9, lack("#1f5c4d"), z=.3)
f = [ort(drehkoerper([(0, 0), (.5, 0), (.5, .4), (0, .4)], gummi()), x, y, 0) for x in (-2.6, 2.6) for y in (-1.4, 1.4)]
r = ort(rad(2.9, 1.3, metall("alu", "gedreht"), marke="#e4572e"), 0, -2.5, 4.9, (90, 0, 0))
w = ort(Gruppe(koerper=k, fuesse=f, rad=r), dreh=22)
nahtlos("#e9b9a6", w)
licht_farbset(w, schatten="hart")
kamera(w, hoehe=12, platz="rechts", fuell=.7)
bild("wecker.jpg")
```

## Beispiel 3: Schachtel öffnet sich beim Scrollen
```python
from studio import *
neu(1200, 800)
t = tasse(3.6, 7.5, keramik("#e8e2d6", .3, sprenkel=.6))
s = karton(12, 12, 10, "#2c3a34", offen=0)
g = Gruppe(schachtel=s, tasse=ort(t, 0, 0, .1))
nahtlos("#c9c2b4", g)
licht_fenster(g)
kamera(g, azimut=-18, hoehe=24, fuell=.44, versatz=(0, -.18))
bildfolge("oeffnen", zusammen(oeffnen(s.klappe, -115, bis=.6), oeffnen(t, weg=(0, 0, 9), von=.4)), bilder=60, breite=1200, hoehe=800)
```

## Sieht billig aus? Ursache und Abhilfe
| Man sieht | Ursache | Abhilfe |
|---|---|---|
| Spielzeug, 3D-Programm | scharfe Kanten, alles gleich glatt | `rundung`/`fase` überall, `netz(…)` für eigene Formen, Rauheit nie unter .05 ausser Glas |
| Metall oder Lack tot | nichts zum Spiegeln | `softbox` in den Spiegelwinkel: Eine Fläche, die um 40° nach rechts zeigt, spiegelt Licht bei azimut 80 |
| Glas verschwindet | Kante hat keinen Kontrast | auf hellem Grund `aufheller(schwarz=True)` links und rechts, auf dunklem `licht_dunkel` |
| Produkt schwebt | kein Kontaktschatten | steht es auf z=0? Füsse oder Fuge zeigen, `umgebung` senken |
| Flach, wie Katalog | Licht von vorn | Hauptlicht auf azimut ±90 bis ±140, weniger aufhellen |
| Plastikfarben | reine Farbtöne, zu viel Klarlack | Farbe dunkler und gebrochener, Hintergrund verwandter Ton |
| Miniatur | zu viel Unschärfe | `blende` 11–16, `brennweite` 85–100 |
| Verzerrt | Weitwinkel, zu nah | `brennweite` ab 70 |
| Holz streifig, wiederholt sich | ein Netz für alle Bretter, falscher Massstab | jedes Brett ein Objekt, `skala=1` für Möbel, .4–.6 für Teile unter 15 cm |
| Kleider wie Stoffstreifen | Weiches aus Quadern | `kissen`, `ueberwurf`, `modell()` oder weglassen |
| Alles gleich scharf, wie gerechnet | keine Tiefenschärfe, exaktes Raster | `kamera()` ohne `blende`, etwas unscharf in den Vordergrund stellen, `leben(teile)` |
| Leer | nur das Produkt | ein Podest, ein Schattenmuster oder ein Beiwerk, nicht alles |
