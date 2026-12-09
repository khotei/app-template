import { assert, describe, it } from '@effect/vitest'
import { Stage } from 'alchemy/Stage'
import { Effect } from 'effect'

import { CurrentStage } from '#runtime/common/current-stage'

const hostByKind = { deploy: 'aws', dev: 'floci' } as const

describe('CurrentStage.pick', () => {
  it.effect.each([
    ['prod', 'aws'],
    ['pr-7', 'aws'],
    ['app-template_pattern-audit', 'floci'],
  ] as const)("picks the row of %s's kind", ([stage, host]) =>
    Effect.gen(function* () {
      const picked = yield* CurrentStage.pick(hostByKind)

      assert.strictEqual(picked, host)
    }).pipe(Effect.provideService(Stage, stage)),
  )
})
