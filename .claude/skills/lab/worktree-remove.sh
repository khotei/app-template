#!/bin/sh
# Removes a worktree, run from the main tree by `make worktree-remove DIR=<path>`: destroys its
# stage by its own `make reset`, removes it and the symlink naming it, and keeps its branch.
# Refuses, before its reset, a tree git would not remove (the main tree, uncommitted work), and a
# tree whose floci image differs from the running alchemy-floci's: Alchemy would recreate the
# shared container for its reset, which empties every tree's stage
# (docs/knowledge/tooling.md › Worktrees).
set -eu
refuse() { printf 'refused: %s\n' "$1" >&2; exit 1; }
[ -n "${1:-}" ] || refuse 'usage: make worktree-remove DIR=<worktree path>'
dir=$(cd "$1" && pwd -P)
own=$(git -C "$dir" rev-parse --path-format=absolute --git-dir)
common=$(git -C "$dir" rev-parse --path-format=absolute --git-common-dir)
[ "$own" != "$common" ] || refuse "$dir is the main tree, which git worktree remove keeps"
changes=$(git -C "$dir" status --porcelain)
[ -z "$changes" ] ||
  refuse "$dir has uncommitted work, which git worktree remove keeps: commit or drop it first"
# The image its reset asks for: a pin in its stacks' code, else its Alchemy's default.
pin=$(git -C "$dir" grep -hoE 'ghcr\.io/alchemy-run/floci:[^"'\'' ]+' -- 'deployment/*.ts' | head -n 1)
default=$(grep -hoE 'ghcr\.io/alchemy-run/floci:[^"]+' \
  "$dir/deployment/node_modules/@alchemy.run/aws/src/Local/Floci.ts" 2>/dev/null || true)
image=${pin:-$default}
running=$(docker inspect --format '{{.Config.Image}}' alchemy-floci 2>/dev/null || true)
[ -z "$image" ] || [ -z "$running" ] || [ "$image" = "$running" ] ||
  refuse "$dir runs floci on $image, alchemy-floci on $running: its reset would recreate \
alchemy-floci and empty every tree's stage"
branch=$(git -C "$dir" branch --show-current)
printf 'Remove %s and destroy its stage, its dev data with it? [y/N] ' "$dir"
read -r answer
[ "$answer" = y ] || refuse 'not confirmed'
make -C "$dir" reset
git worktree remove "$dir"
name=$(basename "$dir")
for link in "$(dirname "$dir")"/*; do
  [ -L "$link" ] || continue
  target=$(readlink "$link")
  [ "$target" != "$name" ] || rm "$link"
done
printf 'Removed %s; its branch %s stays: git branch -D %s deletes it.\n' "$dir" "$branch" "$branch"
