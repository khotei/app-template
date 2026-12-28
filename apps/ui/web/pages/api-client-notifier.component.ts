import { Array as Arr, Schema } from 'effect'
import { UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiClientListener, LostRequest } from '@app-template/ui/api-client/logic'

const noticeId = 'api-lost'

const ApiClientNotifierMessage = UiSchema.TaggedEnum({
  ChangedLostRequests: { lost: Schema.Array(LostRequest) },
})

/**
 * Says in one notice that the api is lost, and draws nothing itself. The notice is raised when a
 * request is newly lost, so a poll that keeps failing does not bring it back once it is gone. It goes
 * once no request is lost, or by itself, as where nothing asks again no answer would take it away.
 */
export const ApiClientNotifier = Html.component({
  message: ApiClientNotifierMessage,
  model: Schema.Struct({ lost: Schema.Array(LostRequest) }),
  name: 'ApiClientNotifier',
  reads: {
    apiClientListener: {
      onChange: (lost) => ApiClientNotifierMessage.ChangedLostRequests({ lost }),
      provider: ApiClientListener,
    },
  },
}).make({
  init: () => ({ lost: [] }),
  update: {
    ChangedLostRequests: ($, { lost }) => {
      const next = $.set({ lost })
      if (lost.length === 0)
        return next.send(ToastProvider, { _tag: 'RequestedClose', id: noticeId })
      if (Arr.difference(lost, $.model.lost).length === 0) return next

      return next.send(ToastProvider, {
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
