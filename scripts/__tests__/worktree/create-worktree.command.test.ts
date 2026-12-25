import { BunFileSystem } from '@effect/platform-bun'
import { assert, layer } from '@effect/vitest'
import { Array as Arr, Effect, FileSystem, Layer, Path } from 'effect'
import { Command } from 'effect/cli'

import { ChildExitError } from '#scripts/scripts-program.service'
import { createWorktree } from '#scripts/worktree/create-worktree.command'
import {
  StageInvalidError,
  WorktreeEnvInvalidError,
  WorktreeEnvMissingError,
  WorktreeMainError,
  WorktreeNameTakenError,
} from '#scripts/worktree/worktree.model'
import { WorktreeService } from '#scripts/worktree/worktree.service'
import { layerCliTest } from '#testing/cli.test-layer'
import { printWorktrees } from '#testing/git.test-util'
import { recordSpawner } from '#testing/spawner.test-fake'
import { layerTerminalTest } from '#testing/terminal.test-fake'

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
    "renames the branch wt/<name>, links <name> to the tree and writes its .env: the main tree's key, its stage and its port base",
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

  // By a symlink, as a Linux disk opens no folder by a second letter case.
  it.effect.each([
    { listed: ['alias/agent-1'], name: 'the tree by another path' },
    { listed: ['x', 'agent-1'], name: 'a tree gone from the disk whose name the tree now takes' },
  ])("keeps the tree's port base on a second run where git lists $name", ({ listed }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      yield* fs.symlink(folder, `${folder}/alias`)
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git worktree list --porcelain -z': printWorktrees(
          listed.map((path) => [`worktree ${folder}/${path}`, 'HEAD 1a2b', 'detached']),
        ),
      })
      const create = runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))
      yield* create

      yield* create

      assert.include(yield* fs.readFileString(`${tree}/.env`), 'PORT_BASE=3010')
    }),
  )

  it.effect("leaves the tree's .env readable and writable by its owner alone", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))

      assert.strictEqual((yield* fs.stat(`${tree}/.env`)).mode & 0o777, 0o600)
    }),
  )

  it.effect.each([
    {
      dotEnv: 'export ANTHROPIC_API_KEY="sk-test"\nSTAGE="app_main"\nPORT_BASE=3000\n',
      main: 'an export line',
      written: 'ANTHROPIC_API_KEY=sk-test\nPORT_BASE=3010\nSTAGE=app_x\n',
    },
    {
      dotEnv: 'ANTHROPIC_API_KEY=\nSTAGE="app_main"\nPORT_BASE=3000\n',
      main: 'an empty key',
      written: 'PORT_BASE=3010\nSTAGE=app_x\n',
    },
  ])("writes the main tree's key as Effect reads it, given $main", ({ dotEnv, written }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { main, tree, stdout } = yield* makeWorktree
      yield* fs.writeFileString(`${main}/.env`, dotEnv)
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))

      assert.strictEqual(yield* fs.readFileString(`${tree}/.env`), written)
    }),
  )

  it.effect("gives the tree a port base no other linked tree's .env holds", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const other = `${folder}/agent-2`
      yield* fs.makeDirectory(other)
      yield* fs.writeFileString(`${other}/.env`, 'STAGE="app_y"\nPORT_BASE=3010\n')
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${other}`, 'HEAD 1a2b', 'branch refs/heads/wt/y'],
          [`worktree ${tree}`, 'HEAD 1a2b', 'branch refs/heads/agent-1'],
        ]),
      })

      yield* runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))

      assert.include(yield* fs.readFileString(`${tree}/.env`), 'PORT_BASE=3020')
    }),
  )

  it.effect("gives the tree a port base a step past the one the main tree's .env holds", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { main, tree, stdout } = yield* makeWorktree
      yield* fs.writeFileString(`${main}/.env`, 'STAGE="app_main"\nPORT_BASE=3005\n')
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))

      assert.include(yield* fs.readFileString(`${tree}/.env`), 'PORT_BASE=3015')
    }),
  )

  it.effect('refuses a main tree whose .env holds no port base, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, main, tree, stdout } = yield* makeWorktree
      yield* fs.writeFileString(`${main}/.env`, 'ANTHROPIC_API_KEY="sk-test"\nSTAGE="app_main"\n')
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeEnvMissingError)
      assert.strictEqual(failure.main, main)
      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
      assert.isFalse(yield* fs.exists(`${folder}/x`))
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }),
  )

  it.effect(
    'refuses a main tree whose .env holds a port base that is no port, before it changes anything',
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { folder, main, tree, stdout } = yield* makeWorktree
        yield* fs.writeFileString(`${main}/.env`, 'STAGE="app_main"\nPORT_BASE=abc\n')
        const spawner = yield* recordSpawner(0, stdout)

        const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
          Effect.provide(spawner.layer),
          Effect.flip,
        )

        assert.instanceOf(failure, WorktreeEnvInvalidError)
        assert.strictEqual(failure.path, `${main}/.env`)
        assert.deepStrictEqual(
          Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
          [],
        )
        assert.isFalse(yield* fs.exists(`${folder}/x`))
        assert.isFalse(yield* fs.exists(`${tree}/.env`))
      }),
  )

  it.effect(
    "refuses another tree's .env whose port base is no port, before it changes anything",
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { folder, tree, stdout } = yield* makeWorktree
        const other = `${folder}/agent-2`
        yield* fs.makeDirectory(other)
        yield* fs.writeFileString(`${other}/.env`, 'STAGE="app_y"\nPORT_BASE=abc\n')
        const spawner = yield* recordSpawner(0, {
          ...stdout,
          'git worktree list --porcelain -z': printWorktrees([
            [`worktree ${other}`, 'HEAD 1a2b', 'branch refs/heads/wt/y'],
            [`worktree ${tree}`, 'HEAD 1a2b', 'branch refs/heads/agent-1'],
          ]),
        })

        const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
          Effect.provide(spawner.layer),
          Effect.flip,
        )

        assert.instanceOf(failure, WorktreeEnvInvalidError)
        assert.strictEqual(failure.path, `${other}/.env`)
        assert.deepStrictEqual(
          Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
          [],
        )
        assert.isFalse(yield* fs.exists(`${folder}/x`))
        assert.isFalse(yield* fs.exists(`${tree}/.env`))
      }),
  )

  it.effect('links nothing beside a tree whose folder already has the name', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'agent-1']).pipe(Effect.provide(spawner.layer))

      assert.sameMembers(yield* fs.readDirectory(folder), ['repo', 'agent-1'])
      assert.include(yield* fs.readFileString(`${tree}/.env`), 'STAGE=app_agent-1')
    }),
  )

  it.effect('keeps the branch with --keep', () =>
    Effect.gen(function* () {
      const { stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x', '--keep']).pipe(Effect.provide(spawner.layer))

      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
    }),
  )

  it.effect('asks for the name on a terminal when none is given', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app']).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['x', 'return']))),
      )

      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [['git', 'branch', '-m', 'wt/x']],
      )
      assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-1')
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

  it.effect('refuses a name that makes no stage, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'my.feature']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, StageInvalidError)
      assert.strictEqual(failure.stage, 'app_my.feature')
      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
      assert.isFalse(yield* fs.exists(`${folder}/my.feature`))
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }),
  )

  it.effect('keeps a link that already holds the name, wherever it points', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      yield* fs.symlink('agent-2', `${folder}/x`)
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--app', 'app', '--name', 'x']).pipe(Effect.provide(spawner.layer))

      assert.strictEqual(yield* fs.readLink(`${folder}/x`), 'agent-2')
      assert.include(yield* fs.readFileString(`${tree}/.env`), 'STAGE=app_x')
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

  it.effect("leaves no link and no .env where git refuses the branch's rename", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, tree, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git branch -m wt/x': { exitCode: 128 },
      })

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, ChildExitError)
      assert.strictEqual(failure.code, 128)
      assert.sameMembers(yield* fs.readDirectory(folder), ['repo', 'agent-1'])
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }),
  )

  it.effect('refuses a file that takes the name while git renames the branch', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, stdout } = yield* makeWorktree
      const spawner = yield* recordSpawner(0, stdout)
      const LateFileTest = Layer.succeed(FileSystem.FileSystem, {
        ...fs,
        symlink: (from, to) =>
          fs.writeFileString(to, 'late').pipe(Effect.andThen(fs.symlink(from, to))),
      })

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide([spawner.layer, LateFileTest]),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeNameTakenError)
      assert.strictEqual(failure.path, `${folder}/x`)
    }),
  )

  it.effect('refuses a main tree with no .env, before it changes anything', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, main, tree, stdout } = yield* makeWorktree
      yield* fs.remove(`${main}/.env`)
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeEnvMissingError)
      assert.strictEqual(failure.main, main)
      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
      assert.isFalse(yield* fs.exists(`${folder}/x`))
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }),
  )

  it.effect("dies on a main tree's key the .env cannot hold, before it changes anything", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, main, tree, stdout } = yield* makeWorktree
      yield* fs.writeFileString(`${main}/.env`, "ANTHROPIC_API_KEY='sk-$x'\nPORT_BASE=3000\n")
      const spawner = yield* recordSpawner(0, stdout)

      const defect = yield* runCli(['--app', 'app', '--name', 'x']).pipe(
        Effect.provide(spawner.layer),
        Effect.catchDefect((defect) => Effect.succeed(defect)),
      )

      assert.strictEqual(
        defect,
        'ANTHROPIC_API_KEY: a value that is empty or holds $, ", \\ or a carriage return reads back changed',
      )
      assert.deepStrictEqual(
        Arr.filter(yield* spawner.calls, (argv) => Arr.contains(argv, '-m')),
        [],
      )
      assert.isFalse(yield* fs.exists(`${folder}/x`))
      assert.isFalse(yield* fs.exists(`${tree}/.env`))
    }),
  )
})
