import { Schema } from 'effect'
import { Subscription, UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiClient } from '@app-template/ui-kernel/api-client'

const ApiClientNotifierMessage = UiSchema.TaggedEnum({ HeardRequestLost: {} })

const requestsLost = Subscription.make(
  'RequestsLost',
  ApiClient.on({ RequestLost: () => ApiClientNotifierMessage.HeardRequestLost() }),
)

/**
 * Says in one notice, however many requests are lost, that the api is lost, and draws nothing itself.
 * The notice goes by itself after a while, and the next loss brings it back.
 */
export const ApiClientNotifier = Html.component({
  message: ApiClientNotifierMessage,
  model: Schema.Struct({}),
  name: 'ApiClientNotifier',
}).make({
  init: () => ({}),
  subscriptions: () => [requestsLost],
  update: {
    HeardRequestLost: ($) =>
      $.send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: {
          id: 'api-lost',
          priority: 'high',
          timeout: 5000,
          title: 'The server is not answering',
        },
      }),
  },
  view: () => View.text(''),
})
