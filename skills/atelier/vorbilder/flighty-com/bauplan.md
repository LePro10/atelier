# Flighty – Flug-App, ein Telefon durch drei Reisephasen
**Warum es wirkt:** Hand und Telefon bleiben an derselben Stelle, während Bildschirm, Licht und Umgebung wechseln (weisser Tag vor dem Flug, violette Nacht nach der Landung). Der Nutzen wird als Zeitablauf gezeigt statt als Merkmalliste.
**Erster Bildschirm:** Titel mittig 65 px, darunter 3 Zeilen Text und zwei Auszeichnungen. Telefon in echter Hand, 256 px breit (18vw), ab y=444, unten angeschnitten. Links und rechts je vier Meldungen, abwechselnd deutlich und fast unsichtbar, sie rutschen hinter Telefon und Daumen. Unten schwebt eine schwarze Leiste (528×43 px) mit vier Phasen, die aktive gelb.
**Schrift:** System (SF Pro) 65 px (4.5vw), 700, Zeilenhöhe 1.2, −0.02em; Abschnitte 56 px, Zeilenhöhe 1.0; Kacheltitel 32 px, 600; Text 22/17 px. Zitate in EB Garamond 700. Frei: «Inter» mit −0.02em.
**Farbe:** Hell #FFFFFF mit #FAFAFA-Kacheln, dunkel #05010D (Grund) und #1E015D bis #22016C (Leuchten hinter dem Telefon). #F9BC00 nur für die aktive Phase und Gate-Schilder, wie am Flughafen. Jede Kachel hat einen eigenen Stimmungston: Nachtblau, Abendrot, Orange, Dunkelgrün.
**Bildsprache:** Fotografierte Hand mit Studiolicht, Oberfläche eingesetzt. Im Dunkeln trifft das Licht des Displays Finger und Umgebung. Selbst: Hand mit grünem Schirm fotografieren oder suchen, Oberfläche perspektivisch einsetzen, hinter dem Telefon `radial-gradient` im Ton des Displays.
**Abfolge:** Heller Hero → Phasenwechsel ins Dunkle → Medienlogos → grosse Kachel plus vier Kacheln mit eigenen Szenen → Import → harter Wechsel auf Weiss: Freunde und Familie. Dunkel steht für Technik, Hell für Menschen.
**Bewegung:** Beim Laden steht alles. Zwischen d0 und d1 bleibt das Telefon auf gleicher x-Position, Inhalt, Grund und aktive Phase wechseln. Menü wird beim Scrollen zur Pille.
**Nimm davon:**
- Telefon `position:sticky`, 3 Szenen zu je 100vh; Schirm, Hintergrund und Phasenleiste wechseln gemeinsam.
- Schwebende Meldungen mit echtem, genauem Text («Mom landed in New York, 6:32am (22m early)»), Deckkraft im Wechsel 100 % und 15 %, vom Produkt überdeckt.
- Kacheltext ohne Titelzeile: erster Satz weiss 600, Rest grau im selben Absatz und Grad (17 px). Darunter eine Szene, die unten angeschnitten ist.
**Lass weg:** Mittiger Titel plus Auszeichnungen und das graue Logoraster (d2) sind Standard. Blaue Aktionsleiste oben stört auf jedem Schirm.
