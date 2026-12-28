#!/usr/bin/env bash
# Passes one update from Rellz on to the video generator: adds it to notes.md on the branch "notes", which it reads between two steps.
#   bash history/tell.sh "<the instruction>"
# The repo is public: only the plain instruction, nothing private. The same update also goes, numbered, into /areas/chat-notes.md in memory.
set -euo pipefail
text=${1:?what is the update?}; cd "$(git rev-parse --show-toplevel)"
W=$(mktemp -d); trap 'git worktree remove --force "$W" 2>/dev/null || true' EXIT
for try in 1 2 3 4; do
  git fetch -q origin +refs/heads/notes:refs/remotes/origin/notes
  if [ -e "$W/.git" ]; then git -C "$W" reset -q --hard origin/notes; else git worktree add -q --detach "$W" origin/notes; fi
  printf '\n- %s London, update for everyone: %s\n' "$(TZ=Europe/London date '+%Y-%m-%d %H:%M')" "$text" >> "$W/notes.md"
  git -C "$W" commit -qam "Update for everyone"
  if git -C "$W" push -q origin HEAD:notes; then echo "told the generator"; exit 0; fi
  sleep $((try * 2))
done
echo "could not push the note: try again"; exit 1
