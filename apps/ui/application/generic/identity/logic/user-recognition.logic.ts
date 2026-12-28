import { Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'

/** Whether the api knows the user: any call that needs one is made once it is `Recognised`. */
export const UserRecognitionState = UiSchema.TaggedEnum({
  CookieNotKept: {},
  NotRecognised: {},
  Recognised: {},
  Recognising: {},
})

const UserRecognitionMessage = UiSchema.TaggedEnum({
  FailedAuthenticateUser: { isCookieKept: Schema.Boolean },
  RequestedRetry: {},
  SucceededAuthenticateUser: {},
})

const authenticateUser = () =>
  AuthenticateUser.make().pipe(
    Command.match({
      onFailure: ({ _tag }) =>
        UserRecognitionMessage.FailedAuthenticateUser({
          isCookieKept: _tag !== 'IdentityUnknownError',
        }),
      onSuccess: () => UserRecognitionMessage.SucceededAuthenticateUser(),
    }),
  )

/**
 * Has the api know the user as it starts, and holds what stands in its `page` slot back until then,
 * without its view, which each interface adds.
 */
export const UserRecognitionLogic = Component.define({
  message: UserRecognitionMessage,
  model: Schema.Struct({ state: UserRecognitionState }),
  name: 'UserRecognition',
  restore: false,
  slots: ['page'],
}).logic({
  init: ($) => $.set({ state: UserRecognitionState.Recognising() }).run(authenticateUser()),
  update: {
    FailedAuthenticateUser: ($, { isCookieKept }) =>
      $.set({
        state: isCookieKept
          ? UserRecognitionState.NotRecognised()
          : UserRecognitionState.CookieNotKept(),
      }),
    RequestedRetry: ($) =>
      $.model.state._tag === 'Recognising'
        ? $.model
        : $.set({ state: UserRecognitionState.Recognising() }).run(authenticateUser()),
    SucceededAuthenticateUser: ($) => $.set({ state: UserRecognitionState.Recognised() }),
  },
})
