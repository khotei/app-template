import { assert, describe, it } from '@effect/vitest'
import { Result, Struct } from 'effect'

import { StagePolicy } from '#scripts/stage/stage-policy'
import { StageKindError } from '#scripts/stage/stage.model'

describe('StagePolicy.ensureKind', () => {
  it.each([
    { kind: 'dev', stage: 'app-template_main' },
    { kind: 'deploy', stage: 'prod' },
    { kind: 'deploy', stage: 'pr-12' },
  ] as const)('passes $stage to a $kind command', ({ stage, kind }) => {
    assert.isTrue(Result.isSuccess(StagePolicy.ensureKind(stage, kind)))
  })

  it.each([
    { kind: 'dev', stage: 'prod' },
    { kind: 'dev', stage: 'pr-12' },
    { kind: 'deploy', stage: 'app-template_main' },
  ] as const)('refuses $stage to a $kind command', ({ stage, kind }) => {
    const error = Result.merge(StagePolicy.ensureKind(stage, kind))

    assert.instanceOf(error, StageKindError)
    assert.deepStrictEqual(Struct.pick(error, ['kind', 'stage']), { kind, stage })
  })
})
