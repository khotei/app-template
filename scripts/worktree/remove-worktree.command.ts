import { Array as Arr, Console, Effect } from 'effect'
import { Command, Flag, Prompt } from 'effect/cli'

import { Confirmation, yes } from '#scripts/scripts-confirm'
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

export const removeWorktree = Command.make('remove-worktree', { dir, yes }, (flags) =>
  Effect.gen(function* () {
    const worktrees = yield* WorktreeService

    const worktree = yield* worktrees.getRemovable(flags.dir)
    yield* Confirmation.ask(
      `Remove ${worktree.tree} and destroy its stage, its dev data with it?`,
      { confirmed: flags.yes },
    )
    yield* worktrees.remove(worktree)

    yield* Console.log(
      `Removed ${worktree.tree}; its branch ${worktree.branch} stays: git branch -D ${worktree.branch} deletes it.`,
    )
  }),
).pipe(
  Command.withDescription(
    'Remove a worktree: destroy its stage, remove it and the symlink naming it; its branch stays',
  ),
)
