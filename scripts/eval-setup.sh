#!/bin/sh
# Starts one eval run (docs/eval/README.md): a fresh branch from eval/base with only the
# condition's AI setup left in it, and the prompt copied to the clipboard.
#
#   sh scripts/eval-setup.sh <A|B|C> <1-5>
#
#   A = no rules:      CLAUDE.md and .mcp.json removed
#   B = rules only:    .mcp.json removed (no Storybook MCP)
#   C = rules + MCP:   nothing removed; Storybook must be running (npm run storybook)
#
# In every condition the eval and case-study material is removed too, so the AI can't read
# the rubric, the prompts or notes about earlier runs.
set -e

cond="$1"; n="$2"
case "$cond" in A|B|C) ;; *) echo "Condition must be A, B or C"; exit 1 ;; esac
case "$n" in 1|2|3|4|5) ;; *) echo "Prompt number must be 1-5"; exit 1 ;; esac

if [ -n "$(git status --porcelain)" ]; then
  echo "You have uncommitted changes. Commit or stash them first."; exit 1
fi

git fetch -q origin
prompt=$(ls docs/eval/prompts/p"$n"-*.md)
run="eval/$cond$n"

# Copy the prompt before it's removed from the branch.
if command -v pbcopy >/dev/null 2>&1; then pbcopy < "$prompt"; copied="copied to the clipboard"; else copied="not copied (no pbcopy)"; fi
cp "$prompt" "${TMPDIR:-/tmp}/eval-prompt.md"

git checkout -q -b "$run" origin/eval/base

# Material the AI must not see in any condition.
git rm -rq --ignore-unmatch docs/eval docs/case-study docs/ai-prototyping.md learnings.md \
  scripts/eval-setup.sh scripts/eval-check.mjs
case "$cond" in
  A) git rm -q --ignore-unmatch CLAUDE.md .mcp.json ;;
  B) git rm -q --ignore-unmatch .mcp.json ;;
esac
git commit -qm "eval setup: condition $cond, prompt $n"

echo ""
echo "Branch $run is ready. Prompt: $prompt ($copied; also in ${TMPDIR:-/tmp}/eval-prompt.md)"
echo ""
[ "$cond" = "C" ] && echo "Condition C: make sure 'npm run storybook' is running in another tab."
echo "1. Start a NEW session: claude      (not --continue)"
echo "2. Check /mcp: storybook must be $( [ "$cond" = "C" ] && echo "connected" || echo "absent" )."
echo "3. Paste the prompt. Don't help. If it asks a question, answer only: Use your best judgment."
echo "4. When it's done: /export eval-transcript.txt   (saves the conversation in the repo folder)"
echo "5. Then:"
echo "   git add -A && git commit -m \"eval $cond$n: result (<minutes> min, <questions> questions)\""
echo "   git push -u origin $run && git checkout main"
