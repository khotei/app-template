import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import {
  FlociImageMismatchError,
  StageInvalidError,
  WorktreeDirtyError,
  WorktreeMainError,
} from '#scripts/worktree/worktree.model'
import { WorktreePolicy } from '#scripts/worktree/worktree-policy'

const pinned = 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.3'

describe('WorktreePolicy', () => {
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

  it.effect('passes a tree whose status is empty', () => WorktreePolicy.ensureClean('/trees/a', ''))

  it.effect('refuses a tree with uncommitted work', () =>
    Effect.gen(function* () {
      const error = yield* WorktreePolicy.ensureClean('/trees/a', ' M Makefile').pipe(Effect.flip)

      assert.instanceOf(error, WorktreeDirtyError)
      assert.strictEqual(error.dir, '/trees/a')
    }),
  )

  it.effect.each([
    { floci: 'on the pinned image', running: pinned },
    { floci: 'not running', running: '' },
  ])('passes a tree whose floci runs $floci', ({ running }) =>
    WorktreePolicy.ensureFlociImage('/trees/a', { pinned, running }),
  )

  it.effect('refuses a tree whose pinned image differs from the running one', () =>
    Effect.gen(function* () {
      const running = 'ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm'

      const error = yield* WorktreePolicy.ensureFlociImage('/trees/a', { pinned, running }).pipe(
        Effect.flip,
      )

      assert.instanceOf(error, FlociImageMismatchError)
      assert.deepStrictEqual(
        { dir: error.dir, image: error.image, running: error.running },
        { dir: '/trees/a', image: pinned, running },
      )
    }),
  )
})
