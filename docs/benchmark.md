# Benchmark

How we checked whether Atelier helps, what came out, and where the numbers are weak.

## Setup

- **Briefs.** Everyday requests the way people really type them, some with a folder of facts, some just one line. All of them are in [`bench/tasks`](../bench/tasks) (in German).
- **Two runs per brief.** Same model (Claude Opus 5.6), same tools, same machine, each in its own empty folder. The only difference: one of them has the skill.
- **Blind duel.** Three fresh judges per pair. They see the brief and screenshots of the first screens, the scroll and the phone view. They do not know what the difference is, and left and right are swapped between judges.
- **What they return.** A winner, a studio score (10 = could win an award, 5 = decent agency, 0 = page builder) and an AI look score (10 = obviously generated).

## Results

<!-- TABLE -->
| Task | Atelier run | Opponent | Wins | Studio | AI look |
|---|---|---|---|---|---|
| agenten | v7-agenten-1 | ohne-agenten-1 | 3 of 3 | 8.3 vs 6.0 | 2.0 vs 4.7 |
| bakery | v12-bakery-1 | ohne-bakery-1 | 3 of 3 | 7.8 vs 5.2 | 2.0 vs 5.0 |
| beleg | v9-beleg-1 | ohne-beleg-1 | 3 of 3 | 8.1 vs 5.4 | 2.0 vs 5.0 |
| coiffeur | v12-coiffeur-1 | ohne-coiffeur-1 | 3 of 3 | 7.7 vs 5.3 | 2.3 vs 5.5 |
| festival | v6-festival-1 | ohne-festival-2 | 3 of 3 | 8.7 vs 5.7 | 2.0 vs 4.7 |
| gym | v10-gym-1 | ohne-gym-1 | 3 of 3 | 7.7 vs 5.7 | 2.7 vs 4.0 |
| honig | v7-honig-1 | ohne-honig-1 | 3 of 3 | 7.8 vs 6.2 | 2.5 vs 4.3 |
| huette | v6-huette-1 | ohne-huette-1 | 3 of 3 | 7.7 vs 5.7 | 3.0 vs 5.0 |
| kopfhoerer | v6-kopfhoerer-1 | ohne-kopfhoerer-1 | 3 of 3 | 8.0 vs 6.2 | 3.0 vs 4.7 |
| lampe | v3-lampe-1 | ohne-lampe-1 | 3 of 3 | 8.0 vs 5.0 | 3.0 vs 5.7 |
| lernapp | v7-lernapp-1 | ohne-lernapp-1 | 3 of 3 | 8.0 vs 5.0 | 2.0 vs 5.0 |
| mate | v10-mate-1 | ohne-mate-1 | 3 of 3 | 8.1 vs 6.2 | 2.2 vs 4.0 |
| ramen | v7-ramen-1 | ohne-ramen-1 | 3 of 3 | 8.3 vs 6.3 | 2.2 vs 3.5 |
| schreinerei | v1-schreinerei-1 | ohne-schreinerei-1 | 3 of 3 | 8.5 vs 5.5 | 2.0 vs 4.7 |
| server | v5-server-1 | ohne-server-1 | 3 of 3 | 8.3 vs 5.3 | 2.3 vs 4.3 |
| veloabo | v6-veloabo-1 | ohne-veloabo-1 | 3 of 3 | 8.0 vs 3.7 | 2.0 vs 6.0 |
| wetter | v10-wetter-1 | ohne-wetter-1 | 3 of 3 | 8.0 vs 4.0 | 2.0 vs 6.0 |

**Total: 17 tasks, 51 of 51 verdicts won, studio 8.1 vs 5.4, AI look 2.3 vs 4.8.** ("ohne" is German for "without".)

### Version against version

| Task | Atelier run | Opponent | Wins | Studio | AI look |
|---|---|---|---|---|---|
| agenten | v11-agenten-1 | v7-agenten-1 | 0 of 3 | 6.3 vs 8.2 | 4.0 vs 2.0 |
| bakery | v12-bakery-1 | v11-bakery-1 | 3 of 3 | 7.7 vs 6.0 | 2.3 vs 4.3 |
| coiffeur | v13-coiffeur-1 | v12-coiffeur-1 | 0 of 3 | 6.3 vs 7.5 | 4.2 vs 2.8 |
| lernapp | v11-lernapp-1 | v7-lernapp-1 | 0 of 3 | 6.1 vs 8.1 | 3.8 vs 2.3 |
| veloabo | v11-veloabo-1 | v6-veloabo-1 | 0 of 3 | 5.7 vs 7.7 | 5.0 vs 2.0 |
| veloabo | v12-veloabo-1 | v6-veloabo-1 | 0 of 3 | 6.4 vs 7.6 | 3.7 vs 2.3 |
| veloabo | v13-veloabo-1 | v6-veloabo-1 | 0 of 3 | 6.2 vs 7.7 | 4.0 vs 2.2 |
| veloabo | v8-veloabo-mutiger | v6-veloabo-1 | 3 of 3 | 8.0 vs 6.5 | 2.0 vs 3.0 |

Versions 11 to 13 came after the human vote below and follow its comments: calmer, fewer colours, more real photos. The AI judges do not reward that. They prefer the older and louder dashboard, vocabulary app and bike page every time, among them the dashboard and the app the person had called too wild. We kept the calmer direction. Whether a person prefers the new pages too has not been tested yet.

One change did come from the judges: version 11 was too tame for the quick drafts, so version 12 got the rule that picture and type have to belong together. `v8-veloabo-mutiger` is the page after "make it bolder".

## A person votes

After the AI judges, the author of this project went through the same pairs in a small voting site: both real pages side by side to scroll and click, sides shuffled, no labels, a comment field for every pair.

- Atelier against no skill: **15 of 15** briefs for Atelier (the bakery and the hairdresser came later and were only seen by AI judges). Two of these finals were decided within a few seconds, because the page had already been judged one round earlier.
- Where two Atelier versions met, the person picked the **calm** bike page over the "bolder" one (all three AI judges had picked the bolder one), the **light** server dashboard over the dark one, and the ramen page with **one large real bowl** over a more inventive one with drawings.

It is one voter with a stake in the project, who had seen some of the pages before. The value is less in the score than in the comments. What changed in the skill because of them:

- Real photos down to the footer. Drawn stand-ins for food, places, glass or people are no longer allowed.
- A colour step with a tool that takes palettes from the photo and warns when a page gets too colourful.
- One idea in which picture and type belong together, and which comes back where people buy, instead of several effects. "Bolder" now means a larger, clearer main image, not more things on it.
- A three second test: a stranger has to say what it is and what to do.
- Huge type only for the sentence that matters.

## Next to real studios

We also mixed Atelier pages into rows of pages from well-known studios and asked the judges which ones were made by AI. They picked out the Atelier pages with 68 to 92 percent confidence. So the pages are clearly better than without the skill, and still recognisable for a trained eye.

## Cost

| | Without | With Atelier |
|---|---|---|
| Full page | mostly 4 to 9 minutes, twice around 20 | 20 to 60 minutes |
| "Quick draft" | 2 to 5 minutes | 3 to 20 minutes, mostly under 10 |
| Tokens | 1× | about 5× |

## Weak spots

- **The AI judges are the same model family as the builder.** They may share its taste, and they are more easily impressed by loud pages than the person was.
- **One human voter,** and not an independent one.
- **One pair per brief.** A single run can be lucky or unlucky. The table shows consistency across briefs, not within one.
- **Versions 1 to 12.** The runs were made while the skill was being built, so the table mixes versions. Each brief was judged with one Atelier run, not with the best of several.
- **Interruptions.** Five Atelier runs were paused by a usage limit and resumed later. One baseline run (festival) failed and was repeated.
- **Not in the table.** An advertising brief whose Atelier run was stopped before it finished, a second ramen page that was never put through a duel, and a brief based on a private project, and a lemonade page whose run was stopped because Blender used too much memory. That bug is fixed: a separate watchdog now ends a render above about a quarter of the memory.

## Run it yourself

```
cd bench
./run.sh with-honig honig ../skills/atelier
./run.sh without-honig honig
node duel.mjs honig with-honig without-honig 3
node table.mjs
```

This starts real Claude runs and uses your plan or API credit. Runs may need more permissions than `acceptEdits`; set `PERMISSIONS=bypassPermissions` only inside a sandbox or a throwaway machine.
