import { assert, describe, it } from '@effect/vitest'
import { Result, Struct } from 'effect'

import { WorktreePolicy } from '#scripts/worktree/worktree-policy'
import {
  StageInvalidError,
  WorktreeCurrentError,
  WorktreeDirtyError,
  WorktreeMainError,
  WorktreeNestedError,
} from '#scripts/worktree/worktree.model'

describe('WorktreePolicy.ensureStage', () => {
  it.each([{ stage: 'app_x' }, { stage: 'app-template_feature-1' }])(
    'passes the stage $stage',
    ({ stage }) => {
      assert.isTrue(Result.isSuccess(WorktreePolicy.ensureStage(stage)))
    },
  )

  it.each([{ stage: 'app_my.feature' }, { stage: '_x' }, { stage: 'app x' }])(
    'refuses the stage $stage, which Alchemy takes as no name',
    ({ stage }) => {
      const error = Result.merge(WorktreePolicy.ensureStage(stage))

      assert.instanceOf(error, StageInvalidError)
      assert.strictEqual(error.stage, stage)
    },
  )
})

describe('WorktreePolicy.ensureLinked', () => {
  it('passes a linked worktree', () => {
    const dirs = { commonDir: '/repo/.git', gitDir: '/repo/.git/worktrees/a' }

    assert.isTrue(Result.isSuccess(WorktreePolicy.ensureLinked('/trees/a', dirs)))
  })

  it('refuses the main tree', () => {
    const dirs = { commonDir: '/repo/.git', gitDir: '/repo/.git' }

    const error = Result.merge(WorktreePolicy.ensureLinked('/repo', dirs))

    assert.instanceOf(error, WorktreeMainError)
    assert.strictEqual(error.dir, '/repo')
  })
})

describe('WorktreePolicy.ensureOutside', () => {
  it('passes a tree the command runs outside', () => {
    assert.isTrue(Result.isSuccess(WorktreePolicy.ensureOutside('/trees/a', '/repo')))
  })

  it('refuses the tree the command runs in', () => {
    const error = Result.merge(WorktreePolicy.ensureOutside('/trees/a', '/trees/a'))

    assert.instanceOf(error, WorktreeCurrentError)
    assert.strictEqual(error.dir, '/trees/a')
  })
})

describe('WorktreePolicy.ensureHoldsNone', () => {
  it('passes a tree that holds no other worktree, beside one sharing its prefix', () => {
    const trees = [{ tree: '/trees/a' }, { tree: '/trees/ab' }]

    assert.isTrue(Result.isSuccess(WorktreePolicy.ensureHoldsNone('/trees/a', trees)))
  })

  it('refuses a tree that holds another worktree', () => {
    const trees = [{ tree: '/trees/a' }, { tree: '/trees/a/.claude/worktrees/c' }]

    const error = Result.merge(WorktreePolicy.ensureHoldsNone('/trees/a', trees))

    assert.instanceOf(error, WorktreeNestedError)
    assert.deepStrictEqual(Struct.pick(error, ['dir', 'worktree']), {
      dir: '/trees/a',
      worktree: '/trees/a/.claude/worktrees/c',
    })
  })
})

describe('WorktreePolicy.ensureClean', () => {
  it('passes a tree whose status is empty', () => {
    assert.isTrue(Result.isSuccess(WorktreePolicy.ensureClean('/trees/a', { status: '' })))
  })

  it('refuses a tree with uncommitted work', () => {
    const error = Result.merge(WorktreePolicy.ensureClean('/trees/a', { status: ' M Makefile' }))

    assert.instanceOf(error, WorktreeDirtyError)
    assert.strictEqual(error.dir, '/trees/a')
  })
})
