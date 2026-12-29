import { Option } from 'effect'
import type { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'

import {
  AskDelivery,
  type AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
  AskText,
} from '@app-template/ui-headless/chat/logic'
import { IconButton } from '@app-template/ui-packages/web-kit/button.view'
import { InlineAlert } from '@app-template/ui-packages/web-kit/card.view'
import { MessageLength } from '@app-template/ui/chat/domain'

type H = Html.H<typeof AskFormMessage.Type>
type Model = Component.Model<typeof AskFormLogic>
type Props = Component.Props<typeof AskFormLogic>

/** What became of the last ask, or what is wrong with the draft, in the form's one live region. */
export const AskNotice = (h: H, { delivery, draft }: Model) =>
  h.p
    .attrs({ id: h.id('notice'), role: 'status' })
    .class('px-5 text-label empty:absolute')
    .children(
      MessageLength.isOver(draft)
        ? AskText.tooLong
        : AskDelivery.match(delivery, {
            Asking: () => '',
            Idle: () => '',
            Invalid: () => AskText.notSent,
            Lost: () => AskText.lost,
            Refused: ({ error }) => AskText.buildRefusal(error),
            UserUnknown: () => AskText.notSent,
          }),
    )

/**
 * The field of the draft. A first question makes a chat whose page takes this one's place, so what
 * would be typed on meanwhile stays behind: the field only reads until then.
 */
export const AskField = (h: H, { delivery, draft }: Model, { chatId }: Props) =>
  h.textarea
    .attrs({
      'aria-describedby': h.id('notice'),
      'aria-label': 'Message',
      autofocus: '',
      placeholder: 'Ask anything',
      readonly: Option.isNone(chatId) && AskDelivery.is('Asking')(delivery) ? '' : undefined,
      rows: '1',
    })
    .class(
      'field-sizing-content max-h-60 resize-none bg-transparent outline-hidden px-4 py-2.5 text-lead placeholder:text-subtle-foreground',
    )
    .value(draft)
    .on('input', ({ value }) => AskFormMessage.UpdatedDraft({ text: value }))

/** Off while there is nothing to send; it keeps the focus, so whoever pressed it goes on from there. */
export const SendButton = (h: H, model: Model, props: Props) =>
  IconButton(h, {
    disabled: Option.isNone(AskFormPolicy.buildAsk(model, props)),
    focusableWhenDisabled: true,
    icon: 'arrowUp',
    label: 'Send',
    tone: 'primary',
    type: 'submit',
  })

/** What stands in the form's place once a bug broke it. */
export const AskFormBroken = <M>(h: Html.H<M>) =>
  InlineAlert(h, `${AskText.broken} Reload the page.`)
