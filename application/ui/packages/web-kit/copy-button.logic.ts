import { Duration, Effect, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

const outcomeWait = Duration.seconds(1.2)

const CopyOutcome = Schema.Literals(['none', 'copied', 'failed'])

export const CopyButtonMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CompletedClearOutcome: {},
  FailedCopyText: {},
  SucceededCopyText: {},
})

/** Its first step is the write: a browser takes one only inside the click that asked for it. */
export const CopyText = Command.make('CopyText', { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise({
    catch: () => CopyButtonMessage.FailedCopyText(),
    try: () => navigator.clipboard.writeText(text),
  }).pipe(
    Effect.match({
      onFailure: (failed) => failed,
      onSuccess: () => CopyButtonMessage.SucceededCopyText(),
    }),
  ),
)

/** Once the outcome was read; a further press starts the wait again. */
export const ClearOutcome = Command.make('ClearOutcome', { mode: 'switch' }, () =>
  Effect.sleep(outcomeWait).pipe(Effect.as(CopyButtonMessage.CompletedClearOutcome())),
)

/** The copy of `text` and what became of it, without a view. */
export const CopyButtonLogic = Component.define({
  message: CopyButtonMessage,
  model: Schema.Struct({ outcome: CopyOutcome }),
  name: 'CopyButton',
  props: Schema.Struct({ label: Schema.String, text: Schema.String }),
  restore: false,
}).logic({
  init: () => ({ outcome: 'none' }),
  update: {
    ClickedCopy: ($) => $.run(CopyText.make({ text: $.props.text })),
    CompletedClearOutcome: ($) => $.set({ outcome: 'none' }),
    FailedCopyText: ($) => $.set({ outcome: 'failed' }).run(ClearOutcome.make()),
    SucceededCopyText: ($) => $.set({ outcome: 'copied' }).run(ClearOutcome.make()),
  },
})
