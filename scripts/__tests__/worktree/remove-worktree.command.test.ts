import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, FileSystem, Layer, Path } from 'effect'
import { Command } from 'effect/cli'
import { TestConsole } from 'effect/testing'

import { ConfirmationRefusedError, ConfirmationRequiredError } from '#scripts/scripts-confirm'
import { ChildExitError } from '#scripts/scripts-foreground'
import { removeWorktree } from '#scripts/worktree/remove-worktree.command'
import { layerCliTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'
import { layerTerminalTest, NoTerminalTest } from '#testing/terminal.test-fake'

const runCli = Command.runWith(removeWorktree, { version: '0.0.0' })

const image = 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.3'
const dockerInspect = 'docker inspect --format {{.Config.Image}} alchemy-floci'

/**
 * Two linked worktrees, `a` and `b`, in a folder of the real file system, each beside the symlink
 * naming it, `a` with Alchemy installed; and what git and docker print about them, `a` clean on
 * its branch `wt/a` and floci running on the image its Alchemy pins.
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
    [dockerInspect]: `${image}\n`,
  }
  return { folder, a, stdout }
})

/** The calls that change something: the stage's reset and the tree's removal. */
const changes = (calls: ReadonlyArray<ReadonlyArray<string>>) =>
  Arr.filter(calls, (argv) => argv[0] === 'make' || argv.includes('remove'))

describe('remove-worktree', () => {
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

        yield* runCli(['--dir', `${folder}/a-name`, '--yes']).pipe(
          Effect.provide(Layer.mergeAll(spawner.layer, NoTerminalTest, TestConsole.layer)),
        )

        assert.deepStrictEqual(changes(yield* spawner.calls), [
          ['make', '-C', a, 'reset'],
          ['git', 'worktree', 'remove', a],
        ])
        const left = yield* fs.readDirectory(folder)
        assert.sameMembers(left, ['a', 'b', 'b-name'])
        assert.include(String(yield* TestConsole.logLines), 'its branch wt/a stays')
      }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect.each([
    {
      refusal: 'the main tree',
      printed: (a: string) => ({
        [`git -C ${a} rev-parse --path-format=absolute --git-dir --git-common-dir`]:
          '/repo/.git\n/repo/.git\n',
      }),
      tag: 'WorktreeMainError',
    },
    {
      refusal: 'a tree with uncommitted work',
      printed: (a: string) => ({ [`git -C ${a} status --porcelain`]: ' M Makefile\n' }),
      tag: 'WorktreeDirtyError',
    },
    {
      refusal: 'a tree whose floci image differs from the running one',
      printed: () => ({ [dockerInspect]: 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm\n' }),
      tag: 'FlociImageMismatchError',
    },
  ])('refuses $refusal before its reset, given --yes', ({ printed, tag }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, { ...stdout, ...printed(a) })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.strictEqual(failure._tag, tag)
      assert.deepStrictEqual(changes(yield* spawner.calls), [])
      assert.isTrue(yield* fs.exists(`${folder}/a-name`))
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('removes a tree with no Alchemy installed, whose floci image is unknown', () =>
    Effect.gen(function* () {
      const { folder, stdout } = yield* makeWorktrees
      const b = `${folder}/b`
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        [`git -C ${b} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `/repo/.git/worktrees/b\n/repo/.git\n`,
      })

      yield* runCli(['--dir', b, '--yes']).pipe(
        Effect.provide(Layer.mergeAll(spawner.layer, NoTerminalTest, TestConsole.layer)),
      )

      assert.deepStrictEqual(changes(yield* spawner.calls), [
        ['make', '-C', b, 'reset'],
        ['git', 'worktree', 'remove', b],
      ])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('stops where git fails on the tree, printing nothing, before its reset', () =>
    Effect.gen(function* () {
      const { a } = yield* makeWorktrees
      const spawner = yield* recordSpawner(128, { [dockerInspect]: `${image}\n` })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.instanceOf(failure, ChildExitError)
      assert.deepStrictEqual(changes(yield* spawner.calls), [])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('fails without --yes and without a terminal to ask, before its reset', () =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--dir', a]).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.instanceOf(failure, ConfirmationRequiredError)
      assert.deepStrictEqual(changes(yield* spawner.calls), [])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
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
      assert.deepStrictEqual(changes(yield* spawner.calls), [])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('removes the worktree picked from git worktree list and confirmed on a terminal', () =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli([]).pipe(
        Effect.provide(
          Layer.mergeAll(spawner.layer, layerTerminalTest(['return', 'y']), TestConsole.layer),
        ),
      )

      assert.deepStrictEqual(changes(yield* spawner.calls), [
        ['make', '-C', a, 'reset'],
        ['git', 'worktree', 'remove', a],
      ])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )
})
