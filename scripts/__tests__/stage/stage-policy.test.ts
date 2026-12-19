import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { StagePolicy } from '#scripts/stage/stage-policy'
import { StageKindError } from '#scripts/stage/stage.model'

describe('StagePolicy.ensureKind', () => {
  it.effect.each([
    { kind: 'dev', stage: 'app-template_main' },
    { kind: 'deploy', stage: 'prod' },
    { kind: 'deploy', stage: 'pr-12' },
  ] as const)('passes $stage to a $kind command', ({ stage, kind }) =>
    Effect.gen(function* () {
      assert.strictEqual(yield* StagePolicy.ensureKind(stage, kind), stage)
    }),
  )

  it.effect.each([
    { kind: 'dev', stage: 'prod' },
    { kind: 'dev', stage: 'pr-12' },
    { kind: 'deploy', stage: 'app-template_main' },
  ] as const)('refuses $stage to a $kind command', ({ stage, kind }) =>
    Effect.gen(function* () {
      const error = yield* StagePolicy.ensureKind(stage, kind).pipe(Effect.flip)

      assert.instanceOf(error, StageKindError)
      assert.deepStrictEqual({ kind: error.kind, stage: error.stage }, { kind, stage })
    }),
  )
})
