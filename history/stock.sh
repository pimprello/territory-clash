#!/usr/bin/env bash
# The finished videos wait on the branch "stock", which always holds a single commit, so the repo never grows.
#   bash history/stock.sh add <file.mp4> [more.mp4]   add videos, named <slug>.mp4 (over 90 MB is split into parts)
#   bash history/stock.sh drop <slug>                 take one away (the posting job does this after a post)
#   bash history/stock.sh list                        what is waiting
#   bash history/stock.sh get <slug> <output.mp4>     fetch one video
set -euo pipefail
cmd=${1:?add, drop, list or get}; shift
export GIT_INDEX_FILE; GIT_INDEX_FILE=$(mktemp -u); T=$(mktemp -d); trap 'rm -rf "$T" "$GIT_INDEX_FILE"' EXIT
load() { rm -f "$GIT_INDEX_FILE"
  if [ -n "$(git ls-remote --heads origin stock)" ]; then git fetch -q --depth 1 --filter=blob:none origin +refs/heads/stock:refs/remotes/origin/stock; old=$(git rev-parse origin/stock); git read-tree "$old"; else old=; git read-tree --empty; fi; }
save() { local c; c=$(git commit-tree "$(git write-tree --missing-ok)" -m "$1"); git push -q --force-with-lease="stock:$old" origin "$c:refs/heads/stock"; }
drop() { git ls-files | { grep -E "^$1\.mp4(\.[0-9]+)?$" || true; } | git update-index --force-remove --stdin; }
load
case $cmd in
  list) git ls-files;;
  get) git ls-files | grep -E "^$1\.mp4(\.[0-9]+)?$" | sort > "$T/l"; : > "$2"; while read -r f; do git cat-file blob "origin/stock:$f" >> "$2"; done < "$T/l";;
  drop) drop "$1"; save "Waiting videos (without $1)";;
  add) for f in "$@"; do n=$(basename "$f"); s=${n%.mp4}; [[ $s =~ ^[a-z0-9-]+$ && $n == *.mp4 ]] || { echo "name it <slug>.mp4, small letters, digits and - only: $n"; exit 1; }; drop "$s"
      if [ "$(stat -c %s "$f")" -gt 90000000 ]; then split -b 90000000 -d -a 2 "$f" "$T/$n."; else cp "$f" "$T/$n"; fi
      for p in "$T/$n"*; do git update-index --add --cacheinfo "100644,$(git hash-object -w "$p"),$(basename "$p")"; rm "$p"; done; done
    save "Waiting videos";;
  *) echo "add, drop, list or get"; exit 1;;
esac
