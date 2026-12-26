# Farbe: aus dem Bild, nicht aus dem Kopf

An der Palette erkennt man die Maschine fast so schnell wie an gezeichneten Gegenständen: Mint mit Rot und Violett, Dunkelgrün mit Rosa, jede Sorte eine neue Knallfarbe. Einzeln sind das schöne Töne, zusammen gehören sie zu nichts.

## Was echte Seiten tun (94 zerlegte Vorbilder)
- **65 von 94 haben einen neutralen Grund** (Weiss, Grau, Fast-Schwarz, Stein). Nur 15 starten auf einer satten Fläche, und dann ist es *eine*.
- **64 von 94 kommen mit höchstens einer bunten Farbfamilie aus**, 27 davon ganz ohne: Die Farbe steckt in den Fotos. Drei oder mehr haben nur sieben.
- Der Akzent belegt 1 bis 5 % und hat genau eine Aufgabe: kaufen, aktiv, dringend.
- Schrift ist selten reines Schwarz, sondern das dunkelste Braun, Blau oder Grün aus dem Bild.

## So kommst du zur Palette
1. **Zuerst das Hauptbild,** fertig und entwickelt. Dann `node <S>/werkzeug/farbe.mjs aus <bild> --ziel entwurf/farbe`. Vorschau mit Read ansehen, eine der drei nehmen und von Hand nachstimmen:
   - *hell*: Bild trägt alles, Grund schweigt. Sicher bei Essen, Menschen, Orten, Handwerk.
   - *tief*: für Abend, Technik, Film, Licht.
   - *Stoff*: Wand, Stein, Holz oder Stoff aus dem Foto wird zur Fläche. Wirkt am ehesten wie ein eigener Ort (Graugrün, Holz und **ein** Orange).
2. **Vier Rollen, mehr nicht:** Grund, Schrift, stille Zweitfläche (derselbe Farbton, 4 bis 8 % heller oder dunkler), ein Signal. `node <S>/werkzeug/farbe.mjs pruefe "#grund,#text,#flaeche,#signal"`.
3. **Woher das Signal?** Von einem kleinen Ding im Bild: Eigelb, Flicken, Kabel, Wanderweg-Gelb, Markierspray. Kommt es im Bild nicht vor, braucht es einen Grund, den die Kundschaft kennt (Sicherheit ist rot, Tickets sind gelb).
4. **Passt es zur Sache?** Frag, welche Farben jemand aus der Branche erwartet, und weich höchstens in einem Punkt ab. Entwicklerwerkzeug: Neutralgrau, Schwarz oder Weiss, dazu Blau oder eine Terminalfarbe; Tannengrün mit Rosa wirkt dort fremd. Hofladen: kein Neon. Lernen: freundlich heisst eine frische Farbe und viel Weiss, nicht vier.
5. **Eine satte Vollfläche** ist erlaubt, wenn sie die Farbe des Dings oder der Marke ist (Dose, Verpackung, Trikot) und das Foto darauf dasselbe Licht hat. Danach wird es neutral. Zwei verschiedene satte Flächen wechseln sich nicht ab.
6. **Mehrere Sorten oder Zustände:** Die Farbe steckt im Ding oder in einem kleinen Zeichen, nicht im ganzen Hintergrund.

## Probe
`sehen.mjs` misst am Schluss die bunten Flächen und meldet `ACHTUNG zu bunt`. Das ernst nehmen: Von den Seiten, die ein Mensch blind als «too much» oder «komische Farben» bezeichnet hat, schlug die Messung bei drei von vier an, bei seinen Favoriten bei keiner. Die vierte war Dunkelgrün mit Rosa auf einem Dashboard: Das misst kein Werkzeug, das musst du sehen.
Hilft nichts: alle Flächen auf Grau stellen. Wirkt die Seite jetzt besser, waren die Farben Schminke.
