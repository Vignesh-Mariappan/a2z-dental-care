#!/usr/bin/env bash
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if ! out=$(npx tsc --noEmit 2>&1); then
  printf "Typecheck failed. Fix before marking this task complete:\n%s\n" "$(echo "$out" | tail -40)" >&2; exit 2
fi
if ! out=$(npx eslint . --max-warnings=0 2>&1); then
  printf "Lint failed. Fix before marking this task complete:\n%s\n" "$(echo "$out" | tail -40)" >&2; exit 2
fi
exit 0