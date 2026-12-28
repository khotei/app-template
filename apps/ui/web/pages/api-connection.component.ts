import { Effect, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'

import { ApiOutcomes } from '@app-template/ui-kernel/api-client'

const ApiConnectionMessage = UiSchema.TaggedEnum({ AnsweredApi: {}, LostApi: {} })

const apiOutcomes = Subscription.make(
  'ApiOutcomes',
  Stream.unwrap(
    Effect.gen(function* () {
      const outcomes = yield* ApiOutcomes

      return Stream.fromPubSub(outcomes)
    }),
  ).pipe(
    Stream.map((outcome) =>
      outcome === 'lost' ? ApiConnectionMessage.LostApi() : ApiConnectionMessage.AnsweredApi(),
    ),
  ),
)

/** Whether the api is lost, by its last call: the page's one state of it, which any piece reads. */
export const ApiConnection = Component.define({
  message: ApiConnectionMessage,
  model: Schema.Struct({ isLost: Schema.Boolean }),
  name: 'ApiConnection',
  restore: false,
  shares: ({ model }) => model.isLost,
}).make({
  init: () => ({ isLost: false }),
  subscriptions: () => [apiOutcomes],
  update: {
    AnsweredApi: ($) => $.evolve({ isLost: false }),
    LostApi: ($) => $.evolve({ isLost: true }),
  },
})
