import { BunFileSystem } from '@effect/platform-bun'
import { assert, layer } from '@effect/vitest'
import {
  Array as Arr,
  Effect,
  FileSystem,
  Layer,
  Option,
  Path,
  type PlatformError,
  Struct,
  Terminal,
} from 'effect'
import { CliError, Command } from 'effect/cli'
import { ChildProcessSpawner } from 'effect/process'
import { TestConsole } from 'effect/testing'

import { ConfirmationRefusedError, ConfirmationRequiredError } from '#scripts/scripts-confirm'
import { ChildExitError } from '#scripts/scripts-program.service'
import { removeWorktree } from '#scripts/worktree/remove-worktree.command'
import {
  WorktreeCurrentError,
  WorktreeDirtyError,
  WorktreeLockedError,
  WorktreeMainError,
  WorktreeNestedError,
  WorktreeNotFoundError,
} from '#scripts/worktree/worktree.model'
import { WorktreeService } from '#scripts/worktree/worktree.service'
import { layerCliTest } from '#testing/cli.test-layer'
import { printWorktrees } from '#testing/git.test-util'
import { recordSpawner } from '#testing/spawner.test-fake'
import { layerTerminalTest } from '#testing/terminal.test-fake'

/** The reset of `tree`'s own stage: on the floci that serves, nothing of make's line handed on. */
const buildReset = (tree: string) => [
  'ALCHEMY_FLOCI_EXTERNAL=1',
  'GNUMAKEFLAGS=',
  'MAKEFLAGS=',
  'make',
  '-C',
  tree,
  'reset',
]

type Refusal =
  | WorktreeCurrentError
  | WorktreeDirtyError
  | WorktreeLockedError
  | WorktreeMainError
  | WorktreeNestedError
  | WorktreeNotFoundError

/**
 * Two linked worktrees, `a` and `b`, in a folder of the real file system, each beside the symlink
 * naming it; and what git prints about them, `a` clean on its branch `wt/a`, and the command run
 * from the main tree.
 */
const makeWorktrees = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path

  const folder = yield* fs.realPath(yield* fs.makeTempDirectoryScoped())
  const a = path.join(folder, 'a')
  const b = path.join(folder, 'b')
  yield* fs.makeDirectory(a)
  yield* fs.makeDirectory(b)
  yield* fs.symlink('a', path.join(folder, 'a-name'))
  yield* fs.symlink('b', path.join(folder, 'b-name'))

  const stdout = {
    [`git -C ${a} rev-parse --path-format=absolute --git-dir --git-common-dir`]: `/repo/.git/worktrees/a\n/repo/.git\n`,
    [`git -C ${a} status --porcelain --untracked-files=normal`]: '',
    'git rev-parse --show-toplevel': '/repo\n',
    'git worktree list --porcelain -z': printWorktrees([
      [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a'],
      [`worktree ${b}`, 'HEAD 1a2b', 'branch refs/heads/wt/b'],
    ]),
  }
  return { a, folder, stdout }
})

/** What another process changes on the disk while the command runs. */
type Change = Effect.Effect<void, PlatformError.PlatformError>

type Recorder = { readonly layer: Layer.Layer<ChildProcessSpawner.ChildProcessSpawner> }

/** A scripted terminal: `change` happens while the question waits, before its `y`. */
const layerPromptTest = (change: Change) =>
  Layer.effect(
    Terminal.Terminal,
    Effect.map(Terminal.Terminal, (terminal) =>
      Terminal.make({ ...terminal, display: () => Effect.orDie(change) }),
    ),
  ).pipe(Layer.provideMerge(layerTerminalTest(['y'])))

/** The spawner a case records by, `change` happening while the reset it is asked for runs. */
const layerResetTest = (spawner: Recorder, change: Change) =>
  Layer.effect(
    ChildProcessSpawner.ChildProcessSpawner,
    Effect.map(ChildProcessSpawner.ChildProcessSpawner, (recorder) =>
      ChildProcessSpawner.make((command) =>
        command._tag === 'StandardCommand' && command.command === 'make'
          ? Effect.andThen(change, recorder.spawn(command))
          : recorder.spawn(command),
      ),
    ),
  ).pipe(Layer.provide(spawner.layer))

/** Runs `removeWorktree` with `argv` over the real services, each over the leaves a case provides. */
const runCli = (argv: ReadonlyArray<string>) =>
  Command.runWith(removeWorktree, { version: '0.0.0' })(argv).pipe(
    Effect.provide(WorktreeService.layer),
  )

layer(layerCliTest(BunFileSystem.layer), { buildPerTest: true })('remove-worktree', (it) => {
  it.effect(
    'resets its own stage on the floci that serves, removes the tree and the symlink naming it, and keeps its branch',
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { folder, a, stdout } = yield* makeWorktrees
        const spawner = yield* recordSpawner(0, stdout)

        yield* runCli(['--dir', `${folder}/a-name`, '--yes']).pipe(Effect.provide(spawner.layer))

        const checks = [
          ['git', '-C', a, 'rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir'],
          ['git', 'worktree', 'list', '--porcelain', '-z'],
          ['git', 'rev-parse', '--show-toplevel'],
          ['git', '-C', a, 'status', '--porcelain', '--untracked-files=normal'],
        ]
        assert.deepStrictEqual(yield* spawner.calls, [
          ...checks,
          ...checks,
          buildReset(a),
          ...checks,
          ['git', 'worktree', 'remove', a],
        ])
        const left = yield* fs.readDirectory(folder)
        assert.sameMembers(left, ['a', 'b', 'b-name'])
        assert.include(String(yield* TestConsole.logLines), 'its branch wt/a stays')
      }),
  )

  it.effect.each([
    {
      error: WorktreeMainError,
      fields: (a: string) => ({ dir: a }),
      printed: (a: string) => ({
        [`git -C ${a} rev-parse --path-format=absolute --git-dir --git-common-dir`]:
          '/repo/.git\n/repo/.git\n',
      }),
      refusal: 'the main tree',
    },
    {
      error: WorktreeDirtyError,
      fields: (a: string) => ({ dir: a }),
      printed: (a: string) => ({
        [`git -C ${a} status --porcelain --untracked-files=normal`]: '?? late.txt\n',
      }),
      refusal: 'a tree with a file git does not track, whatever git status shows by default',
    },
    {
      error: WorktreeCurrentError,
      fields: (a: string) => ({ dir: a }),
      printed: (a: string) => ({ 'git rev-parse --show-toplevel': `${a}\n` }),
      refusal: 'the tree it runs in',
    },
    {
      error: WorktreeNestedError,
      fields: (a: string) => ({ dir: a, worktree: `${a}/.claude/worktrees/c` }),
      printed: (a: string) => ({
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a'],
          [`worktree ${a}/.claude/worktrees/c`, 'HEAD 1a2b', 'branch refs/heads/wt/c'],
        ]),
      }),
      refusal: 'a tree that holds another worktree',
    },
    {
      error: WorktreeLockedError,
      fields: (a: string) => ({ dir: a, reason: Option.some('an agent works here') }),
      printed: (a: string) => ({
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${a}`, 'HEAD 1a2b', 'detached', 'locked an agent works here'],
        ]),
      }),
      refusal: 'a locked tree',
    },
    {
      error: WorktreeNotFoundError,
      fields: (a: string) => ({ dir: a }),
      printed: () => ({ 'git worktree list --porcelain -z': printWorktrees([]) }),
      refusal: "a tree git's list leaves out, as another repository's",
    },
    {
      error: WorktreeNotFoundError,
      fields: (a: string) => ({ dir: a }),
      printed: (_: string, folder: string) => ({
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${folder}`, 'HEAD 1a2b', 'branch refs/heads/wt/folder'],
        ]),
      }),
      refusal: 'a folder inside a worktree',
    },
  ])('refuses $refusal before its reset, given --yes', ({ printed, error, fields }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, { ...stdout, ...printed(a, folder) })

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
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [],
      )
      assert.isTrue(yield* fs.exists(`${folder}/a-name`))
    }),
  )

  // By a symlink, as a Linux disk opens no folder by a second letter case.
  it.effect.each([
    { link: 'alias', listed: 'alias/a/.claude/worktrees/c', target: '.' },
    { link: 'c-name', listed: 'c-name', target: 'a/.claude/worktrees/c' },
  ])(
    'refuses a tree that holds a worktree git lists as $listed, before its reset',
    ({ link, listed, target }) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const { a, folder, stdout } = yield* makeWorktrees
        yield* fs.makeDirectory(`${a}/.claude/worktrees/c`, { recursive: true })
        yield* fs.symlink(target, `${folder}/${link}`)
        const spawner = yield* recordSpawner(0, {
          ...stdout,
          'git worktree list --porcelain -z': printWorktrees([
            [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a'],
            [`worktree ${folder}/${listed}`, 'HEAD 1a2b', 'branch refs/heads/wt/c'],
          ]),
        })

        const failure = yield* runCli(['--dir', a, '--yes']).pipe(
          Effect.provide(spawner.layer),
          Effect.flip,
        )

        assert.instanceOf(failure, WorktreeNestedError)
        assert.deepStrictEqual(Struct.pick(failure, ['dir', 'worktree']), {
          dir: a,
          worktree: `${a}/.claude/worktrees/c`,
        })
        assert.deepStrictEqual(
          Arr.filter(
            yield* spawner.calls,
            (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
          ),
          [],
        )
      }),
  )

  it.effect('refuses a locked tree whose link has the name of a tree gone from the disk', () =>
    Effect.gen(function* () {
      const { a, folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${folder}/a-name`, 'HEAD 3c4d', 'branch refs/heads/old-work'],
          [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a', 'locked'],
        ]),
      })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeLockedError)
      assert.deepStrictEqual(Struct.pick(failure, ['dir', 'reason']), {
        dir: a,
        reason: Option.none(),
      })
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect(
    'names the branch of the tree, not of one gone from the disk its link is named as',
    () =>
      Effect.gen(function* () {
        const { a, folder, stdout } = yield* makeWorktrees
        const spawner = yield* recordSpawner(0, {
          ...stdout,
          'git worktree list --porcelain -z': printWorktrees([
            [`worktree ${folder}/a-name`, 'HEAD 3c4d', 'branch refs/heads/old-work'],
            [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a'],
          ]),
        })

        yield* runCli(['--dir', a, '--yes']).pipe(Effect.provide(spawner.layer))

        assert.include(String(yield* TestConsole.logLines), 'its branch wt/a stays')
      }),
  )

  it.effect('removes a tree git lists by another path', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { a, folder, stdout } = yield* makeWorktrees
      yield* fs.symlink(folder, `${folder}/alias`)
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${folder}/alias/a`, 'HEAD 1a2b', 'branch refs/heads/wt/a'],
        ]),
      })

      yield* runCli(['--dir', a, '--yes']).pipe(Effect.provide(spawner.layer))

      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [buildReset(a), ['git', 'worktree', 'remove', a]],
      )
    }),
  )

  it.effect('refuses a folder that does not exist, naming git worktree list', () =>
    Effect.gen(function* () {
      const { folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      const failure = yield* runCli(['--dir', `${folder}/nope`, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeNotFoundError)
      assert.strictEqual(failure.dir, `${folder}/nope`)
      assert.include(CliError.getUserMessage(failure), 'git worktree list')
      assert.include(CliError.getUserMessage(failure), 'each worktree it holds')
      assert.deepStrictEqual(yield* spawner.calls, [])
    }),
  )

  it.effect('names the commit a removed tree on no branch stood at', () =>
    Effect.gen(function* () {
      const { a, folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git worktree list --porcelain -z': printWorktrees([
          [`worktree ${folder}/b`, 'HEAD 3c4d', 'branch refs/heads/wt/b'],
          [`worktree ${a}`, 'HEAD 1a2b', 'detached'],
        ]),
      })

      yield* runCli(['--dir', a, '--yes']).pipe(Effect.provide(spawner.layer))

      const printed = String(yield* TestConsole.logLines)
      assert.include(printed, 'git branch <name> 1a2b')
      assert.notInclude(printed, 'git branch -D')
    }),
  )

  it.effect('refuses a tree given work while its prompt waited, before its reset', () =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        [`git -C ${a} status --porcelain --untracked-files=normal`]: ['', '?? late.txt\n'],
      })

      const failure = yield* runCli(['--dir', a]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['y']))),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeDirtyError)
      assert.strictEqual(failure.dir, a)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect.each([
    { late: ['HEAD 3c4d', 'branch refs/heads/wt/late'], named: 'its branch wt/late stays' },
    { late: ['HEAD 3c4d', 'detached'], named: 'git branch <name> 3c4d keeps its commits' },
  ])('reports the tree as it stood after its reset, not when it was asked: $named', (row) =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const asked = printWorktrees([[`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a']])
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        'git worktree list --porcelain -z': [
          asked,
          asked,
          printWorktrees([[`worktree ${a}`, ...row.late]]),
        ],
      })

      yield* runCli(['--dir', a]).pipe(
        Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['y']))),
      )

      assert.include(String(yield* TestConsole.logLines), row.named)
    }),
  )

  it.effect.each([
    {
      change: 'a worktree added inside it',
      error: WorktreeNestedError,
      fields: (a: string) => ({ dir: a, worktree: `${a}/nested/c` }),
      printed: (a: string) => {
        const alone = [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a']
        return {
          'git worktree list --porcelain -z': [
            printWorktrees([alone]),
            printWorktrees([alone]),
            printWorktrees([alone, [`worktree ${a}/nested/c`, 'HEAD 1a2b', 'detached']]),
          ],
        }
      },
    },
    {
      change: 'a file git does not track',
      error: WorktreeDirtyError,
      fields: (a: string) => ({ dir: a }),
      printed: (a: string) => ({
        [`git -C ${a} status --porcelain --untracked-files=normal`]: ['', '', '?? late.txt\n'],
      }),
    },
  ])('keeps a tree given $change during its reset', ({ error, fields, printed }) =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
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
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [buildReset(a)],
      )
    }),
  )

  it.effect('removes the tree confirmed where the link given is moved while the prompt waits', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { a, folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)
      const MovedLinkTest = layerPromptTest(
        fs.remove(`${folder}/a-name`).pipe(Effect.andThen(fs.symlink('b', `${folder}/a-name`))),
      )

      yield* runCli(['--dir', `${folder}/a-name`]).pipe(
        Effect.provide([spawner.layer, MovedLinkTest]),
      )

      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [buildReset(a), ['git', 'worktree', 'remove', a]],
      )
    }),
  )

  it.effect.each([
    {
      destroyed: () => [],
      doubles: (spawner: Recorder, swap: Change) =>
        Layer.merge(spawner.layer, layerPromptTest(swap)),
      moment: 'while its prompt waits',
    },
    {
      destroyed: (a: string) => [buildReset(a)],
      doubles: (spawner: Recorder, swap: Change) =>
        Layer.merge(layerResetTest(spawner, swap), layerTerminalTest(['y'])),
      moment: 'during its reset',
    },
  ])('refuses a tree whose folder a link to another takes $moment', ({ destroyed, doubles }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { a, folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        [`git -C ${folder}/b rev-parse --path-format=absolute --git-dir --git-common-dir`]:
          '/repo/.git/worktrees/b\n/repo/.git\n',
      })
      const swap = fs.remove(a, { recursive: true }).pipe(Effect.andThen(fs.symlink('b', a)))

      const failure = yield* runCli(['--dir', a]).pipe(
        Effect.provide(doubles(spawner, swap)),
        Effect.flip,
      )

      assert.instanceOf(failure, WorktreeNotFoundError)
      assert.strictEqual(failure.dir, a)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        destroyed(a),
      )
    }),
  )

  it.effect('stops where the folder that holds the links cannot be read, before its reset', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { a, folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)
      const UnreadableFolderTest = Layer.succeed(FileSystem.FileSystem, {
        ...fs,
        readDirectory: () => fs.readDirectory(`${folder}/nope`),
      })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide([spawner.layer, UnreadableFolderTest]),
        Effect.flip,
      )

      assert.strictEqual(failure._tag, 'PlatformError')
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect('reports the removal where the link naming the tree goes during its reset', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { a, folder, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, stdout)

      yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(layerResetTest(spawner, fs.remove(`${folder}/a-name`))),
      )

      assert.include(String(yield* TestConsole.logLines), 'its branch wt/a stays')
    }),
  )

  it.effect('keeps a tree whose reset fails, as it does with no floci serving', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const { folder, a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, {
        ...stdout,
        [`make -C ${a} reset`]: { exitCode: 2 },
      })

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, ChildExitError)
      assert.strictEqual(failure.code, 2)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [buildReset(a)],
      )
      assert.isTrue(yield* fs.exists(`${folder}/a-name`))
    }),
  )

  it.effect('stops where git fails on the tree, printing nothing, before its reset', () =>
    Effect.gen(function* () {
      const { a } = yield* makeWorktrees
      const spawner = yield* recordSpawner(128)

      const failure = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.flip,
      )

      assert.instanceOf(failure, ChildExitError)
      assert.strictEqual(failure.code, 128)
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  it.effect.each([
    {
      defect: (a: string) => `git printed no common dir of ${a}`,
      missing: 'the common dir',
      printed: (a: string) => ({
        [`git -C ${a} rev-parse --path-format=absolute --git-dir --git-common-dir`]:
          '/repo/.git/worktrees/a\n',
      }),
    },
    {
      defect: () => 'git listed a worktree without its path or its commit',
      missing: 'the path of a tree it lists',
      printed: () => ({ 'git worktree list --porcelain -z': printWorktrees([['HEAD 1a2b']]) }),
    },
  ])('dies where git leaves out $missing, before its reset', ({ defect, printed }) =>
    Effect.gen(function* () {
      const { a, stdout } = yield* makeWorktrees
      const spawner = yield* recordSpawner(0, { ...stdout, ...printed(a) })

      const died = yield* runCli(['--dir', a, '--yes']).pipe(
        Effect.provide(spawner.layer),
        Effect.catchDefect((defect) => Effect.succeed(defect)),
      )

      assert.strictEqual(died, defect(a))
      assert.deepStrictEqual(
        Arr.filter(
          yield* spawner.calls,
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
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
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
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
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [],
      )
    }),
  )

  // `up` from the first choice is the last: `a`, unless the folder `b` is offered a second time.
  it.effect(
    'offers a folder once where a link of it has the name of a tree gone from the disk',
    () =>
      Effect.gen(function* () {
        const { a, folder, stdout } = yield* makeWorktrees
        const spawner = yield* recordSpawner(0, {
          ...stdout,
          'git worktree list --porcelain -z': printWorktrees([
            [`worktree ${folder}/b`, 'HEAD 1a2b', 'branch refs/heads/wt/b'],
            [`worktree ${a}`, 'HEAD 1a2b', 'branch refs/heads/wt/a'],
            [`worktree ${folder}/b-name`, 'HEAD 3c4d', 'branch refs/heads/old-work'],
          ]),
        })

        yield* runCli([]).pipe(
          Effect.provide(Layer.merge(spawner.layer, layerTerminalTest(['up', 'return', 'y']))),
        )

        assert.deepStrictEqual(
          Arr.filter(
            yield* spawner.calls,
            (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
          ),
          [buildReset(a), ['git', 'worktree', 'remove', a]],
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
          (argv) => Arr.contains(argv, 'make') || Arr.contains(argv, 'remove'),
        ),
        [buildReset(a), ['git', 'worktree', 'remove', a]],
      )
    }),
  )
})
