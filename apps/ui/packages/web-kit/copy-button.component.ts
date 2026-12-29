import { Duration, Effect, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { Button, IconButton } from '#web-kit/button.view'
import { Icon } from '#web-kit/icon.view'

const outcomeWait = Duration.seconds(1.2)

const CopyOutcome = Schema.Literals(['none', 'copied', 'failed'])

const outcomeTexts = {
  copied: 'Copied',
  failed: 'Not copied',
  none: '',
} as const satisfies Record<typeof CopyOutcome.Type, string>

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

const CopyButtonLogic = Component.define({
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

const CopyBox = <M>(h: Html.H<M>) => h.div.class('flex items-center gap-2')

const OutcomeText = <M>(h: Html.H<M>, outcome: typeof CopyOutcome.Type) =>
  h.span
    .attr('role', 'status')
    .class('font-mono text-overline uppercase empty:absolute')
    .children(outcomeTexts[outcome])

/**
 * Copies `text`, and says for a moment whether it did, before the button, which so stays under the
 * pointer at the end of a row. `CopyIconButton` is the one for the start of a row.
 */
export const CopyButton = Html.component(CopyButtonLogic).make({
  view: (h, { outcome }) =>
    CopyBox(h).children(
      OutcomeText(h, outcome),
      Button(h, { onPress: CopyButtonMessage.ClickedCopy() }).children(
        Icon(h, 'copy'),
        h.props.label,
      ),
    ),
})

/** `CopyButton` as an icon alone, named by `label`, which says after itself whether it copied. */
export const CopyIconButton = Html.component(CopyButtonLogic).make({
  view: (h, { outcome }) =>
    CopyBox(h).children(
      IconButton(h, {
        icon: 'copy',
        label: h.props.label,
        onPress: CopyButtonMessage.ClickedCopy(),
      }),
      OutcomeText(h, outcome),
    ),
})
