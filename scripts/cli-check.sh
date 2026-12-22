#!/usr/bin/env bash
# Runs cli-check.py with a pinned AWS CLI in its own virtual environment.
set -euo pipefail
venv="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/rampart-awscli-1.46.3"
if [ ! -x "$venv/bin/aws" ]; then
  python3 -m venv "$venv"
  "$venv/bin/pip" install --quiet --disable-pip-version-check awscli==1.46.3
fi
exec "$venv/bin/python" "$(dirname "$0")/cli-check.py" "$@"
