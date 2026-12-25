import { Array as Arr, Console, Effect, Option } from 'effect'
import { Command, Flag, Prompt } from 'effect/cli'

import { Confirmation, yes } from '#scripts/scripts-confirm'
import type { Worktree } from '#scripts/worktree/worktree.model'
import { WorktreeService } from '#scripts/worktree/worktree.service'

const pickWorktree = Effect.gen(function* () {
  const worktrees = yield* WorktreeService

  const linked = yield* worktrees.list()
  return Prompt.Select({
    choices: Arr.map(linked, ({ tree }) => ({ title: tree, value: tree })),
    message: 'Worktree to remove',
  })
}).pipe(
  Effect.orDie,
  // A fallback prompt is built over the CLI's environment alone, the spawner among it.
  Effect.provide(WorktreeService.layer),
)

const dir = Flag.String('dir').pipe(
  Flag.withDescription('The worktree to remove. Default: a pick from git worktree list'),
  Flag.withFallbackPrompt(pickWorktree),
)

/** What a removal left: the tree's branch, or the commit a tree on none stood at. */
const describeRemoved = ({ branch, head, tree }: Worktree) =>
  Option.match(branch, {
    onNone: () =>
      `Removed ${tree}, which stood on no branch, at ${head}: git branch <name> ${head} keeps its commits.`,
    onSome: (name) =>
      `Removed ${tree}; its branch ${name} stays: git branch -D ${name} deletes it.`,
  })

export const removeWorktree = Command.make('remove-worktree', { dir, yes }, (flags) =>
  Effect.gen(function* () {
    const worktrees = yield* WorktreeService

    const worktree = yield* worktrees.getRemovable(flags.dir)
    yield* Confirmation.ask(
      `Remove ${worktree.tree} and destroy its stage, its dev data with it?`,
      { confirmed: flags.yes },
    )
    const removed = yield* worktrees.remove(worktree)

    yield* Console.log(describeRemoved(removed))
  }),
).pipe(
  Command.withDescription(
    'Remove a worktree: destroy its stage, remove it and the symlink naming it; its branch stays',
  ),
)
