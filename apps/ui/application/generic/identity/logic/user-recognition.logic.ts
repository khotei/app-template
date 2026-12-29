import { Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'

/** Whether the api knows the user: any call that needs one is made once it `Succeeded`. */
export const UserRecognitionState = UiSchema.TaggedEnum({
  Failed: { error: AuthenticateUser.error },
  Loading: {},
  Succeeded: {},
})

const UserRecognitionMessage = UiSchema.TaggedEnum({
  FailedAuthenticateUser: { error: AuthenticateUser.error },
  SucceededAuthenticateUser: {},
})

const authenticateUser = () =>
  AuthenticateUser.make().pipe(
    Command.match({
      onFailure: (error) => UserRecognitionMessage.FailedAuthenticateUser({ error }),
      onSuccess: () => UserRecognitionMessage.SucceededAuthenticateUser(),
    }),
  )

/**
 * Has the api know the user as it starts, and holds what stands in its `succeeded` slot back until
 * then: the slot of each other state gives what shows meanwhile, and each interface adds the view.
 * Who draws it asks again by a new `key`, which starts it over.
 */
export const UserRecognitionLogic = Component.define({
  message: UserRecognitionMessage,
  model: Schema.Struct({ state: UserRecognitionState }),
  name: 'UserRecognition',
  restore: false,
  slots: ['apiFailed', 'cookieBlocked', 'loading', 'succeeded'],
}).logic({
  init: ($) => $.set({ state: UserRecognitionState.Loading() }).run(authenticateUser()),
  update: {
    FailedAuthenticateUser: ($, { error }) =>
      $.set({ state: UserRecognitionState.Failed({ error }) }),
    SucceededAuthenticateUser: ($) => $.set({ state: UserRecognitionState.Succeeded() }),
  },
})
