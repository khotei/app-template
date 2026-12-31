import { Match, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { RecogniseIdentity } from '@app-template/ui/identity'

/**
 * Has the api know the user, and draws the slot of the state that is in: the page in `succeeded`
 * once the api knows them. An api that knows no user right after it set the cookie means a browser
 * that keeps none, which the user alone can mend: that error has a slot apart from the api's own.
 * Who draws it asks again by invalidating `RecogniseIdentity`, and after a defect by a new `key`.
 */
export const IdentityRecognitionNoDeps = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'IdentityRecognition',
  queries: { recognition: { args: () => ({}), query: RecogniseIdentity } },
  restore: false,
  slots: ['apiFailed', 'loading', 'succeeded', 'userUnknown'],
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    AsyncResult.matchWithError(h.queries.recognition, {
      onDefect: () => h.slots.apiFailed,
      onError: (error, { waiting }) =>
        waiting
          ? h.slots.loading
          : Match.valueTags(error, {
              HttpClientError: () => h.slots.apiFailed,
              IdentityUnknownError: () => h.slots.userUnknown,
              RequestInvalidError: () => h.slots.apiFailed,
              SchemaError: () => h.slots.apiFailed,
            }),
      onInitial: () => h.slots.loading,
      onSuccess: () => h.slots.succeeded,
    }),
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const IdentityRecognition = Component.provide(
  IdentityRecognitionNoDeps,
  RecogniseIdentity.layer,
  {
    server: false,
  },
)
