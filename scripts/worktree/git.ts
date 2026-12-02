import { Effect, Path, String as Str, Stream } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import { ChildExitError, isSuccess } from '#scripts/scripts-foreground'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'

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

/** The main tree of the linked worktree `tree`; `tree` being the main tree itself is refused. */
export const mainTreeOf = Effect.fnUntraced(function* (tree: string) {
  const path = yield* Path.Path

  const dirs = yield* readGit([
    '-C',
    tree,
    'rev-parse',
    '--path-format=absolute',
    '--git-dir',
    '--git-common-dir',
  ]).pipe(Effect.map(Str.split('\n')))
  const commonDir = yield* WorktreePolicy.ensureLinked(tree, dirs)
  return path.dirname(commonDir)
})
