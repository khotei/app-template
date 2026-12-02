import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, FileSystem, Layer, Path } from 'effect'
import { Command } from 'effect/cli'

import {
  createWorktree,
  WorktreeEnvMissingError,
  WorktreeNameTakenError,
} from '#scripts/create-worktree.command'
import { StageInvalidError } from '#scripts/scripts-stage'
import { layerCliTest } from '#testing/cli.test-layer'
import { recordSpawner } from '#testing/spawner.test-fake'
import { layerTerminalTest, NoTerminalTest } from '#testing/terminal.test-fake'

const runCli = Command.runWith(createWorktree, { version: '0.0.0' })

/**
 * The main tree `repo`, whose `.env` holds a secret beside the key a worktree copies, and a
 * linked worktree `agent-1` beside it, in a folder of the real file system; and what git prints
 * inside the worktree.
 */
const makeWorktree = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const folder = yield* fs.realPath(yield* fs.makeTempDirectoryScoped())
  const main = path.join(folder, 'repo')
  const tree = path.join(folder, 'agent-1')
  yield* fs.makeDirectory(main)
  yield* fs.makeDirectory(tree)
  yield* fs.writeFileString(
    path.join(main, '.env'),
    'OTHER_SECRET="other"\nANTHROPIC_API_KEY="sk-test"\nSTAGE="app_main"\n',
  )

  const stdout = {
    'git rev-parse --show-toplevel': `${tree}\n`,
    [`git -C ${tree} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `${main}/.git/worktrees/agent-1\n${main}/.git\n`,
  }
  return { folder, main, tree, stdout }
})

/** The calls that rename a branch. */
const renames = (calls: ReadonlyArray<ReadonlyArray<string>>) =>
  Arr.filter(calls, (argv) => argv.includes('-m'))

describe('create-worktree', () => {
  it.effect(
    "renames the branch wt/<name>, links <name> to the tree and writes its .env: the main tree's key and its stage",
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { folder, tree, stdout } = yield* makeWorktree
        const spawner = yield* recordSpawner(0, stdout)

        yield* runCli(['--app', 'app', '--name', 'x']).pipe(
          Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        )

        assert.deepStrictEqual(renames(yield* spawner.calls), [['git', 'branch', '-m', 'wt/x']])
        assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-1')
        assert.strictEqual(
          yield* fs.readFileString(`${tree}/.env`),
          'ANTHROPIC_API_KEY="sk-test"\nSTAGE="app_x"\n',
        )
      }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('finishes on a second run as on the first', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)
      const create = runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
      )

      yield* create
      yield* create

      assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-1')
      assert.strictEqual(
        yield* fs.readFileString(`${tree}/.env`),
        'ANTHROPIC_API_KEY="sk-test"\nSTAGE="app_x"\n',
      )
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('links nothing beside a tree whose folder already has the name', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'agent-1']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
      )

      assert.sameMembers(yield* fs.readDirectory(folder), ['repo', 'agent-1'])
      assert.include(yield* fs.readFileString(`${tree}/.env`), 'STAGE="app_agent-1"')
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('keeps the branch with --keep', () =>
    Effect.gen(function* () {
      const { stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x', '--keep']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
      )

      assert.deepStrictEqual(renames(yield* spawner.calls), [])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('asks for the name on a terminal when none is given', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app']).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['x', 'return']))),
      )

      assert.deepStrictEqual(renames(yield* spawner.calls), [['git', 'branch', '-m', 'wt/x']])
      assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-1')
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('refuses the main tree, the source of every .env, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, main } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, {
        'git rev-parse --show-toplevel': `${main}\n`,
        [`git -C ${main} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `${main}/.git\n${main}/.git\n`,
      })

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.strictEqual(failure._tag, 'WorktreeMainError')
      assert.deepStrictEqual(renames(yield* spawner.calls), [])
      assert.isFalse(yield* fs.exists(`${folder}/x`))
      assert.include(yield* fs.readFileString(`${main}/.env`), 'STAGE="app_main"')
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('refuses a name that makes no stage, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'my.feature']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.instanceOf(failure, StageInvalidError)
      assert.strictEqual(failure.stage, 'app_my.feature')
      assert.deepStrictEqual(renames(yield* spawner.calls), [])
      assert.isFalse(yield* fs.exists(`${folder}/my.feature`))
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('keeps a link that already holds the name, wherever it points', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      yield* fs.symlink('agent-2', `${folder}/x`)
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
      )

      assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-2')
      assert.include(yield* fs.readFileString(`${tree}/.env`), 'STAGE="app_x"')
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('refuses a directory that takes the name, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, stdout } = yield* makeWorktree
      yield* fs.makeDirectory(`${folder}/x`)
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeNameTakenError)
      assert.strictEqual(failure.path, `${folder}/x`)
      assert.deepStrictEqual(renames(yield* spawner.calls), [])
      assert.deepStrictEqual(yield* fs.readDirectory(`${folder}/x`), [])
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )

  it.effect('refuses a main tree with no .env, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, main, tree, stdout } = yield* makeWorktree
      yield* fs.remove(`${main}/.env`)
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(Layer.merge(spawner.layer, NoTerminalTest)),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeEnvMissingError)
      assert.strictEqual(failure.main, main)
      assert.deepStrictEqual(renames(yield* spawner.calls), [])
      assert.isFalse(yield* fs.exists(`${folder}/x`))
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }).pipe(Effect.provide(layerCliTest(BunFileSystem.layer))),
  )
})
