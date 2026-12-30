import { Schema } from 'effect'
import { UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiClientListener, LostRequest } from '@app-template/ui-headless/api-client/logic'

/** The notice's id, by which `Pages` knows that it was closed. */
export const noticeId = 'api-lost'

const ApiClientNotifierMessage = UiSchema.TaggedEnum({
  ChangedLostRequests: { lost: Schema.Array(LostRequest) },
})

/**
 * Says in one notice that the api is lost, and draws nothing itself. The notice stands while a
 * request is lost, and goes by itself after a while, as where nothing asks again no answer would take
 * it away.
 */
export const ApiClientNotifier = Html.component({
  message: ApiClientNotifierMessage,
  model: Schema.Struct({}),
  name: 'ApiClientNotifier',
  reads: {
    apiClientListener: {
      onChange: (lost) => ApiClientNotifierMessage.ChangedLostRequests({ lost }),
      provider: ApiClientListener,
    },
  },
}).make({
  init: () => ({}),
  update: {
    ChangedLostRequests: ($, { lost }) => {
      if (lost.length === 0) return $.send(ToastProvider, { _tag: 'RequestedClose', id: noticeId })

      return $.send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: {
          id: noticeId,
          priority: 'high',
          timeout: 5000,
          title: 'The server is not answering',
        },
      })
    },
  },
  view: () => View.text(''),
})
