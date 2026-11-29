#!/bin/sh
# Sets up a worktree, run inside it by `make worktree N=<n> NAME=<name> [KEEP=1]`: the branch
# wt/<name> (with KEEP=1 the branch stays, for a worktree on a ticket branch), a symlink <name>
# beside the folder, its .env (WORKTREE_N, from which the dev stack derives the tree's ports, and
# the main tree's secrets: docs/knowledge/tooling.md › Worktrees) and its dependencies. Every step
# is safe to repeat, so a rerun with the same N finishes a run that failed midway.
set -eu
N=$1
NAME=$2
KEEP=${3:-}
refuse() { printf 'refused: %s\n' "$1" >&2; exit 1; }
# A leading zero would read as octal.
case $N in '' | *[!0-9]* | 0*) refuse 'N counts worktrees from 1; the main tree is 0' ;; esac
common=$(git rev-parse --path-format=absolute --git-common-dir)
main=$(dirname "$common")
[ ! "$main" -ef . ] || refuse 'this is the main tree, the source of every .env'
number="WORKTREE_N=$N"
# Two trees on one N would share their host ports.
trees=$(git worktree list --porcelain)
printf '%s\n' "$trees" | sed -n 's/^worktree //p' | while IFS= read -r tree; do
  [ "$tree" -ef . ] || ! grep -qxF "$number" "$tree/.env" 2> /dev/null ||
    refuse "N=$N is already the number in $tree/.env"
done
[ -n "$KEEP" ] || git branch -m "wt/$NAME"
here=$(basename "$PWD")
[ "$here" = "$NAME" ] || [ -L "../$NAME" ] || ln -s "$here" "../$NAME"
secrets='ANTHROPIC_API_KEY'
{
  grep -E "^($secrets)=" "$main/.env" || true
  printf '%s\n' "$number"
} > .env
bun install
