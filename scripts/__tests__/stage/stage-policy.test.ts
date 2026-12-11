import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { StageKindError } from '#scripts/stage/stage.model'
import { StagePolicy } from '#scripts/stage/stage-policy'

describe('StagePolicy.ensureKind', () => {
  it.effect.each([
    { stage: 'app-template_main', kind: 'dev' },
    { stage: 'prod', kind: 'deploy' },
    { stage: 'pr-12', kind: 'deploy' },
  ] as const)('passes $stage to a $kind command', ({ stage, kind }) =>
    Effect.gen(function* () {
      assert.strictEqual(yield* StagePolicy.ensureKind(stage, kind), stage)
    }),
  )

  it.effect.each([
    { stage: 'prod', kind: 'dev' },
    { stage: 'pr-12', kind: 'dev' },
    { stage: 'app-template_main', kind: 'deploy' },
  ] as const)('refuses $stage to a $kind command', ({ stage, kind }) =>
    Effect.gen(function* () {
      const error = yield* StagePolicy.ensureKind(stage, kind).pipe(Effect.flip)

      assert.instanceOf(error, StageKindError)
      assert.deepStrictEqual({ stage: error.stage, kind: error.kind }, { stage, kind })
    }),
  )
})
