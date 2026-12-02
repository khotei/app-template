import { Effect, Path, String as Str } from 'effect'

import { ProgramService } from '#scripts/scripts-program.service'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'

/** What git prints on its stdout, trimmed, failing on its non-zero exit. */
export const readGit = Effect.fnUntraced(function* (args: ReadonlyArray<string>) {
  const programs = yield* ProgramService
  return yield* programs.read('git', args)
})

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
