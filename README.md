# Atelier

**A design studio as a skill for Claude Code.** Ask for a landing page, a product ad, a dashboard or an app screen,
and Claude works like a small studio: it looks at great work first, finds one idea that only fits your subject, makes real images,
builds, gets criticised by a stranger, and rebuilds the weakest part.

![Nine pages made with Atelier, playing side by side: a bakery, a ramen bar, a joinery, a mate drink, a table lamp, a dog walker, a hairdresser, a receipt app and a mountain hut](docs/images/hero.webp)

[Install](#install) · [Same prompt, with and without](#same-prompt-with-and-without) · [Gallery](#gallery) · [How it works](#how-it-works) · [Does it really help?](#does-it-really-help) · [Deutsch](README.de.md)

## Install

In Claude Code:

```
/plugin marketplace add LePro10/atelier
/plugin install atelier@atelier
```

Or copy the folder yourself:

```
git clone https://github.com/LePro10/atelier && ./atelier/install.sh
```

Then open Claude Code in any folder, put in what you have (photos, prices, texts, a logo) and say what you need:

> Make a landing page for my ramen bar, the details are in `info/`.

| You say | You get |
|---|---|
| "a landing page for …" | the full process, about 20 to 60 minutes |
| "just a quick draft of …" | one direction, 3 to 20 minutes, mostly under 10 |
| "bolder", "calmer", "darker" | the same page rebuilt around the same idea |
| "a different direction" | one of the two other directions it already sketched |
| "three images for Instagram and a short video" | ads and a film in the look of the page |

**You need** macOS, Node.js 20 or newer and Google Chrome. For photos also `ffmpeg` and `webp` (`brew install ffmpeg webp`).
[Blender](https://www.blender.org) is optional and makes product images much better. Linux and Windows should mostly work, but nobody has tested them yet.

## Same prompt, with and without

Same model, same tools, same brief. Left is Claude alone, right is Claude with Atelier.

<table>
<tr><th width="50%">Without</th><th width="50%">With Atelier</th></tr>
<tr><td><img src="docs/images/before-bakery.webp" alt="Light blue page with drawn terraced houses and an order form"></td><td><img src="docs/images/bakery.webp" alt="Red corrugated doors painted with the name have slid open and show sourdough loaves"></td></tr>
<tr><td><em>"quick draft please: landing page for my bakery in Bristol, it's called Early Doors"</em></td><td>The doors slide open when the page loads. Took 5 minutes.</td></tr>
<tr><td><img src="docs/images/before-hairdresser.webp" alt="Dark page with a violet and orange gradient wave"></td><td><img src="docs/images/hairdresser.webp" alt="Real scissors cut the name Morgenrot in two, the second half tips over and turns red"></td></tr>
<tr><td><em>Hairdresser in Bern, named after the red morning sky. Quick draft.</em></td><td>The scissors cut the name, the wall behind blushes. Took 5 minutes.</td></tr>
<tr><td><img src="docs/images/before-receipt.webp" alt="Yellow page with a drawn receipt"></td><td><img src="docs/images/receipt.webp" alt="A crumpled receipt sticking out of a denim pocket"></td></tr>
<tr><td><em>An app that files your receipts. "Please not another typical startup page."</em></td><td>Pull the receipt out of the pocket and it gets read.</td></tr>
<tr><td><img src="docs/images/before-joinery.webp" alt="White page with drawn furniture"></td><td><img src="docs/images/joinery.webp" alt="A fitted wardrobe under a sloping roof, the headline follows the slope"></td></tr>
<tr><td><em>A joinery in Winterthur that also takes quote requests.</em></td><td>The headline follows the slope of the roof.</td></tr>
</table>

## Gallery

Every page below came out of a single prompt, without a human touching it afterwards. The businesses are invented, and most pages are in German because the prompts were.

| | | |
|---|---|---|
| ![Mate drink](docs/images/mate.webp) | ![Ramen bar](docs/images/ramen.webp) | ![Open air festival](docs/images/festival.webp) |
| Mate drink for people at computers | Ramen bar | Open air in a gravel plant, 1,800 pebbles for 1,800 guests |
| ![Headphones](docs/images/headphones.webp) | ![Table lamp](docs/images/lamp.webp) | ![Honey](docs/images/honey.webp) |
| Headphones you can take apart | Table lamp, turn the glass to dim it | Honey from city rooftops |
| ![Mountain hut](docs/images/hut.webp) | ![Agent dashboard](docs/images/agents.webp) | ![Home server dashboard](docs/images/server.webp) |
| Mountain hut | Dashboard for AI agents | Dashboard for home servers |
| ![Bike subscription](docs/images/bike.webp) | ![Dog walking in Leeds: a retriever runs between the words Good and Legs](docs/images/dogs.webp) | ![Vocabulary app](docs/images/vocab.webp) |
| Bike subscription | Dog walker in Leeds, 6 minutes | Vocabulary app |

## How it works

1. **Understand.** Twelve things that only belong to this subject: objects, places, sounds, what goes wrong.
2. **Look.** 94 hand-picked sites and apps, each with a written breakdown of why it works. Claude opens fresh screenshots of the originals and borrows principles, never the look.
3. **Three ideas, three real first screens.** One from the object, one from a place or person, one from type or a process. Then it picks one.
4. **Make material.** Real photos, cut out and graded into one series. Products rendered in Blender. 3D, shaders and physics in the browser.
5. **Build.** 31 working [technique demos](skills/atelier/technik/INDEX.md) to learn from, 60 typefaces with notes on when to use them.
6. **Outside criticism.** A fresh agent sees only the screenshots and gives a grade. The weakest screen is redesigned, not polished, until the grade is at least 7 out of 10.
7. **Hand over.** An automatic check for broken links, contrast, file sizes, too many colours and invented facts.

There is no house style. Atelier remembers its last looks and has to move away from them.

## Does it really help?

<!-- NUMBERS -->
Each brief was built twice, once with the skill and once by the same model without it. Then the two pages met in an unlabelled duel.

| Who judged | Atelier won |
|---|---|
| A person, clicking through the real pages | **15 of 15** briefs |
| Three AI judges per brief, looking at screenshots | **51 of 51** votes, 17 briefs |

The AI judges rated the pages 8.1 out of 10 instead of 5.4 for studio quality, and 2.3 instead of 4.8 for "looks AI-made" (lower is better).

Read that with care:

- **It is one person, the author of this project,** who had seen some of the pages before. The sides were shuffled and unlabelled.
- **The AI judges are Claude too,** and they like it louder than people do. For the bike page all three picked the bolder version, the person picked the calm one. The skill now follows the person: real photos, few colours, one idea in which picture and type belong together.
- **It is not invisible.** Next to pages from real studios, the judges still spotted the Atelier pages as AI-made with 68 to 92 percent confidence.
- **It costs more.** About five times the tokens and 20 to 60 minutes for a full page.
- **The runs come from versions 1 to 12 of the skill,** tested while it was being built. The newest versions are calmer because the person asked for it. The AI judges still prefer the louder older pages, and nobody has put that to a human vote yet.

Method, briefs, all verdicts and the scripts: [docs/benchmark.md](docs/benchmark.md).

## Good to know

- **Language.** The skill is written in German. Claude reads it either way and builds your page in the language you write in.
- **Photos.** Without a key, Atelier searches free libraries. A free [Pexels key](https://www.pexels.com/api/) in `PEXELS_API_KEY` gives it far more to choose from. Every page gets a `BILDER.md` listing where each image comes from and what to replace before you publish.
- **Nothing invented.** No made-up customers, quotes or awards. What it had to assume is listed at the end.

## Contributing

Found a page that looks generated? That is the most useful bug report: open an [issue](https://github.com/LePro10/atelier/issues) with the prompt and a screenshot.
For code, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code and texts: [MIT](LICENSE). Photos and third-party code keep their own licenses, see [CREDITS.md](CREDITS.md).
