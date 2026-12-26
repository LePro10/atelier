#!/bin/sh
# Copies the skill to ~/.claude/skills/atelier. Undo: rm -r ~/.claude/skills/atelier
set -e
SRC="$(cd "$(dirname "$0")" && pwd)/skills/atelier"; DST="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills/atelier"
[ -f "$SRC/SKILL.md" ] || { echo "Not found: $SRC"; exit 1; }
if [ -d "$DST" ]; then OLD="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills-old/atelier-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$(dirname "$OLD")"; mv "$DST" "$OLD"; echo "Previous version moved to $OLD"; fi
mkdir -p "$DST"; cp -R "$SRC/." "$DST/"
command -v node >/dev/null || echo "Missing: Node.js 20 or newer (required)"
command -v ffmpeg >/dev/null || echo "Missing: ffmpeg (needed for photos, brew install ffmpeg)"
command -v cwebp >/dev/null || echo "Missing: cwebp (needed for WebP images, brew install webp)"
[ -x /Applications/Blender.app/Contents/MacOS/Blender ] || command -v blender >/dev/null || echo "Note: without Blender, product images come from photos or real-time 3D instead"
echo "Installed: $DST"
echo "Try it: open Claude Code in an empty folder and ask for a landing page."
