import { Array as Arr, Context, Effect, Layer, Ref } from 'effect'

import { SharePolicy } from '#ui-learning/api/share-policy'
import { AddressTakenError, type Share } from '#ui-learning/api/share.model'

/** The one address that is taken when the page starts. */
const seedShares: ReadonlyArray<Share> = [{ address: 'team-notes', title: 'Notes of the team' }]

/** The shared chats. They live in the memory of the page, so a reload starts them again. */
export class ShareController extends Context.Service<
  ShareController,
  {
    readonly isAddressTaken: (address: string) => Effect.Effect<boolean>
    readonly share: (share: Share) => Effect.Effect<Share, AddressTakenError>
  }
>()('@app-template/apps/ui-learning/api/ShareController') {
  static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const shares = yield* Ref.make(seedShares)

      return ShareController.of({
        isAddressTaken: Effect.fn('ShareController.isAddressTaken')(function* (address) {
          const all = yield* Ref.get(shares)
          return SharePolicy.isAddressTaken(all, address)
        }),
        // It decides and writes in one step, so of two shares of one address the later is refused.
        share: Effect.fn('ShareController.share')(function* (share) {
          const isTaken = yield* Ref.modify(shares, (all) =>
            SharePolicy.isAddressTaken(all, share.address)
              ? [true, all]
              : [false, Arr.append(all, share)],
          )
          if (isTaken) return yield* new AddressTakenError({ address: share.address })
          return share
        }),
      })
    }),
  )
}
