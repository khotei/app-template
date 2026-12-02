import { Array as Arr, Effect, FileSystem, flow, Path, Schema, String as Str } from 'effect'
import { Command, Flag, Prompt } from 'effect/cli'

import { runInForeground } from '#scripts/scripts-foreground'
import { mainTreeOf, readGit } from '#scripts/scripts-git'
import { StageInvalidError, StageName } from '#scripts/scripts-stage'

/** The main tree's secret a worktree's `.env` copies, by its whole line. */
const isSecret = Str.startsWith('ANTHROPIC_API_KEY=')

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

    const stage = `${flags.app}_${flags.name}`
    if (!Schema.is(StageName)(stage)) return yield* new StageInvalidError({ stage })

    const tree = yield* readGit(['rev-parse', '--show-toplevel'])
    const main = yield* mainTreeOf(tree)

    if (!flags.keep) yield* runInForeground('git', ['branch', '-m', `wt/${flags.name}`])

    const here = path.basename(tree)
    const link = path.join(path.dirname(tree), flags.name)
    const linked =
      here === flags.name ||
      (yield* fs.readLink(link).pipe(
        Effect.map((target) => target === here),
        Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeed(false)),
      ))
    if (!linked) yield* fs.symlink(here, link)

    const copied = yield* fs
      .readFileString(path.join(main, '.env'))
      .pipe(Effect.map(flow(Str.split('\n'), Arr.filter(isSecret))))
    const line = `STAGE="${stage}"`
    yield* fs.writeFileString(path.join(tree, '.env'), `${Arr.join([...copied, line], '\n')}\n`)
  }),
).pipe(
  Command.withDescription(
    "Set up a linked worktree: its branch wt/<name>, a symlink <name> beside it, its .env with the main tree's key and its stage",
  ),
)
