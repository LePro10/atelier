# Julie Richoz – Archiv einer Produktdesignerin, nur Bilder
**Warum es wirkt:** Eine einzige Schriftgrösse von 11px auf der ganzen Seite. Weil Schrift nichts will, wird jedes Foto zum Ereignis.
**Erster Bildschirm:** Linkes Drittel leer (456px, 31.7vw). Dann ein Foto 540×675 (4:5, 37.5vw), 8px Lücke, das zweite gleich hoch und rechts abgeschnitten: die Reihe läuft weiter. Bilder decken rund 54 % der Fläche. Am unteren Rand schaut die nächste Reihe 49px herein. Über jeder Reihe eine Zeile: Werk bei x=545, Kunde bei x=724, Knopf «…» bei x=970. Der Blick geht zur Hand, dann nach rechts.
**Schrift:** ABC Schengen A Light, 11.43px (0.8vw), Zeilenhöhe 1.4, Laufweite 0; Name in Versalien, sonst nichts hervorgehoben. Frei: Instrument Sans 400 oder Inter 400 bei 12px, Laufweite 0.
**Farbe:** #ffffff 45–50 %, #000000 Text, #747481 für das Nebensächliche. Alle Farbe kommt aus den Fotos.
**Bildsprache:** Analog wirkende Fotos, hartes Sonnenlicht, Gegenstand in Gebrauch: von einer Hand gehalten, im Bücherregal. Kein Freisteller. Sichtbare Umgebung mit Kratzern und Gebrauchsspuren. Selbst: Objekt bei direkter Sonne vor Betonwand oder Blech fotografieren, 4:5, Korn 8–10 %, Schatten leicht grün; in Blender: eine Sonnenlampe mit 0.5° Winkel, raue Wand, Kamera 80mm.
**Abfolge:** Nur Reihen, eine je Werk, waagrecht zu blättern; 763px Abstand von Reihe zu Reihe. Bildbreiten wechseln je Reihe (540, 458), die Startkante bleibt immer x=456. Laut Messung 270 Bilder auf 6656px; aufgenommen ist nur der Anfang.
**Bewegung:** Name steht zuerst auf dem Foto und wandert nach oben an seinen Platz. Bilder laden als einfarbige Fläche in ihrem Durchschnittston (Ocker, Braun), dann kommt das Foto.
**Nimm davon:**
- Startkante bei 31.7vw, links nichts. Auf dem Handy entfällt die Leere: Foto 87 % breit, das nächste schaut 36px herein.
- Platzhalter: Durchschnittsfarbe je Bild vorab berechnen und als background-color setzen; sieht schon vor dem Laden nach Entwurf aus.
- Beschriftung über dem Bild in festen Spalten (0 / 89 / 268 / rechts) statt darunter und mittig; Reihe mit overflow-x:auto, scroll-snap, gap 8px, feste Höhe 675px.
**Lass weg:** 11px ist für Fliesstext zu klein, hier nur Beschriftung. Trägt nur mit wirklich guten Fotos; mit Bilddatenbank-Ware wirkt es leer.
