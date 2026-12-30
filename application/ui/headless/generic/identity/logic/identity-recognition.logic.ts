import { Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

import { RecogniseIdentity } from '#headless/identity/commands/recognise-identity.command'

/** Whether the api knows the user: any call that needs one is made once it `Succeeded`. */
export const IdentityRecognitionState = UiSchema.TaggedEnum({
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
 * Has the api know the user as it starts, and holds what stands in its `succeeded` slot back until
 * then: the slot of each other state gives what shows meanwhile, and each interface adds the view.
 * Who draws it asks again by a new `key`, which starts it over.
 */
export const IdentityRecognitionLogic = Component.define({
  message: IdentityRecognitionMessage,
  model: Schema.Struct({ state: IdentityRecognitionState }),
  name: 'IdentityRecognition',
  restore: false,
  slots: ['apiFailed', 'cookieBlocked', 'loading', 'succeeded'],
}).logic({
  init: ($) => $.set({ state: IdentityRecognitionState.Loading() }).run(recogniseIdentity()),
  update: {
    FailedRecogniseIdentity: ($, { error }) =>
      $.set({ state: IdentityRecognitionState.Failed({ error }) }),
    SucceededRecogniseIdentity: ($) => $.set({ state: IdentityRecognitionState.Succeeded() }),
  },
})
