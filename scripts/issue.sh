#!/usr/bin/env bash
# Opens an issue unless one with the same title is already open. Usage: issue.sh "<title>" <body-file> [label]
set -euo pipefail
title=$1 body=$2 label=${3:-}
open=$(gh issue list --state open --limit 200 --json title --jq '.[].title')
if grep -Fxq -- "$title" <<<"$open"; then echo "Already open: $title"; exit 0; fi
[ -z "$label" ] || gh label create "$label" --force >/dev/null
gh issue create --title "$title" --body-file "$body" ${label:+--label "$label"}
