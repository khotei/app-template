import { Match, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'

/** Whether the api knows the user: any call that needs one is made once it is `recognised`. */
const UserRecognitionState = Schema.Literals([
  'cookieNotKept',
  'notRecognised',
  'recognised',
  'recognising',
])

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
 * Has the api know the user as it starts, and holds what stands in its `recognised` slot back until
 * then: the slot of each other state gives what shows meanwhile, and each interface adds the view.
 * Who draws it asks again by a new `key`, which starts it over.
 */
export const UserRecognitionLogic = Component.define({
  message: UserRecognitionMessage,
  model: Schema.Struct({ state: UserRecognitionState }),
  name: 'UserRecognition',
  restore: false,
  slots: UserRecognitionState.literals,
}).logic({
  init: ($) => $.set({ state: 'recognising' }).run(authenticateUser()),
  update: {
    FailedAuthenticateUser: ($, { error }) =>
      $.set({
        state: Match.valueTags(error, {
          HttpClientError: () => 'notRecognised' as const,
          IdentityUnknownError: () => 'cookieNotKept' as const,
          RequestInvalidError: () => 'notRecognised' as const,
          SchemaError: () => 'notRecognised' as const,
        }),
      }),
    SucceededAuthenticateUser: ($) => $.set({ state: 'recognised' }),
  },
})
