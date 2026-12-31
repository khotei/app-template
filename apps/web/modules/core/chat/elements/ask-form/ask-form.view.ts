import { Option } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'

import { MessageLength } from '@app-template/ui/chat'
import { FieldBox, FieldWell, Icon, IconButton, InlineAlert } from '@app-template/ui/web-kit'

import {
  AskDelivery,
  type AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
} from '#chat/elements/ask-form/ask-form.logic'
import { AskText } from '#chat/elements/ask-form/ask-text'

/** Those of the form's messages named `Tag`, which a piece of it sends. */
type Sent<Tag extends (typeof AskFormMessage.Type)['_tag']> = Extract<
  typeof AskFormMessage.Type,
  { readonly _tag: Tag }
>
type Model = Component.Model<typeof AskFormLogic>
type Props = Component.Props<typeof AskFormLogic>

/** Enter held down, which asked by its first press: one press asks once. */
export const AskFormKeyMessage = UiSchema.TaggedEnum({ RepeatedEnter: {} })

/** The field, for the Command that moves the focus to it. */
const askFieldRef = Html.ref('AskForm.field', 'textarea')

/** What the form says, for the Command that brings it into sight. */
export const askNoticeRef = Html.ref('AskForm.notice', 'div')

export const focusAskField = HtmlCommand.focus(askFieldRef, () => Component.noop)

/** At an ask that failed: the notice opens under the field, which in a low window is out of sight. */
export const showAskNotice = HtmlCommand.scrollIntoView(askNoticeRef, () => Component.noop, {
  behavior: 'instant',
  block: 'nearest',
})

/** The form itself, which Enter sends from its field, Shift and Enter breaking a line there. */
export const AskFormRoot = <M>(
  h: Html.H<M | Sent<'RequestedAsk'> | typeof AskFormKeyMessage.Type>,
) =>
  h.form.on('submit', AskFormMessage.RequestedAsk()).on(
    'keydown',
    ({ composing, editable, key, repeat, shift }) => {
      if (key !== 'Enter' || composing || (editable && shift)) return undefined

      // A message all the same: with none, the browser would break the line or press Send again.
      if (repeat) return AskFormKeyMessage.RepeatedEnter()

      return editable ? AskFormMessage.RequestedAsk() : undefined
    },
    { preventDefault: true },
  )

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

/** The field with its Send, and what the form says under it. */
export const AskFormBox = <M>(h: Html.H<M | Sent<'UpdatedDraft'>>, model: Model, props: Props) =>
  FieldBox(h)
    .class('gap-2')
    .children(
      FieldWell(h)
        .class('gap-3')
        .children(AskField(h, model, props).class('min-w-0 grow'), SendButton(h, model, props)),
      AskNotice(h, model),
    )

/** What stands in the form's place once a bug broke it. */
export const AskFormBroken = <M>(h: Html.H<M>) =>
  InlineAlert(h, `${AskText.broken} Reload the page.`)
