import { Schema } from 'effect'
import { UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiConnection } from '#pages/api-connection.component'

const noticeId = 'api-lost'

const ApiLostNoticeMessage = UiSchema.TaggedEnum({
  ChangedApiConnection: { isLost: Schema.Boolean },
})

/**
 * Says in one notice that the api is lost, and draws nothing itself. The notice is raised when the
 * api turns to lost, so a poll that keeps failing does not bring it back once it is gone. It goes at
 * the next answer, or by itself, as where nothing asks again no answer would take it away.
 */
export const ApiLostNotice = Html.component({
  message: ApiLostNoticeMessage,
  model: Schema.Struct({}),
  name: 'ApiLostNotice',
  reads: {
    apiConnection: {
      onChange: (isLost) => ApiLostNoticeMessage.ChangedApiConnection({ isLost }),
      provider: ApiConnection,
    },
  },
}).make({
  init: () => ({}),
  update: {
    ChangedApiConnection: ($, { isLost }) =>
      isLost
        ? $.send(ToastProvider, {
            _tag: 'RequestedAdd',
            toast: {
              id: noticeId,
              priority: 'high',
              timeout: 5000,
              title: 'The server is not answering',
            },
          })
        : $.send(ToastProvider, { _tag: 'RequestedClose', id: noticeId }),
  },
  view: () => View.text(''),
})
