import { Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AuthenticateUser } from '@app-template/ui/identity/logic'

/** Has the user registered or recognised as it is first drawn, and shows nothing. */
export const UserRecognitionNoDeps = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'UserRecognition',
}).make({
  init: ($) => $.set({}).run(AuthenticateUser.make()),
  update: ($) => $.model,
  view: (h) => h.div,
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const UserRecognition = Component.provide(UserRecognitionNoDeps, AuthenticateUser.layer, {
  server: false,
})
