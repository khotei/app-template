import { Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { Api } from '#ui-learning/api/chat.http'
import { ShareController } from '#ui-learning/api/share-controller.service'

export const ShareHandler = HttpApiBuilder.group(
  Api,
  'shares',
  Effect.fnUntraced(function* (handlers) {
    const shares = yield* ShareController

    return handlers.handleAll({
      isAddressTaken: Effect.fn('ShareHandler.isAddressTaken')(({ params }) =>
        shares.isAddressTaken(params.address),
      ),
      share: Effect.fn('ShareHandler.share')(({ payload }) => shares.share(payload)),
    })
  }),
)
