import { BunFileSystem } from '@effect/platform-bun'
import { assert, layer } from '@effect/vitest'
import { Array as Arr, Effect, FileSystem, Path } from 'effect'
import { Command } from 'effect/cli'

import { createWorktree } from '#scripts/worktree/create-worktree.command'
import { WorktreeMainError, WorktreeNameTakenError } from '#scripts/worktree/worktree.model'
import { WorktreeService } from '#scripts/worktree/worktree.service'
import { layerCliTest } from '#testing/cli.test-layer'
import { printWorktrees } from '#testing/git.test-util'
import { recordSpawner } from '#testing/spawner.test-fake'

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
    'OTHER_SECRET="other"\nANTHROPIC_API_KEY="sk-test"\nSTAGE="app_main"\nPORT_BASE=3000\n',
  )

  const stdout = {
    [`git -C ${tree} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `${main}/.git/worktrees/agent-1\n${main}/.git\n`,
    'git rev-parse --show-toplevel': `${tree}\n`,
    'git worktree list --porcelain -z': printWorktrees([
      [`worktree ${tree}`, 'HEAD 1a2b', 'detached'],
    ]),
  }
  return { folder, main, stdout, tree }
})

/** Runs `createWorktree` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(createWorktree, { version: '0.0.0' })(argv).pipe(
    Effect.provide(WorktreeService.layer),
  )

layer(layerCliTest(BunFileSystem.layer), { buildPerTest: true })('create-worktree', (it) => {
  it.effect(
    "renames the branch wt/<name>, links <name> to the tree and writes its .env: the main tree's key, its stage and its port base, for its owner alone",
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { folder, tree, stdout } = yield* makeWorktree
        const spawner = yield* recordSpawner(0, stdout)

        yield* runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))

        assert.deepStrictEqual(
          Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
          [['git', 'branch', '-m', 'wt/x']],
        )
        assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-1')
        assert.strictEqual(
          yield* fs.readFileString(`${tree}/.env`),
          'ANTHROPIC_API_KEY=sk-test\nPORT_BASE=3010\nSTAGE=app_x\n',
        )
        assert.strictEqual((yield* fs.stat(`${tree}/.env`)).mode & 0o777, 0o600)
      }),
  )

  it.effect('finishes on a second run as on the first', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)
      const create = runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))
      yield* create

      yield* create

      assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-1')
      assert.strictEqual(
        yield* fs.readFileString(`${tree}/.env`),
        'ANTHROPIC_API_KEY=sk-test\nPORT_BASE=3010\nSTAGE=app_x\n',
      )
    }),
  )

  it.effect('refuses the main tree, the source of every .env, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, main } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, {
        [`git -C ${main} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `${main}/.git\n${main}/.git\n`,
        'git rev-parse --show-toplevel': `${main}\n`,
      })

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeMainError)
      assert.strictEqual(failure.dir, main)
      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
      assert.isFalse(yield* fs.exists(`${folder}/x`))
      assert.include(yield* fs.readFileString(`${main}/.env`), 'STAGE="app_main"')
    }),
  )

  it.effect('refuses a directory that takes the name, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, stdout } = yield* makeWorktree
      yield* fs.makeDirectory(`${folder}/x`)
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeNameTakenError)
      assert.strictEqual(failure.path, `${folder}/x`)
      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
      assert.deepStrictEqual(yield* fs.readDirectory(`${folder}/x`), [])
    }),
  )
})
