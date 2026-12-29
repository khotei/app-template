import { Array as Arr, Option } from 'effect'
import type { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { Button, IconButton } from '@app-template/ui-packages/web-kit/button.view'
import { InlineAlert } from '@app-template/ui-packages/web-kit/card.view'
import { Icon } from '@app-template/ui-packages/web-kit/icon.view'
import { AskText, MessageLength } from '@app-template/ui/chat/domain'
import {
  AskDelivery,
  type AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
} from '@app-template/ui/chat/logic'

type H = Html.H<typeof AskFormMessage.Type>
type Model = Component.Model<typeof AskFormLogic>
type Props = Component.Props<typeof AskFormLogic>

/** The field, for the Command that moves the focus to it. */
export const askFieldRef = Html.ref('AskForm.field', 'textarea')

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
    .ref(askFieldRef)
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

const suggestions = [
  { icon: 'lightbulb', label: 'Explain a concept', text: 'Explain what a Layer is in Effect' },
  {
    icon: 'mail',
    label: 'Draft an email',
    text: 'Draft an email that moves a meeting to next week',
  },
  { icon: 'code', label: 'Review my code', text: 'Review this function for edge cases' },
] as const

/** What may be asked first; under a draft they keep their place unseen, so nothing on the page moves. */
export const Suggestions = (h: H, model: Model) =>
  h.div
    .attr('inert', AskFormPolicy.isOpenToSuggestion(model) ? undefined : '')
    .class('flex flex-wrap justify-center gap-2 inert:invisible')
    .children(
      ...Arr.map(suggestions, ({ icon, label, text }) =>
        Button(h, {
          onPress: AskFormMessage.PickedSuggestion({ text }),
          tone: 'outlined',
        }).children(Icon(h, icon, { stroke: 'thin' }), label),
      ),
    )

/** What stands in the form's place once a bug broke it. */
export const AskFormBroken = <M>(h: Html.H<M>) =>
  InlineAlert(h, `${AskText.broken} Reload the page.`)
