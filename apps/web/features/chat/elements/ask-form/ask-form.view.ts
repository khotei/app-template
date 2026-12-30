import { Array as Arr, Option } from 'effect'
import type { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { MessageLength } from '@app-template/ui/chat'
import {
  AskDelivery,
  type AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
  AskText,
} from '@app-template/ui/headless/chat'
import { Button, Icon, IconButton, InlineAlert } from '@app-template/ui/web-kit'

/** Those of the form's messages named `Tag`, which a piece of it sends. */
type Sent<Tag extends (typeof AskFormMessage.Type)['_tag']> = Extract<
  typeof AskFormMessage.Type,
  { readonly _tag: Tag }
>
type Model = Component.Model<typeof AskFormLogic>
type Props = Component.Props<typeof AskFormLogic>

/** The field, for the Command that moves the focus to it. */
export const askFieldRef = Html.ref('AskForm.field', 'textarea')

/** What the form says, for the Command that brings it into sight. */
export const askNoticeRef = Html.ref('AskForm.notice', 'div')

/**
 * What became of the last ask, or what is wrong with the draft, in the form's one live region. The
 * length stands beside that region: inside, a screen reader would say it at each letter typed.
 */
export const AskNotice = <M>(h: Html.H<M>, { delivery, draft }: Model) => {
  const isOver = MessageLength.isOver(draft)

  return h.div
    .ref(askNoticeRef)
    .attr('id', h.id('notice'))
    .class(
      'flex justify-between gap-3 px-3.5 pb-1.5 text-caption text-danger has-[>:only-child:empty]:absolute',
    )
    .children(
      h.p
        .attr('role', 'status')
        .class('flex items-center gap-2')
        .children(
          isOver && Icon(h, 'circleAlert', { size: 'sm', stroke: 'thin' }),
          isOver
            ? 'Shorten the message to send it.'
            : AskDelivery.match(delivery, {
                Asking: () => '',
                Idle: () => '',
                Invalid: () => AskText.notSent,
                Lost: () => AskText.lost,
                Refused: ({ error }) => AskText.buildRefusal(error),
                UserUnknown: () => AskText.notSent,
              }),
        ),
      isOver && h.p.class('shrink-0 font-mono tabular-nums').children(AskText.buildLength(draft)),
    )
}

/**
 * The field of the draft. A first question makes a chat whose page takes this one's place, so what
 * would be typed on meanwhile stays behind: the field only reads until then.
 */
export const AskField = <M>(
  h: Html.H<M | Sent<'UpdatedDraft'>>,
  { delivery, draft }: Model,
  { chatId }: Props,
) =>
  h.textarea
    .ref(askFieldRef)
    .attrs({
      'aria-describedby': h.id('notice'),
      'aria-invalid': MessageLength.isOver(draft) ? 'true' : undefined,
      'aria-label': 'Message',
      autofocus: '',
      placeholder: 'Ask anything',
      readonly: Option.isNone(chatId) && AskDelivery.is('Asking')(delivery) ? '' : undefined,
      rows: '1',
    })
    .class(
      'field-sizing-content box-content max-h-52 resize-none bg-transparent py-2.25 pl-4 text-lead sm:pl-5 outline-hidden placeholder:text-subtle-foreground',
    )
    .value(draft)
    .on('input', ({ value }) => AskFormMessage.UpdatedDraft({ text: value }))

/** Off while there is nothing to send; it keeps the focus, so whoever pressed it goes on from there. */
export const SendButton = <M>(h: Html.H<M>, model: Model, props: Props) =>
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

/**
 * What may be asked first; under a draft they keep their place unseen, so that hiding them moves
 * nothing. The second press of a double click then lands on the box around them, which leaves the
 * focus in the field.
 */
export const Suggestions = <M>(h: Html.H<M | Sent<'PickedSuggestion'>>, model: Model) =>
  h.div
    .on('mousedown', () => undefined, { preventDefault: 'always' })
    .children(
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
        ),
    )

/** What stands in the form's place once a bug broke it. */
export const AskFormBroken = <M>(h: Html.H<M>) =>
  InlineAlert(h, `${AskText.broken} Reload the page.`)
