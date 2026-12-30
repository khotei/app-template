import { Array as Arr, Effect, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'

import { ApiClientEvents } from '@app-template/ui-kernel/api-client'

/** A request the api left lost: it was not reached, or answered with a 5xx. */
export const LostRequest = Schema.Struct({ method: Schema.String, url: Schema.String })
export type LostRequest = typeof LostRequest.Type

const ApiClientListenerMessage = UiSchema.TaggedEnum({
  AnsweredRequest: { request: LostRequest },
  LostRequest: { request: LostRequest },
  RequestedClear: {},
})

const apiClientEvents = Subscription.make(
  'ApiClientEvents',
  Stream.unwrap(Effect.map(ApiClientEvents, ({ subscribe }) => subscribe)).pipe(
    Stream.map(({ method, status, url }) => {
      const request = { method, url }

      // A refusal is an answer too: only the api's own failure is a loss.
      return status === undefined || status >= 500
        ? ApiClientListenerMessage.LostRequest({ request })
        : ApiClientListenerMessage.AnsweredRequest({ request })
    }),
  ),
)

/**
 * The requests the api left lost, each by its own last call, so one that is answered says nothing of
 * another. An interface provides it once, over its root; any component under it reads the list and
 * does with a loss what its own place asks. The interface clears it once the user was told, so the
 * next failure, of the same request too, is a new loss.
 */
export const ApiClientListener = Component.define({
  message: ApiClientListenerMessage,
  model: Schema.Struct({ lost: Schema.Array(LostRequest) }),
  name: 'ApiClientListener',
  restore: false,
  shares: { receives: ['RequestedClear'], value: ({ model }) => model.lost },
}).make({
  init: () => ({ lost: [] }),
  subscriptions: () => [apiClientEvents],
  update: {
    AnsweredRequest: ($, { request }) => $.evolve({ lost: Arr.difference([request]) }),
    LostRequest: ($, { request }) => $.evolve({ lost: Arr.union([request]) }),
    RequestedClear: ($) => $.set({ lost: [] }),
  },
})
