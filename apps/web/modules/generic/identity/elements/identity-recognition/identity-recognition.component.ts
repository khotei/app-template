import { Match, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { RecogniseIdentity } from '@app-template/ui/identity'

/** Whether the api knows the user: any call that needs one is made once it `Succeeded`. */
const IdentityRecognitionState = UiSchema.TaggedEnum({
  Failed: { error: RecogniseIdentity.error },
  Loading: {},
  Succeeded: {},
})

const IdentityRecognitionMessage = UiSchema.TaggedEnum({
  FailedRecogniseIdentity: { error: RecogniseIdentity.error },
  SucceededRecogniseIdentity: {},
})

const recogniseIdentity = () =>
  RecogniseIdentity.make().pipe(
    Command.match({
      onFailure: (error) => IdentityRecognitionMessage.FailedRecogniseIdentity({ error }),
      onSuccess: () => IdentityRecognitionMessage.SucceededRecogniseIdentity(),
    }),
  )

/**
 * Has the api know the user as it starts, and draws the slot of the state it is in: the page in
 * `succeeded` once the api knows them. An api that knows no user right after it set the cookie means
 * a browser that keeps none, which the user alone can mend: that error has a slot apart from the
 * api's own. Who draws it asks again by a new `key`, which starts it over.
 */
export const IdentityRecognitionNoDeps = Html.component({
  message: IdentityRecognitionMessage,
  model: Schema.Struct({ state: IdentityRecognitionState }),
  name: 'IdentityRecognition',
  restore: false,
  slots: ['apiFailed', 'loading', 'succeeded', 'userUnknown'],
}).make({
  init: ($) => $.set({ state: IdentityRecognitionState.Loading() }).run(recogniseIdentity()),
  update: {
    FailedRecogniseIdentity: ($, { error }) =>
      $.set({ state: IdentityRecognitionState.Failed({ error }) }),
    SucceededRecogniseIdentity: ($) => $.set({ state: IdentityRecognitionState.Succeeded() }),
  },
  view: (h, { state }) =>
    IdentityRecognitionState.match(state, {
      Failed: ({ error }) =>
        Match.valueTags(error, {
          HttpClientError: () => h.slots.apiFailed,
          IdentityUnknownError: () => h.slots.userUnknown,
          RequestInvalidError: () => h.slots.apiFailed,
          SchemaError: () => h.slots.apiFailed,
        }),
      Loading: () => h.slots.loading,
      Succeeded: () => h.slots.succeeded,
    }),
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const IdentityRecognition = Component.provide(
  IdentityRecognitionNoDeps,
  RecogniseIdentity.layer,
  {
    server: false,
  },
)
