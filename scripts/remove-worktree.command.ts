import {
  Array as Arr,
  Console,
  Data,
  Effect,
  FileSystem,
  Filter,
  flow,
  Option,
  Path,
  Predicate,
  String as Str,
  Stream,
} from 'effect'
import { CliError, Command, Flag, Prompt } from 'effect/cli'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import { confirmOrFail, yes } from '#scripts/scripts-confirm'
import { ChildExitError, isSuccess, runInForeground } from '#scripts/scripts-foreground'

export class WorktreeMainError extends Data.TaggedError('WorktreeMainError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} is the main tree, which git worktree remove keeps.`
  }
}

export class WorktreeDirtyError extends Data.TaggedError('WorktreeDirtyError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} has uncommitted work, which git worktree remove keeps: commit or drop it first.`
  }
}

export class FlociImageMismatchError extends Data.TaggedError('FlociImageMismatchError')<{
  readonly dir: string
  readonly image: string
  readonly running: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} runs floci on ${this.image}, alchemy-floci on ${this.running}: its reset would recreate alchemy-floci and empty every tree's stage.`
  }
}

/** What a program prints on its stdout, trimmed; its stderr and exit code are dropped. */
const output = Effect.fnUntraced(function* (command: string, args: ReadonlyArray<string>) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const printed = yield* spawner.string(ChildProcess.make(command, args))
  return Str.trim(printed)
})

/**
 * What git prints on its stdout, trimmed; its stderr reaches ours, and a non-zero exit fails with
 * its code, where a shell's `set -e` stops: an empty stdout would pass every refusal.
 */
const readGit = Effect.fnUntraced(function* (args: ReadonlyArray<string>) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const child = yield* spawner.spawn(ChildProcess.make('git', args, { stderr: 'inherit' }))
  const [printed] = yield* Effect.all(
    [
      Stream.mkString(Stream.decodeText(child.stdout)),
      child.exitCode.pipe(Effect.filterOrFail(isSuccess, (code) => new ChildExitError({ code }))),
    ],
    { concurrency: 'unbounded' },
  )
  return Str.trim(printed)
}, Effect.scoped)

/**
 * A tree's floci image, as its installed Alchemy pins it; no stack of ours pins another. A tree
 * with no Alchemy installed, or no pin found, has none, and its image goes unchecked.
 */
const flociImageSource = 'deployment/node_modules/@alchemy.run/aws/src/Local/Floci.ts'
const flociImage = /DEFAULT_FLOCI_IMAGE = "([^"]+)"/

const worktreePath = Filter.fromPredicateOption(
  flow(Str.match(/^worktree (.+)$/), Option.flatMap(Arr.get(1))),
)

/** git lists the main tree first, which no removal takes. */
const pickWorktree = readGit(['worktree', 'list', '--porcelain']).pipe(
  Effect.map(flow(Str.split('\n'), Arr.filterMap(worktreePath), Arr.drop(1))),
  Effect.map((paths) =>
    Prompt.Select({
      message: 'Worktree to remove',
      choices: Arr.map(paths, (path) => ({ title: path, value: path })),
    }),
  ),
  Effect.orDie,
)

const dir = Flag.String('dir').pipe(
  Flag.withDescription('The worktree to remove. Default: a pick from git worktree list'),
  Flag.withFallbackPrompt(pickWorktree),
)

const isLinkedWorktree = ([gitDir, commonDir]: ReadonlyArray<string>) => gitDir !== commonDir

export const removeWorktree = Command.make('remove-worktree', { dir, yes }, (flags) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path

    const tree = yield* fs.realPath(flags.dir)
    const git = (...args: ReadonlyArray<string>) => readGit(['-C', tree, ...args])

    yield* git('rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir').pipe(
      Effect.map(Str.split('\n')),
      Effect.filterOrFail(isLinkedWorktree, () => new WorktreeMainError({ dir: tree })),
    )
    yield* git('status', '--porcelain').pipe(
      Effect.filterOrFail(Str.isEmpty, () => new WorktreeDirtyError({ dir: tree })),
    )

    const image = yield* fs.readFileString(path.join(tree, flociImageSource)).pipe(
      Effect.map(flow(Str.match(flociImage), Option.flatMap(Arr.get(1)))),
      Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone),
    )
    yield* Option.match(image, {
      onNone: () => Effect.void,
      onSome: (pinned) =>
        output('docker', ['inspect', '--format', '{{.Config.Image}}', 'alchemy-floci']).pipe(
          Effect.filterOrFail(
            Predicate.or(Str.isEmpty, (running) => running === pinned),
            (running) => new FlociImageMismatchError({ dir: tree, image: pinned, running }),
          ),
        ),
    })
    const branch = yield* git('branch', '--show-current')

    yield* confirmOrFail(`Remove ${tree} and destroy its stage, its dev data with it?`, flags.yes)
    yield* runInForeground('make', ['-C', tree, 'reset'])
    yield* runInForeground('git', ['worktree', 'remove', tree])

    const folder = path.dirname(tree)
    const entries = yield* fs.readDirectory(folder)
    const links = yield* Effect.filter(
      Arr.map(entries, (entry) => path.join(folder, entry)),
      Effect.fnUntraced(function* isLinkToTree(entry: string) {
        const info = yield* fs.lstat(entry)
        if (info.type !== 'SymbolicLink') return false
        const target = yield* fs.readLink(entry)
        return target === path.basename(tree)
      }),
    )
    yield* Effect.forEach(links, (link) => fs.remove(link), { discard: true })

    yield* Console.log(
      `Removed ${tree}; its branch ${branch} stays: git branch -D ${branch} deletes it.`,
    )
  }),
).pipe(
  Command.withDescription(
    'Remove a worktree: destroy its stage, remove it and the symlink naming it; its branch stays',
  ),
)
