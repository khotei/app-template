import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AuthenticateUser, UserRecognitionLogic } from '@app-template/ui/identity/logic'

/** The slot of the state it is in: the page in its own once the api knows the user. */
export const UserRecognitionNoDeps = Html.component(UserRecognitionLogic).make({
  view: (h, { state }) => h.slots[state],
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const UserRecognition = Component.provide(UserRecognitionNoDeps, AuthenticateUser.layer, {
  server: false,
})
