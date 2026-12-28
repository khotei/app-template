import { Match, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'

/** Whether the api knows the user: any call that needs one is made once it is `Recognised`. */
export const UserRecognitionState = UiSchema.TaggedEnum({
  CookieNotKept: {},
  NotRecognised: {},
  Recognised: {},
  Recognising: {},
})

export const UserRecognitionMessage = UiSchema.TaggedEnum({
  FailedAuthenticateUser: { error: AuthenticateUser.error },
  RequestedRetry: {},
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
 * Has the api know the user as it starts, and holds what stands in its `page` slot back until then:
 * a slot for each other state gives what shows meanwhile, and each interface adds the view. Only a
 * user not recognised is asked for again: a browser that blocks cookies answers the same, and each
 * try would register one more user.
 */
export const UserRecognitionLogic = Component.define({
  message: UserRecognitionMessage,
  model: Schema.Struct({ state: UserRecognitionState }),
  name: 'UserRecognition',
  restore: false,
  slots: ['cookieNotKept', 'notRecognised', 'page', 'recognising'],
}).logic({
  init: ($) => $.set({ state: UserRecognitionState.Recognising() }).run(authenticateUser()),
  update: {
    FailedAuthenticateUser: ($, { error }) =>
      $.set({
        state: Match.valueTags(error, {
          HttpClientError: () => UserRecognitionState.NotRecognised(),
          IdentityUnknownError: () => UserRecognitionState.CookieNotKept(),
          RequestInvalidError: () => UserRecognitionState.NotRecognised(),
          SchemaError: () => UserRecognitionState.NotRecognised(),
        }),
      }),
    RequestedRetry: ($) =>
      UserRecognitionState.match($.model.state, {
        CookieNotKept: () => $.model,
        NotRecognised: () =>
          $.set({ state: UserRecognitionState.Recognising() }).run(authenticateUser()),
        Recognised: () => $.model,
        Recognising: () => $.model,
      }),
    SucceededAuthenticateUser: ($) => $.set({ state: UserRecognitionState.Recognised() }),
  },
})
