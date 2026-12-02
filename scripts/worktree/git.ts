import { Data, Effect, Path, String as Str, Stream } from 'effect'
import { CliError } from 'effect/cli'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import { ChildExitError, isSuccess } from '#scripts/scripts-foreground'

export class WorktreeMainError extends Data.TaggedError('WorktreeMainError')<{
  readonly dir: string
}> {
  override get [CliError.userMessage]() {
    return `${this.dir} is the main tree, not a linked worktree: git worktree list names those.`
  }
}

/**
 * What git prints on its stdout, trimmed; its stderr reaches ours, and a non-zero exit fails with
 * its code, where a shell's `set -e` stops: an empty stdout would pass every refusal.
 */
export const readGit = Effect.fnUntraced(function* (args: ReadonlyArray<string>) {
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

const isLinkedWorktree = ([gitDir, commonDir]: ReadonlyArray<string>) => gitDir !== commonDir

/** The main tree of the linked worktree `tree`; `tree` being the main tree itself is refused. */
export const mainTreeOf = Effect.fnUntraced(function* (tree: string) {
  const path = yield* Path.Path

  const [, commonDir = ''] = yield* readGit([
    '-C',
    tree,
    'rev-parse',
    '--path-format=absolute',
    '--git-dir',
    '--git-common-dir',
  ]).pipe(
    Effect.map(Str.split('\n')),
    Effect.filterOrFail(isLinkedWorktree, () => new WorktreeMainError({ dir: tree })),
  )
  return path.dirname(commonDir)
})
