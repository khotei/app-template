import { Array as Arr, Data, Effect, FileSystem, flow, Path, Schema, String as Str } from 'effect'
import { CliError, Command, Flag, Prompt } from 'effect/cli'

import { runInForeground } from '#scripts/scripts-foreground'
import { mainTreeOf, readGit } from '#scripts/worktree/git'

/** A stage's name as Alchemy's CLI takes it: its own pattern, which it does not export. */
const StageName = Schema.String.check(Schema.isPattern(/^[a-z0-9]+([-_a-z0-9]+)*$/i))

export class StageInvalidError extends Data.TaggedError('StageInvalidError')<{
  readonly stage: string
}> {
  override get [CliError.userMessage]() {
    return `Invalid stage '${this.stage}': Alchemy takes letters, digits, - and _, starting with a letter or a digit.`
  }
}

export class WorktreeEnvMissingError extends Data.TaggedError('WorktreeEnvMissingError')<{
  readonly main: string
}> {
  override get [CliError.userMessage]() {
    return `${this.main} has no .env to copy the key from: run make setup there first.`
  }
}

export class WorktreeNameTakenError extends Data.TaggedError('WorktreeNameTakenError')<{
  readonly path: string
}> {
  override get [CliError.userMessage]() {
    return `${this.path} exists and is not a link: move it away, or pick another name.`
  }
}

/** The main tree's secret a worktree's `.env` copies, by its whole line. */
const isSecret = Str.startsWith('ANTHROPIC_API_KEY=')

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

    const stage = `${flags.app}_${flags.name}`
    if (!Schema.is(StageName)(stage)) return yield* new StageInvalidError({ stage })

    const tree = yield* readGit(['rev-parse', '--show-toplevel'])
    const main = yield* mainTreeOf(tree)
    const copied = yield* fs.readFileString(path.join(main, '.env')).pipe(
      Effect.map(flow(Str.split('\n'), Arr.filter(isSecret))),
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

    if (!flags.keep) yield* runInForeground('git', ['branch', '-m', `wt/${flags.name}`])

    const line = `STAGE="${stage}"`
    yield* fs.writeFileString(path.join(tree, '.env'), `${Arr.join([...copied, line], '\n')}\n`)
  }),
).pipe(
  Command.withDescription(
    "Set up a linked worktree: its branch wt/<name>, a symlink <name> beside it, its .env with the main tree's key and its stage",
  ),
)
