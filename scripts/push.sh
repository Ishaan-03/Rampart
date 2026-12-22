#!/usr/bin/env bash
# Pushes the last commit to a branch. If somebody pushed in between, it goes on top of their work and tries again.
# Usage: push.sh <branch>
set -euo pipefail
for _ in 1 2 3 4 5; do
  if git push origin "HEAD:$1"; then exit 0; fi
  git fetch origin "$1"
  git rebase FETCH_HEAD || { git rebase --abort; echo "::error::The new commit does not fit on top of $1."; exit 1; }
done
exit 1
