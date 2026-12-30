import type { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { Button, IconButton } from '#web-kit/elements/button/button.view'
import { CopyButtonLogic, CopyButtonMessage } from '#web-kit/elements/copy-button/copy-button.logic'
import { Icon } from '#web-kit/elements/icon/icon.view'
import { Overline } from '#web-kit/elements/overline/overline.view'

type CopyOutcome = Component.Model<typeof CopyButtonLogic>['outcome']

const outcomeTexts = {
  copied: 'Copied',
  failed: 'Not copied',
  none: '',
} as const satisfies Record<CopyOutcome, string>

const CopyBox = <M>(h: Html.H<M>) => h.div.class('flex items-center gap-2')

const OutcomeText = <M>(h: Html.H<M>, outcome: CopyOutcome) =>
  Overline(h).attr('role', 'status').class('empty:absolute').children(outcomeTexts[outcome])

/**
 * Copies `text`, and says for a moment whether it did, before the button, which so stays under the
 * pointer at the end of a row. `CopyIconButton` is the one for the start of a row.
 */
export const CopyButton = Html.component(CopyButtonLogic).make({
  view: (h, { outcome }) =>
    CopyBox(h).children(
      OutcomeText(h, outcome),
      Button(h, {
        onPress: CopyButtonMessage.ClickedCopy(),
        size: 'sm',
        tone: 'solid',
      }).children(Icon(h, 'copy', { stroke: 'thin' }), h.props.label),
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
        tone: 'solid',
      }),
      OutcomeText(h, outcome),
    ),
})
