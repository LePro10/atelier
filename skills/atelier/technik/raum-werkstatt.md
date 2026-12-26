# Raum-Werkstatt: ein Produkt in 3D, das fotografiert aussieht
Vorlagen: `raum-studio.html` (steht im Studio), `raum-dose.html` (schwebt, Etikett, Sorten), `raum-schnitt.html` (Schnitt, Explosion), `raum-konfigurator.html` (Bauteile tauschen, Preis, Klang), `raum-schrift.html` (Buchstaben als Körper, Physik, Spiegelboden). Three.js 0.180.0. Den Block «Baukasten» mitnehmen, dann nur Formen, Farben, Licht und Kamera neu schreiben. Aussehen, Texte und Farben der Vorlagen nicht übernehmen.

## Reihenfolge
1. Produkt in 6–12 Teile zerlegen und **echte Masse** notieren (Dose 58 × 146 mm). Falsche Proportion rettet kein Licht. 2. Grosse Formen, Kamera, Licht. 3. Kanten und Fugen. 4. Material. 5. Kleine Wahrheiten: Aufdruck, Skala, Schraube, Naht, Kabel. 6. Bild in voller Grösse ansehen, Liste unten abarbeiten.

## Formen
```js
drehteil([[0,0],[.62,0,.05],[.65,.27,.035],[.59,.27,.02]])        // [Radius, Höhe, Eckradius] von unten Mitte nach oben: Flasche, Knauf, Deckel, Ring
drehteil([...p, p[0]])                                            // geschlossenes Profil = Rohr, Gehäuse mit Wandstärke
platte(rund([[-.2,-.15,.15],[1.6,-.1,.1],[1.6,.1,.1],[-.2,.15,.15]],true), .075, .02, [kreis(.05,30)])   // Umriss, Dicke, Fase, Löcher: Hebel, Blech, Lasche
const zahn = Array.from({length:n*8},(_,i)=>{const a=i/n/8*Math.PI*2,r=.67+.011*Math.tanh(2.4*Math.sin(a*n));return V2(Math.cos(a)*r,Math.sin(a)*r)}) // Rändel → platte()
new RoundedBoxGeometry(b,h,t,6,r)      // three/examples: Geräte, Schachteln. Radius 2–6 % der kürzesten Seite
new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte),120,.036,14)     // Kabel, Griff: muss aus dem Bild laufen oder in einem Teil enden
```
- **Jede** Kante hat einen Radius: Metall 0,5–1 %, Kunststoff 2–4 %, Gummi 4–8 % der Teilgrösse. Zwischen zwei Teilen eine Fuge von etwa 1 % oder ein Absatz, sonst verschmelzen sie.
- `ExtrudeGeometry` mit `bevel` zeigt Facetten; `platte()` rechnet die Normalen selbst. Drehteile gross im Bild: 160–320 Segmente.
- Gleiche Teile (Kugeln, Zähne, Bohnen, Früchte) als `InstancedMesh` mit `setColorAt` und leicht verschiedener Grösse, von Hand gesetzt statt gewürfelt.

## Licht
`studio(renderer,{decke,wand,boden,hinten,flaechen})` baut eine Kiste mit leuchtenden Tafeln und macht daraus die Umgebung. Bewährter Aufbau:
| Fläche | Ort | Mass | Kraft | wozu |
|---|---|---|---|---|
| Softbox | links vorn oben (−7, 5, 3) | 5 × 8 | 5–7 | breite, weiche Spiegelung |
| Streifen | rechts hinten (7.5, 4, −3) | 1.5 × 9 | 7–11 | helle Kante, löst vom Grund |
| Decke | (0, 10, 0) | 6 × 5 | 2.5–4.5 | Deckel, Oberseiten |
| Aufheller | vorn (1.5, 0, 11) | 13 × 13 | 0.7–1 | weisse Etiketten bleiben weiss |
| schwarze Fahne | seitlich vorn | 3 × 9 | 0.03 | Zeichnung in Chrom und Alu |
- Wände = Seitenfarbe × 0.3–0.5, `hinten` = Seitenfarbe × 1. So sitzt das Produkt in der Farbe. Farbwechsel: `studio()` neu rechnen (256 px während des Übergangs, 512 am Ende).
- Dazu **ein** `DirectionalLight` (1–1.6) mit Schattenkarte aus Richtung der Softbox, nur für Eigenschatten. Kein `AmbientLight`, kein `HemisphereLight`.
- Boden: `Flaechenschatten` (streuung .13 klar, .3 weich) statt Shadow-Map: am Fuss scharf, aussen weich. Schwebendes braucht keinen Boden, aber Dinge davor und dahinter.
- `NeutralToneMapping` hält Markenfarben; ACES und AgX verschieben sie. Kamera fov 20–28 und weit weg. Bildausschnitt über `projectionMatrix[8]/[9]` verschieben, dann bleiben Senkrechte senkrecht.

## Material (MeshPhysicalMaterial)
| | color | metal | rough | dazu |
|---|---|---|---|---|
| Alu gebürstet | #b4b6b9 | 1 | .36 | anisotropy .8, anisotropyRotation π/2, roughnessMap `buerstung([1,1],true)` |
| Stahl poliert | #c3c8ce | 1 | .2 | braucht Fahnen und Streifen |
| Eloxiert | satte Farbe | .95 | .34 | envMapIntensity .74, sonst wird Orange rosa |
| Kupfer | #e27a42 | 1 | .3 | |
| Lack | satte Farbe | 0 | .5 | clearcoat 1, clearcoatRoughness .035 |
| Elastomer | dunkelster Seitenton | 0 | .8 | sheen .4, bumpMap `korn()` .35 |
| Klarglas | #fff | 0 | 0 | transmission 1, ior 1.5, thickness .16, Innenwand und heller Saum (`M.kante`) |
| Opalglas | #fff8ee | 0 | .5 | transmission .6, thickness .8, attenuationColor warm; leuchtet es: emissive .3–.8 (Startwerte, hier nicht vorgeführt) |
| Dose bedruckt | Etikett | .3 | .36 | clearcoat 1, Tropfen brechen das Etikett (`dosenlack`) |
| Frucht, Blatt | Textur | 0 | .45 | emissiveMap = map mit .1–.24, wirkt durchscheinend |

## Sieht billig aus? Ursache → Behebung
- **Schwarzer Klumpen** → Farbe unter #1a1a1a oder Metall spiegelt leere Wände: Grundton aufhellen, Wände einfärben, Streifen dazu. **Plastik** → alles gleich glänzend: Rauheit je Teil trennen (.05 / .35 / .8), Bump, Farbflecken. **Ausgefressen, rosa, weiss** → ebene Metallfläche spiegelt eine Softbox: Tafel verschieben, Kraft senken.
- **Harte Polygone** → mehr Segmente, `platte()`, `rund()`. **Dunkle Zähne am Umriss** → Zeile `normal_fragment_maps` im Baukasten. **Flimmern** → feine Muster mit Mipmaps und `anisotropy` 16, Spitzlichter kappen (`opaque_fragment`), MSAA 4.
- **Klebt nicht am Boden** → Kontaktschatten fehlt. **Leerer Raum** → Schrift an die Wand, Begleiter vorne unscharf, Produkt anschneiden, Ausschnitt enger. **CAD-Ansicht** → fov zu gross, grauer Grund, keine Aufdrucke, alles gleich scharf.
- **Schrift matschig** → Leinwand ab 3000 px, SRGBColorSpace, Webfont vorher laden. Text liegt auf dem Produkt → `text` bzw. Versatz je Abschnitt, am Handy unten mit Nebel und ausblenden.

## Leistung und Rückfall
- DPR höchstens 2, Handy 1.75; Etikett am Handy 2048 px; höchstens ein Material mit `transmission`; Schatten 512 px. Steht das Bild, nicht rendern (`ruhe`, `lage`). Im Stillstand 48–96 Bilder mit versetzter Linse mitteln: gratis Schärfentiefe und Kantenglättung.
- Rückfallbild: Seite mit `?standbild` öffnen, quer 1600 × 1000 und hoch 390 × 844 @2 fotografieren, als `medien/…` hinter die Leinwand legen. Es steht sofort da, trägt ohne WebGL, und die Leinwand blendet darüber ein. `prefers-reduced-motion`: Zustände springen, nichts schwebt.

## Umbauen, Umwerfen, Durchfahren
- **Teile tauschen**: jede Lage je Bild aus `Zustand + Tauschzeit 0…1` rechnen (`stelle()` im Konfigurator), keine Tween-Stapel. Dann darf man mitten im Tausch weiterklicken. Gleiche Teile als `InstancedMesh`, je Nummer .03 s versetzt.
- **Materialwechsel** ohne Überblenden: zwei gleiche Hüllen, eine zeigt alles unter, die andere alles über einer Höhe (`discard` nach Objekthöhe).
- **Getriebenes Metall**: Mulden als Kreisverläufe mit `globalCompositeOperation = 'darken'`, das gibt runde Dellen mit Graten. Mit `multiply` wird es Tarnmuster.
- **Chrom sieht wie Lack aus** → der Boden im Studio ist einfarbig: dunkle Tafel unter das Produkt, helle vorne links.
- **`platte()` mit Löchern in der Fläche** → Eckradius muss grösser sein als die Fase, sonst überschneidet sich der innere Umriss.
- **Umwerfen** (Rapier): Stoss mit 2–4 konvexen Stücken je Körper, Zeitschritt 1/120, Physik erst nach `init()` freigeben. Schrift in zwei Zeilen: hintere Zeile liest man zuerst, Abstand ≥ Höhe / tan(Kamerawinkel).
- **Glänzender Boden**: `Reflector` durchsichtig über dem beleuchteten Boden, 11 Proben senkrecht verwischt und je Pixel verrauscht, Stärke nach Blickwinkel (.12 + .66 · n³).
