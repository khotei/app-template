import { Effect, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'

import { ApiClientEvent, ApiClientEvents } from '@app-template/ui-kernel/api-client'

const ApiConnectionMessage = UiSchema.TaggedEnum({ AnsweredApi: {}, LostApi: {} })

const apiClientEvents = Subscription.make(
  'ApiClientEvents',
  Stream.unwrap(Effect.map(ApiClientEvents, ({ subscribe }) => subscribe)).pipe(
    Stream.map(
      ApiClientEvent.$match({
        // A refusal is an answer too: only the api's own failure is a loss.
        RequestFailed: ({ status }) =>
          status === undefined || status >= 500
            ? ApiConnectionMessage.LostApi()
            : ApiConnectionMessage.AnsweredApi(),
        RequestSucceeded: () => ApiConnectionMessage.AnsweredApi(),
      }),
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
  subscriptions: () => [apiClientEvents],
  update: {
    AnsweredApi: ($) => $.evolve({ isLost: false }),
    LostApi: ($) => $.evolve({ isLost: true }),
  },
})
