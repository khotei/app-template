import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  AuthenticateUser,
  UserRecognitionLogic,
  UserRecognitionState,
} from '@app-template/ui/identity/logic'

/**
 * The slot of the state it is in: the page in `succeeded` once the api knows the user. An api
 * that knows no user right after it set the cookie means a browser that keeps none, which the user
 * alone can mend: that error has a slot apart from the api's own.
 */
export const UserRecognitionNoDeps = Html.component(UserRecognitionLogic).make({
  view: (h, { state }) =>
    UserRecognitionState.match(state, {
      Failed: ({ error }) =>
        error._tag === 'IdentityUnknownError' ? h.slots.cookieBlocked : h.slots.apiFailed,
      Loading: () => h.slots.loading,
      Succeeded: () => h.slots.succeeded,
    }),
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const UserRecognition = Component.provide(UserRecognitionNoDeps, AuthenticateUser.layer, {
  server: false,
})
