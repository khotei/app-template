import { BunFileSystem } from '@effect/platform-bun'
import { assert, layer } from '@effect/vitest'
import { Array as Arr, Effect, FileSystem, Layer, Path, Struct } from 'effect'
import { Command } from 'effect/cli'
import { TestConsole } from 'effect/testing'

import { ConfirmationRefusedError, ConfirmationRequiredError } from '#scripts/scripts-confirm'
import { ChildExitError } from '#scripts/scripts-program.service'
import { removeWorktree } from '#scripts/worktree/remove-worktree.command'
import {
  FlociImageMismatchError,
  WorktreeCurrentError,
  WorktreeDirtyError,
  WorktreeMainError,
  WorktreeNestedError,
} from '#scripts/worktree/worktree.model'
import { WorktreeService } from '#scripts/worktree/worktree.service'
import { layerCliTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'
import { layerTerminalTest } from '#testing/terminal.test-fake'

/** Runs `removeWorktree` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(removeWorktree, { version: '0.0.0' })(argv).pipe(
    Effect.provide(WorktreeService.layer),
  )

const image = 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.3'
const otherImage = 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm'
const dockerInspect = 'docker inspect --format {{.Config.Image}} alchemy-floci'

type Refusal =
  | FlociImageMismatchError
  | WorktreeCurrentError
  | WorktreeDirtyError
  | WorktreeMainError
  | WorktreeNestedError

/**
 * Two linked worktrees, `a` and `b`, in a folder of the real file system, each beside the symlink
 * naming it, `a` with Alchemy installed; and what git and docker print about them, `a` clean on
 * its branch `wt/a`, floci running on the image its Alchemy pins, and the command run from the
 * main tree.
 */
const makeWorktrees = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const folder = yield* fs.realPath(yield* fs.makeTempDirectoryScoped())
  const a = path.join(folder, 'a')
  const b = path.join(folder, 'b')
  const floci = path.join(a, 'runtime/node_modules/@alchemy.run/aws/src/Local')
  yield* fs.makeDirectory(floci, { recursive: true })
  yield* fs.makeDirectory(b)
  yield* fs.writeFileString(
    path.join(floci, 'Floci.ts'),
    `export const DEFAULT_FLOCI_IMAGE = "${image}";\n`,
  )
  yield* fs.symlink('a', path.join(folder, 'a-name'))
  yield* fs.symlink('b', path.join(folder, 'b-name'))

  const stdout = {
    'git worktree list --porcelain': `worktree /repo\nbranch refs/heads/main\n\nworktree ${a}\nbranch refs/heads/wt/a\n\nworktree ${b}\nbranch refs/heads/wt/b\n`,
    [`git -C ${a} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `/repo/.git/worktrees/a\n/repo/.git\n`,
    [`git -C ${a} status --porcelain`]: '',
    [`git -C ${a} branch --show-current`]: 'wt/a\n',
    'git rev-parse --show-toplevel': '/repo\n',
    [dockerInspect]: `${image}\n`,
  }
  return { folder, a, stdout }
})

layer(layerCliTest(BunFileSystem.layer), { buildPerTest: true })('remove-worktree', (it) => {
  it.effect.each([
    { floci: 'on the image its Alchemy pins', running: `${image}\n` },
    { floci: 'not running', running: '' },
  ])(
    'resets the stage, removes the tree and the symlink naming it, and keeps its branch, floci $floci',
    ({ running }) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { folder, a, stdout } = yield* makeWorktrees
        const spawner = yield* recordSpawner(0, { ...stdout, [dockerInspect]: running })

        yield* runCli(['--dir', `${folder}/a-name`, '--yes']).pipe(Effect.provide(spawner.layer))

        assert.deepStrictEqual(
          Arr.filter(
            yield* spawner.calls,
            (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
          ),
          [
            ['make', '-C', a, 'reset'],
            ['git', 'worktree', 'remove', a],
          ],
        )
        const left = yield* fs.readDirectory(folder)
        assert.sameMembers(left, ['a', 'b', 'b-name'])
        assert.include(String(yield* TestConsole.logLines), 'its branch wt/a stays')
      }),
  )

  it.effect.each([
    {
      refusal: 'the main tree',
      printed: (a: string) => ({
        [`git -C ${a} rev-parse --path-format=absolute --git-dir --git-common-dir`]:
          '/repo/.git\n/repo/.git\n',
      }),
      error: WorktreeMainError,
      fields: (a: string) => ({ dir: a }),
    },
    {
      refusal: 'a tree with uncommitted work',
      printed: (a: string) => ({ [`git -C ${a} status --porcelain`]: ' M Makefile\n' }),
      error: WorktreeDirtyError,
      fields: (a: string) => ({ dir: a }),
    },
    {
      refusal: 'a tree whose floci image differs from the running one',
      printed: () => ({ [dockerInspect]: `${otherImage}\n` }),
      error: FlociImageMismatchError,
      fields: (a: string) => ({ dir: a, image, running: otherImage }),
    },
    {
      refusal: 'the tree it runs in',
      printed: (a: string) => ({ 'git rev-parse --show-toplevel': `${a}\n` }),
      error: WorktreeCurrentError,
      fields: (a: string) => ({ dir: a }),
    },
    {
      refusal: 'a tree that holds another worktree',
      printed: (a: string) => ({
        'git worktree list --porcelain': `worktree /repo\nbranch refs/heads/main\n\nworktree ${a}\nbranch refs/heads/wt/a\n\nworktree ${a}/.claude/worktrees/c\nbranch refs/heads/wt/c\n`,
      }),
      error: WorktreeNestedError,
      fields: (a: string) => ({ dir: a, worktree: `${a}/.claude/worktrees/c` }),
    },
  ])('refuses $refusal before its reset, given --yes', ({ printed, error, fields }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, { ...stdout, ...printed(a) })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      const expected = fields(a)
      assert.instanceOf<Refusal>(failure, error)
      assert.deepStrictEqual(Struct.pick(failure, Struct.keys(expected)), expected)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
        ),
        [],
      )
      assert.isTrue(yield* fs.exists(`${folder}/a-name`))
    }),
  )

  it.effect('removes a tree with no Alchemy installed, whose floci image is unknown', () =>
    Effect.gen(function* () {
      const { folder, stdout } = yield* makeWorktrees
      const b = `${folder}/b`
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        [`git -C ${b} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `/repo/.git/worktrees/b\n/repo/.git\n`,
      })

      yield* runCli(['--dir', b, '--yes']).pipe(Effect.provide(spawner.layer))

      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
        ),
        [
          ['make', '-C', b, 'reset'],
          ['git', 'worktree', 'remove', b],
        ],
      )
    }),
  )

  it.effect('stops where git fails on the tree, printing nothing, before its reset', () =>
    Effect.gen(function* () {
      const { a } = yield* makeWorktrees
      const spawner = yield* recordSpawner(128, { [dockerInspect]: `${image}\n` })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, ChildExitError)
      assert.strictEqual(failure.code, 128)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect('fails without --yes and without a terminal to ask, before its reset', () =>
    Effect.gen(function* () {
      const { folder, a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--dir', `${folder}/a-name`]).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, ConfirmationRequiredError)
      // `${a} `: the tree the symlink resolves to, not `${a}-name`, the path as typed
      assert.include(failure.question, `${a} `)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect('stops at a no on a terminal, before its reset', () =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--dir', a]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['n']))),
        Effect.flip,
      )

      assert.instanceOf(failure, ConfirmationRefusedError)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect('removes the worktree picked from git worktree list and confirmed on a terminal', () =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli([]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['return', 'y']))),
      )

      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => argv[0] === 'make' || Arr.contains(argv, 'remove'),
        ),
        [
          ['make', '-C', a, 'reset'],
          ['git', 'worktree', 'remove', a],
        ],
      )
    }),
  )
})
