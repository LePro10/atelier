# Contributing

Thanks for helping. Three things are especially welcome:

1. **Pages that look generated.** Open an issue with the exact prompt, a screenshot and one sentence on what gives it away.
2. **References.** A site worth learning from, with a short breakdown (`skills/atelier/vorbilder/<name>/bauplan.md`) and one line in an `index-*.jsonl`. No screenshots of other people's sites in this repository, only text and the link.
3. **Techniques.** One self-contained HTML file in `skills/atelier/technik/` whose head comment says what it is for, why it works, when not to use it, and which values to turn. Then run `node skills/atelier/werkzeug/verzeichnis.mjs`.

## Ground rules

- The skill is written in Swiss German spelling (no ß). Keep new skill text in German and short. The README is in English.
- Measure changes to `SKILL.md`: run at least two briefs with and without your change (`bench/run.sh`, `bench/duel.mjs`) and paste the verdicts into the pull request.
- Every new image needs a line in [CREDITS.md](CREDITS.md) with source and license.
- Before you open a pull request: `node .github/check.mjs`.
