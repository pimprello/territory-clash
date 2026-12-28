#!/usr/bin/env bash
# Puts finished recordings on the branch "voice" (always one commit, so the repo never grows):  bash history/studio/voice/keep.sh <folder with <slug>.wav and <slug>.json>
# Recordings already there stay, a new one of the same name replaces the old.   Fetch one:  git fetch -q --depth 1 origin voice && git show FETCH_HEAD:<slug>.wav > <slug>.wav
set -euo pipefail
dir=$(cd "$1" && pwd); cd "$(git rev-parse --show-toplevel)"; export GIT_INDEX_FILE; GIT_INDEX_FILE=$(mktemp -u); trap 'rm -f "$GIT_INDEX_FILE"' EXIT
if [ -n "$(git ls-remote --heads origin voice)" ]; then git fetch -q --depth 1 origin +refs/heads/voice:refs/remotes/origin/voice; old=$(git rev-parse origin/voice); git read-tree "$old"; else old=; git read-tree --empty; fi
for f in "$dir"/*.wav; do s=$(basename "$f" .wav); [ -f "$dir/$s.json" ] || continue; for x in wav json; do git update-index --add --cacheinfo "100644,$(git hash-object -w "$dir/$s.$x"),$s.$x"; done; done
c=$(git commit-tree "$(git write-tree)" -m "Recordings of the narrator"); git push -q --force-with-lease="voice:$old" origin "$c:refs/heads/voice"; git ls-tree -r --name-only "$c"
