import { Effect, FileSystem, Path } from 'effect'
import { Command, Flag, Prompt } from 'effect/cli'

import { ProgramService } from '#scripts/scripts-program.service'
import { mainTreeOf, readGit } from '#scripts/worktree/git'
import { WorktreeEnvMissingError, WorktreeNameTakenError } from '#scripts/worktree/worktree.model'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'
import { WorktreeSetup } from '#scripts/worktree/worktree-setup'

const isLink = (info: FileSystem.File.Info) => info.type === 'SymbolicLink'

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

export const createWorktree = Command.make('create-worktree', { app, name, keep }, (flags) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const programs = yield* ProgramService

    const stage = yield* WorktreePolicy.ensureStage(WorktreeSetup.buildStage(flags.app, flags.name))

    const tree = yield* readGit(['rev-parse', '--show-toplevel'])
    const main = yield* mainTreeOf(tree)
    const mainDotEnv = yield* fs
      .readFileString(path.join(main, '.env'))
      .pipe(
        Effect.catchReason('PlatformError', 'NotFound', () =>
          Effect.fail(new WorktreeEnvMissingError({ main })),
        ),
      )

    const here = path.basename(tree)
    const link = path.join(path.dirname(tree), flags.name)
    if (here !== flags.name)
      yield* fs
        .symlink(here, link)
        .pipe(
          Effect.catchReason('PlatformError', 'AlreadyExists', () =>
            fs
              .lstat(link)
              .pipe(Effect.filterOrFail(isLink, () => new WorktreeNameTakenError({ path: link }))),
          ),
        )

    if (!flags.keep)
      yield* programs.run('git', ['branch', '-m', WorktreeSetup.buildBranch(flags.name)])

    yield* fs.writeFileString(path.join(tree, '.env'), WorktreeSetup.buildDotEnv(mainDotEnv, stage))
  }),
).pipe(
  Command.withDescription(
    "Set up a linked worktree: its branch wt/<name>, a symlink <name> beside it, its .env with the main tree's key and its stage",
  ),
)
