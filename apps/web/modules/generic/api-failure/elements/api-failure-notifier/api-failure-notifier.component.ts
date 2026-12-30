import { Schema } from 'effect'
import { UiSchema, View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiFailure, ApiFailureEvent } from '@app-template/ui/headless/api-failure'
import { IdentityText } from '@app-template/ui/headless/identity'

const ApiFailureNotifierMessage = UiSchema.TaggedEnum({ FailedRequest: { event: ApiFailureEvent } })

const apiFailures = ApiFailure.on((event) => ApiFailureNotifierMessage.FailedRequest({ event }))

/** The notice of each kind of failure: its `id` keeps it one, however many requests fail so. */
const toToast = ApiFailureEvent.match({
  LostApi: () => ({ id: 'api-lost', timeout: 5000, title: 'The server is not answering' }),
  LostIdentity: () => ({
    id: 'user-unknown',
    timeout: 0,
    title: `${IdentityText.unknown} Reload the page.`,
  }),
})

/**
 * Says in a notice that a request failed, and draws nothing itself: a lost api in one that goes by
 * itself and is back at the next loss, a user the api knows no more in one that stays until it is
 * closed. It stands beside a page of a user the api knew: a failure before that is the
 * recognition's to say.
 */
export const ApiFailureNotifier = Html.component({
  message: ApiFailureNotifierMessage,
  model: Schema.Struct({}),
  name: 'ApiFailureNotifier',
}).make({
  init: () => ({}),
  subscriptions: () => [apiFailures],
  update: {
    FailedRequest: ($, { event }) =>
      $.send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: { ...toToast(event), priority: 'high' },
      }),
  },
  view: () => View.text(''),
})
