import { assert, describe, it } from '@effect/vitest'
import { Effect, Exit, Result, Struct } from 'effect'

import { WorktreePolicy } from '#scripts/worktree/worktree-policy'
import {
  StageInvalidError,
  WorktreeCurrentError,
  WorktreeDirtyError,
  WorktreeMainError,
  WorktreeNestedError,
} from '#scripts/worktree/worktree.model'

describe('WorktreePolicy.ensureStage', () => {
  it.effect.each([{ stage: 'app_x' }, { stage: 'app-template_feature-1' }])(
    'passes the stage $stage',
    ({ stage }) =>
      Effect.gen(function* () {
        assert.strictEqual(yield* WorktreePolicy.ensureStage(stage), stage)
      }),
  )

  it.effect.each([{ stage: 'app_my.feature' }, { stage: '_x' }, { stage: 'app x' }])(
    'refuses the stage $stage, which Alchemy takes as no name',
    ({ stage }) =>
      Effect.gen(function* () {
        const error = yield* WorktreePolicy.ensureStage(stage).pipe(Effect.flip)

        assert.instanceOf(error, StageInvalidError)
        assert.strictEqual(error.stage, stage)
      }),
  )
})

describe('WorktreePolicy.ensureLinked', () => {
  it.effect("passes a linked worktree, handing back git's common dir", () =>
    Effect.gen(function* () {
      const commonDir = yield* WorktreePolicy.ensureLinked('/trees/a', [
        '/repo/.git/worktrees/a',
        '/repo/.git',
      ])

      assert.strictEqual(commonDir, '/repo/.git')
    }),
  )

  it.effect('refuses the main tree', () =>
    Effect.gen(function* () {
      const error = yield* WorktreePolicy.ensureLinked('/repo', ['/repo/.git', '/repo/.git']).pipe(
        Effect.flip,
      )

      assert.instanceOf(error, WorktreeMainError)
      assert.strictEqual(error.dir, '/repo')
    }),
  )

  it.effect('refuses git dirs of one line', () =>
    Effect.gen(function* () {
      const exit = yield* WorktreePolicy.ensureLinked('/trees/a', ['/repo/.git']).pipe(Effect.exit)

      assert.deepStrictEqual(
        Exit.findDefect(exit),
        Result.succeed('git printed no common dir of /trees/a'),
      )
    }),
  )
})

describe('WorktreePolicy.ensureOutside', () => {
  it.effect('passes a tree the command runs outside', () =>
    WorktreePolicy.ensureOutside('/trees/a', '/repo'),
  )

  it.effect('refuses the tree the command runs in', () =>
    Effect.gen(function* () {
      const error = yield* WorktreePolicy.ensureOutside('/trees/a', '/trees/a').pipe(Effect.flip)

      assert.instanceOf(error, WorktreeCurrentError)
      assert.strictEqual(error.dir, '/trees/a')
    }),
  )
})

describe('WorktreePolicy.ensureHoldsNone', () => {
  it.effect('passes a tree that holds no other worktree, beside one sharing its prefix', () =>
    WorktreePolicy.ensureHoldsNone('/trees/a', ['/trees/a', '/trees/ab']),
  )

  it.effect('refuses a tree that holds another worktree', () =>
    Effect.gen(function* () {
      const error = yield* WorktreePolicy.ensureHoldsNone('/trees/a', [
        '/trees/a',
        '/trees/a/.claude/worktrees/c',
      ]).pipe(Effect.flip)

      assert.instanceOf(error, WorktreeNestedError)
      assert.deepStrictEqual(Struct.pick(error, ['dir', 'worktree']), {
        dir: '/trees/a',
        worktree: '/trees/a/.claude/worktrees/c',
      })
    }),
  )
})

describe('WorktreePolicy.ensureClean', () => {
  it.effect('passes a tree whose status is empty', () =>
    WorktreePolicy.ensureClean('/trees/a', { status: '' }),
  )

  it.effect('refuses a tree with uncommitted work', () =>
    Effect.gen(function* () {
      const error = yield* WorktreePolicy.ensureClean('/trees/a', { status: ' M Makefile' }).pipe(
        Effect.flip,
      )

      assert.instanceOf(error, WorktreeDirtyError)
      assert.strictEqual(error.dir, '/trees/a')
    }),
  )
})
