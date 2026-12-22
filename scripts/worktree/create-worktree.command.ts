import { Effect } from 'effect'
import { Command, Flag, Prompt } from 'effect/cli'

import { WorktreeService } from '#scripts/worktree/worktree.service'

const app = Flag.String('app').pipe(
  Flag.withDescription('The app name, the first part of the stage <app>_<name>'),
)

const name = Flag.String('name').pipe(
  Flag.withDescription(
    'The worktree name: its branch wt/<name>, its symlink, its stage. Default: asked on a terminal',
  ),
  Flag.withFallbackPrompt(Prompt.String({ message: 'Worktree name' })),
)

const keep = Flag.Boolean('keep').pipe(
  Flag.withDefault(false),
  Flag.withDescription('Keep the branch, for a worktree on a ticket branch. Default: wt/<name>'),
)

export const createWorktree = Command.make('create-worktree', { app, keep, name }, (flags) =>
  Effect.gen(function* () {
    const worktrees = yield* WorktreeService
    yield* worktrees.create(flags)
  }),
).pipe(
  Command.withDescription(
    "Set up a linked worktree: its branch wt/<name>, a symlink <name> beside it, its .env with the main tree's key, its stage and a port base whose ports no other tree's overlap",
  ),
)
