import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { ShareController } from '#ui-learning/api/share-controller.service'

describe('ShareController', () => {
  describe('isAddressTaken', () => {
    it.effect('has an address taken once a chat is shared at it, and not before', () =>
      Effect.gen(function* () {
        const shares = yield* ShareController

        const before = yield* shares.isAddressTaken('layer-notes')
        yield* shares.share({ address: 'layer-notes', title: 'Notes on Layers' })
        const after = yield* shares.isAddressTaken('layer-notes')

        assert.deepStrictEqual({ after, before }, { after: true, before: false })
      }).pipe(Effect.provide(ShareController.layer)),
    )
  })
})
