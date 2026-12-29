import { Layer, Option } from 'effect'
import { Component } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'

import {
  AskFormLogic,
  AskFormMessage,
  AskMessage,
  CreateChat,
} from '@app-template/ui-headless/chat/logic'
import { FieldBox } from '@app-template/ui-packages/web-kit/field-box.view'

import {
  AskField,
  askFieldRef,
  AskNotice,
  askNoticeRef,
  SendButton,
  Suggestions,
} from '#chat/ask-form.view'

/** The field a user asks in, with its Send, and, where no chat is open, what may be asked first. */
export const AskFormNoDeps = Html.component(AskFormLogic).make({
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
  },
  view: (h, model) =>
    h.form
      .on('submit', AskFormMessage.RequestedAsk())
      .on(
        'keydown',
        ({ composing, editable, key, repeat, shift }) => {
          if (key !== 'Enter' || composing || (editable && shift)) return undefined

          // A message all the same: with none, the browser would break the line or press Send again.
          if (repeat) return AskFormMessage.RepeatedAsk()

          return editable ? AskFormMessage.RequestedAsk() : undefined
        },
        { preventDefault: true },
      )
      .class('flex flex-col gap-4')
      .children(
        FieldBox(h, {
          note: [AskNotice(h, model)],
          well: [AskField(h, model, h.props).class('min-w-0 grow'), SendButton(h, model, h.props)],
        }),
        Option.isNone(h.props.chatId) && Suggestions(h, model),
      ),
})

export const AskForm = Component.provide(
  AskFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
