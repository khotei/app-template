import { Array as Arr, Console, Effect, FileSystem, Option, Path } from 'effect'
import { Command, Flag, Prompt } from 'effect/cli'

import { confirmOrFail, yes } from '#scripts/scripts-confirm'
import { ProgramService } from '#scripts/scripts-program.service'
import { mainTreeOf, readGit } from '#scripts/worktree/git'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'
import { WorktreeState } from '#scripts/worktree/worktree-state'

/** The source that pins a tree's floci image, in its installed Alchemy. */
const flociImageSource = 'runtime/node_modules/@alchemy.run/aws/src/Local/Floci.ts'

const pickWorktree = readGit(['worktree', 'list', '--porcelain']).pipe(
  Effect.map(WorktreeState.buildLinkedPaths),
  Effect.map((paths) =>
    Prompt.Select({
      message: 'Worktree to remove',
      choices: Arr.map(paths, (path) => ({ title: path, value: path })),
    }),
  ),
  Effect.orDie,
  // A fallback prompt is built over the CLI's environment alone, the spawner among it.
  Effect.provide(ProgramService.layer),
)

const dir = Flag.String('dir').pipe(
  Flag.withDescription('The worktree to remove. Default: a pick from git worktree list'),
  Flag.withFallbackPrompt(pickWorktree),
)

export const removeWorktree = Command.make('remove-worktree', { dir, yes }, (flags) =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const programs = yield* ProgramService

    const tree = yield* fs.realPath(flags.dir)
    const git = (...args: ReadonlyArray<string>) => readGit(['-C', tree, ...args])

    yield* mainTreeOf(tree)
    const status = yield* git('status', '--porcelain')
    yield* WorktreePolicy.ensureClean(tree, status)

    const image = yield* fs.readFileString(path.join(tree, flociImageSource)).pipe(
      Effect.map(WorktreeState.buildFlociImage),
      Effect.catchReason('PlatformError', 'NotFound', () => Effect.succeedNone),
    )
    yield* Option.match(image, {
      onNone: () => Effect.void,
      onSome: (pinned) =>
        programs
          .readUnchecked('docker', ['inspect', '--format', '{{.Config.Image}}', 'alchemy-floci'])
          .pipe(
            Effect.flatMap((running) => WorktreePolicy.ensureFlociImage(tree, { pinned, running })),
          ),
    })
    const branch = yield* git('branch', '--show-current')

    yield* confirmOrFail(`Remove ${tree} and destroy its stage, its dev data with it?`, flags.yes)
    yield* programs.run('make', ['-C', tree, 'reset'])
    yield* programs.run('git', ['worktree', 'remove', tree])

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
