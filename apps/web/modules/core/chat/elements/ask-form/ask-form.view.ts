import { Component } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'

import { AskText } from '@app-template/ui/chat'
import { FieldBox, FieldWell, Icon, IconButton, InlineAlert } from '@app-template/ui/web-kit'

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
  h: Html.H<M>,
  {
    onAsk,
    onRepeat,
  }: {
    readonly onAsk: NoInfer<M>
    /** Enter held down, which asked by its first press: with no message the browser breaks the line. */
    readonly onRepeat: NoInfer<M>
  },
) =>
  h.form.on('submit', onAsk).on(
    'keydown',
    ({ composing, editable, key, repeat, shift }) => {
      if (key !== 'Enter' || composing || (editable && shift)) return undefined

      if (repeat) return onRepeat

      return editable ? onAsk : undefined
    },
    { preventDefault: true },
  )

/**
 * What the form says, in its one live region. The `length` of a draft that is over stands beside
 * that region: inside, a screen reader would say it at each letter typed.
 */
export const AskNotice = <M>(
  h: Html.H<M>,
  { length, text }: { readonly length?: string | undefined; readonly text: string },
) =>
  h.div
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
          length !== undefined && Icon(h, 'circleAlert', { size: 'sm', stroke: 'thin' }),
          text,
        ),
      length !== undefined && h.p.class('shrink-0 font-mono tabular-nums').children(length),
    )

/** The field of the draft. */
export const AskField = <M>(
  h: Html.H<M>,
  {
    draft,
    invalid = false,
    onInput,
    readOnly = false,
  }: {
    readonly draft: string
    readonly invalid?: boolean
    readonly onInput: (draft: string) => NoInfer<M>
    readonly readOnly?: boolean
  },
) =>
  h.textarea
    .ref(askFieldRef)
    .attrs({
      'aria-describedby': h.id('notice'),
      'aria-invalid': invalid ? 'true' : undefined,
      'aria-label': 'Message',
      autofocus: '',
      placeholder: 'Ask anything',
      readonly: readOnly ? '' : undefined,
      rows: '1',
    })
    .class(
      'field-sizing-content box-content max-h-52 resize-none bg-transparent py-2.25 pl-4 text-lead sm:pl-5 outline-hidden placeholder:text-subtle-foreground',
    )
    .value(draft)
    .on('input', ({ value }) => onInput(value))

/** Off while there is nothing to send; it keeps the focus, so whoever pressed it goes on from there. */
export const SendButton = <M>(h: Html.H<M>, { disabled }: { readonly disabled: boolean }) =>
  IconButton(h, {
    disabled,
    focusableWhenDisabled: true,
    icon: 'arrowUp',
    label: 'Send',
    tone: 'primary',
    type: 'submit',
  })

/** The field with its Send, and what the form says under it. */
export const AskFormBox = <M>(
  h: Html.H<M>,
  {
    canSend,
    draft,
    length,
    notice,
    onInput,
    readOnly,
  }: {
    readonly canSend: boolean
    readonly draft: string
    /** Of a draft that is over what a message may be. */
    readonly length: string | undefined
    readonly notice: string
    readonly onInput: (draft: string) => NoInfer<M>
    readonly readOnly: boolean
  },
) =>
  FieldBox(h)
    .class('gap-2')
    .children(
      FieldWell(h)
        .class('gap-3')
        .children(
          AskField(h, { draft, invalid: length !== undefined, onInput, readOnly }).class(
            'min-w-0 grow',
          ),
          SendButton(h, { disabled: !canSend }),
        ),
      AskNotice(h, { length, text: notice }),
    )

/** What stands in the form's place once a bug broke it. */
export const AskFormBroken = <M>(h: Html.H<M>) =>
  InlineAlert(h, `${AskText.broken} Reload the page.`)
