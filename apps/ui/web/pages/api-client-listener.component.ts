import { Array as Arr, Effect, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'

import { ApiClientEvents } from '@app-template/ui-kernel/api-client'

const ApiClientListenerMessage = UiSchema.TaggedEnum({
  AnsweredRequest: { request: Schema.String },
  LostRequest: { request: Schema.String },
})

const apiClientEvents = Subscription.make(
  'ApiClientEvents',
  Stream.unwrap(Effect.map(ApiClientEvents, ({ subscribe }) => subscribe)).pipe(
    Stream.map(({ method, status, url }) => {
      const request = `${method} ${url}`

      // A refusal is an answer too: only the api's own failure is a loss.
      return status === undefined || status >= 500
        ? ApiClientListenerMessage.LostRequest({ request })
        : ApiClientListenerMessage.AnsweredRequest({ request })
    }),
  ),
)

/**
 * The requests the api left lost, each by its own last call, so one that is answered says nothing of
 * another: the page's one state of it, which any piece reads.
 */
export const ApiClientListener = Component.define({
  message: ApiClientListenerMessage,
  model: Schema.Struct({ lost: Schema.Array(Schema.String) }),
  name: 'ApiClientListener',
  restore: false,
  shares: ({ model }) => model.lost,
}).make({
  init: () => ({ lost: [] }),
  subscriptions: () => [apiClientEvents],
  update: {
    AnsweredRequest: ($, { request }) => $.evolve({ lost: Arr.filter((lost) => lost !== request) }),
    LostRequest: ($, { request }) => $.evolve({ lost: Arr.union([request]) }),
  },
})
