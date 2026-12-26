#!/bin/sh
# One isolated run: ./run.sh <name> <task> [skill folder]      e.g.  ./run.sh with-honig honig ../skills/atelier
#                                                                     ./run.sh without-honig honig
# Both sides get the same model and the same tools. The only difference is the skill. Costs real tokens.
set -eu
BENCH="$(cd "$(dirname "$0")" && pwd)"; NAME="$1"; TASK="$2"; SKILL="${3:-}"; [ -n "$SKILL" ] && SKILL="$(cd "$SKILL" && pwd)"
OUT="$BENCH/runs/$NAME"; BOX="$(mktemp -d)/$NAME"; [ -e "$OUT" ] && { echo "Run $NAME already exists"; exit 1; }
mkdir -p "$BOX" "$OUT"; [ -d "$BENCH/tasks/$TASK/projekt" ] && cp -R "$BENCH/tasks/$TASK/projekt/." "$BOX/"
if [ -n "$SKILL" ]; then mkdir -p "$BOX/.claude/skills"; cp -R "$SKILL" "$BOX/.claude/skills/atelier"; fi
cd "$BOX"
claude -p "$(cat "$BENCH/tasks/$TASK/prompt.txt")" --model "${MODEL:-claude-opus-5-6}" --setting-sources project --strict-mcp-config \
  --permission-mode "${PERMISSIONS:-acceptEdits}" --no-session-persistence --output-format stream-json --verbose < /dev/null > "$OUT/log.jsonl" 2> "$OUT/errors.log" || true
[ -d ausgabe ] && cp -R ausgabe "$OUT/ausgabe"; [ -d entwurf ] && cp -R entwurf "$OUT/entwurf"
node "$BENCH/../skills/atelier/werkzeug/sehen.mjs" "$OUT/ausgabe" --aus "$OUT/blicke" | tail -5
