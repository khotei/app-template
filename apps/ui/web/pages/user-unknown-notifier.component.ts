import { Effect, Schema, Stream } from 'effect'
import { Subscription, UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { IdentityText } from '@app-template/ui-headless/identity/logic'
import { ApiClientEvents } from '@app-template/ui-kernel/api-client'

const UserUnknownNotifierMessage = UiSchema.TaggedEnum({ HeardUserUnknown: {} })

const usersUnknown = Subscription.make(
  'UsersUnknown',
  Stream.unwrap(
    Effect.gen(function* () {
      const events = yield* ApiClientEvents

      return events.subscribe
    }),
  ).pipe(
    Stream.filter(({ status }) => status === 401),
    Stream.map(() => UserUnknownNotifierMessage.HeardUserUnknown()),
  ),
)

/**
 * Says in a notice that stays until it is closed that the api no longer knows the user, whichever
 * call it refused, and draws nothing itself. It stands beside a page of a user the api knew: a 401
 * before that is the recognition's to say.
 */
export const UserUnknownNotifier = Html.component({
  message: UserUnknownNotifierMessage,
  model: Schema.Struct({}),
  name: 'UserUnknownNotifier',
}).make({
  init: () => ({}),
  subscriptions: () => [usersUnknown],
  update: {
    HeardUserUnknown: ($) =>
      $.send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: {
          id: 'user-unknown',
          priority: 'high',
          timeout: 0,
          title: `${IdentityText.unknown} Reload the page.`,
        },
      }),
  },
  view: () => View.text(''),
})
