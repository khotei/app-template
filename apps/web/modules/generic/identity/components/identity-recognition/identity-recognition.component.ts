import { Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  IdentityPresentation,
  IdentityPresentationPolicy,
  RecogniseIdentity,
} from '@app-template/ui/identity'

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
    IdentityPresentation.match(IdentityPresentationPolicy.build(h.queries.recognition), {
      ApiFailed: () => h.slots.apiFailed,
      Known: () => h.slots.succeeded,
      Loading: () => h.slots.loading,
      UserUnknown: () => h.slots.userUnknown,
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
