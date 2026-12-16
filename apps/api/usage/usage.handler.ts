import { Effect } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'

import { UserLlmUsageCalculator } from '@app-template/application/usage'
import { Api, Identity } from '@app-template/rest-api'

export const UsageHandler = HttpApiBuilder.group(
  Api,
  'usage',
  Effect.fnUntraced(function* (handlers) {
    const calculator = yield* UserLlmUsageCalculator

    return handlers.handle(
      'getCurrent',
      Effect.fn('UsageHandler.getCurrent')(function* () {
        const identity = yield* Identity
        return yield* calculator.getCurrent(identity.userId)
      }),
    )
  }),
)
