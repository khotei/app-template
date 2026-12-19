import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { Stage } from 'alchemy/Stage'

import { CurrentStage } from '#runtime/common/current-stage'

const hostByKind = { deploy: 'aws', dev: 'floci' } as const

describe('CurrentStage.pick', () => {
  it.effect.each([
    { host: 'aws', kind: 'deploy', stage: 'prod' },
    { host: 'floci', kind: 'dev', stage: 'app-template_main' },
  ] as const)('picks the $kind row on $stage', ({ stage, host }) =>
    Effect.gen(function* () {
      const picked = yield* CurrentStage.pick(hostByKind)

      assert.strictEqual(picked, host)
    }).pipe(Effect.provideService(Stage, stage)),
  )
})
