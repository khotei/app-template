#!/bin/sh
# Sets up a worktree, run inside it by `make worktree NAME=<name> [KEEP=1]`: the branch wt/<name>
# (with KEEP=1 the branch stays, for a worktree on a ticket branch), a symlink <name> beside the
# folder, its .env (the main tree's secrets and the tree's stage, <app name>_<name>:
# docs/knowledge/tooling.md › Worktrees) and its dependencies. Every step is safe to repeat, so a
# rerun finishes a run that failed midway.
set -eu
NAME=$1
KEEP=${2:-}
APP=$3
refuse() { printf 'refused: %s\n' "$1" >&2; exit 1; }
common=$(git rev-parse --path-format=absolute --git-common-dir)
main=$(dirname "$common")
[ ! "$main" -ef . ] || refuse 'this is the main tree, the source of every .env'
[ -n "$KEEP" ] || git branch -m "wt/$NAME"
here=$(basename "$PWD")
[ "$here" = "$NAME" ] || [ -L "../$NAME" ] || ln -s "$here" "../$NAME"
secrets='ANTHROPIC_API_KEY'
grep -E "^($secrets)=" "$main/.env" > .env || true
printf 'STAGE="%s_%s"\n' "$APP" "$NAME" >> .env
bun install
