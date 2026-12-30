import { Schema } from 'effect'
import { UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiFailure } from '@app-template/ui/headless/api-failure'

const ApiClientNotifierMessage = UiSchema.TaggedEnum({ HeardApiLost: {} })

const apiLost = ApiFailure.onLost(() => ApiClientNotifierMessage.HeardApiLost())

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
  subscriptions: () => [apiLost],
  update: {
    HeardApiLost: ($) =>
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
