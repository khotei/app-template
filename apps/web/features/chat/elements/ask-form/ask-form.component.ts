import { Layer, Option } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'

import {
  AskFormLogic,
  AskFormMessage,
  AskMessage,
  CreateChat,
} from '@app-template/ui/headless/chat'
import { FieldBox, FieldWell } from '@app-template/ui/web-kit'

import {
  AskField,
  askFieldRef,
  AskNotice,
  askNoticeRef,
  SendButton,
  Suggestions,
} from '#chat/elements/ask-form/ask-form.view'

/** Enter held down, which asked by its first press: one press asks once. */
const AskFormKeyMessage = UiSchema.TaggedEnum({ RepeatedEnter: {} })

/** The field a user asks in, with its Send, and, where no chat is open, what may be asked first. */
export const AskFormNoDeps = Html.component(AskFormLogic, { message: AskFormKeyMessage }).make({
  update: {
    // The notice opens under the field, which in a low window is out of sight.
    FailedAsk: ($) =>
      $.run(
        HtmlCommand.scrollIntoView(askNoticeRef, () => Component.noop, {
          behavior: 'instant',
          block: 'nearest',
        }),
      ),
    PickedSuggestion: ($) => $.run(HtmlCommand.focus(askFieldRef, () => Component.noop)),
    RepeatedEnter: ($) => $.model,
  },
  view: (h, model) =>
    h.form
      .on('submit', AskFormMessage.RequestedAsk())
      .on(
        'keydown',
        ({ composing, editable, key, repeat, shift }) => {
          if (key !== 'Enter' || composing || (editable && shift)) return undefined

          // A message all the same: with none, the browser would break the line or press Send again.
          if (repeat) return AskFormKeyMessage.RepeatedEnter()

          return editable ? AskFormMessage.RequestedAsk() : undefined
        },
        { preventDefault: true },
      )
      .class('flex flex-col gap-4')
      .children(
        FieldBox(h)
          .class('gap-2')
          .children(
            FieldWell(h)
              .class('gap-3')
              .children(
                AskField(h, model, h.props).class('min-w-0 grow'),
                SendButton(h, model, h.props),
              ),
            AskNotice(h, model),
          ),
        Option.isNone(h.props.chatId) && Suggestions(h, model),
      ),
})

export const AskForm = Component.provide(
  AskFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
