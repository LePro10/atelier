# Atelier

**Ein Designstudio als Skill für Claude Code.** Du sagst, was du brauchst: Landingpage, Werbung, Dashboard oder App-Screen.
Claude arbeitet dann wie ein kleines Studio: zuerst gute Arbeiten ansehen, eine Idee finden, die nur zu dieser Sache passt, echte Bilder herstellen, bauen,
sich von jemand Fremdem kritisieren lassen und die schwächste Stelle neu machen.

![Neun Seiten, die mit Atelier entstanden sind](docs/images/hero.webp)

[English version with gallery, numbers and details](README.md)

## Installieren

In Claude Code:

```
/plugin marketplace add LePro10/atelier
/plugin install atelier@atelier
```

Oder den Ordner selbst kopieren: `git clone https://github.com/LePro10/atelier && ./atelier/install.sh`

Danach Claude Code in einem beliebigen Ordner starten, hineinlegen, was es gibt (Fotos, Preise, Texte, Logo), und einfach sagen, was du willst.

| Du sagst | Du bekommst |
|---|---|
| «mach eine Landingpage für …» | den ganzen Ablauf, etwa 20 bis 60 Minuten |
| «schnell ein Entwurf für …» | eine Richtung, 3 bis 20 Minuten, meist unter 10 |
| «mutiger», «ruhiger», «dunkler» | dieselbe Seite, um dieselbe Idee neu gebaut |
| «andere Richtung» | eine der zwei anderen Richtungen, die schon skizziert sind |
| «drei Bilder für Instagram und ein kurzes Video» | Werbung im Stil der Seite |

**Nötig:** macOS, Node.js ab Version 20 und Google Chrome. Für Fotos zusätzlich `brew install ffmpeg webp`. Blender ist freiwillig und macht Produktbilder viel besser.
Linux und Windows sollten grösstenteils gehen, sind aber nicht getestet.

## Gut zu wissen

- In 15 Vergleichen ohne Beschriftung gegen dasselbe Modell ohne Skill hat ein Mensch jedes Mal Atelier gewählt, die KI-Prüfer in allen 51 Urteilen (17 Aufgaben) auch. Der Mensch ist aber der Autor dieses Projekts, die Prüfer sind selbst Claude, und neben echten Studio-Seiten erkennen sie die Seiten weiterhin als KI-Arbeit. Mehr dazu in [docs/benchmark.md](docs/benchmark.md).
- Eine ganze Seite kostet etwa fünfmal so viele Tokens wie ohne Skill.
- Jede Seite bekommt eine Liste, woher die Bilder stammen und was du vor einer Veröffentlichung ersetzen solltest.

Lizenz: [MIT](LICENSE) für Code und Texte, Fotos und fremder Code siehe [CREDITS.md](CREDITS.md).
