import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  IdentityRecognitionLogic,
  IdentityRecognitionState,
  RecogniseIdentity,
} from '@app-template/ui-headless/identity/logic'

/**
 * The slot of the state it is in: the page in `succeeded` once the api knows the user. An api
 * that knows no user right after it set the cookie means a browser that keeps none, which the user
 * alone can mend: that error has a slot apart from the api's own.
 */
export const IdentityRecognitionNoDeps = Html.component(IdentityRecognitionLogic).make({
  view: (h, { state }) =>
    IdentityRecognitionState.match(state, {
      Failed: ({ error }) =>
        error._tag === 'IdentityUnknownError' ? h.slots.cookieBlocked : h.slots.apiFailed,
      Loading: () => h.slots.loading,
      Succeeded: () => h.slots.succeeded,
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
