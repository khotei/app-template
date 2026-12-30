import { Layer } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  AskFormLogic,
  AskFormMessage,
  AskMessage,
  CreateChat,
} from '@app-template/ui/headless/chat'

import { AskField, AskNotice, SendButton } from '#chat/elements/ask-form/ask-form.view'

/** Enter held down, which asked by its first press: one press asks once. */
const AskFormKeyMessage = UiSchema.TaggedEnum({ RepeatedEnter: {} })

/** The field a user asks in, with its Send, and what became of the last ask. */
export const AskFormNoDeps = Html.component(AskFormLogic, { message: AskFormKeyMessage }).make({
  update: { RepeatedEnter: ($) => $.model },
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
      .class('flex flex-col gap-2')
      .children(
        AskNotice(h, model),
        h.div
          .class(
            'flex items-end rounded-2xl border border-border bg-well p-1 -outline-offset-1 outline-accent has-[textarea:focus-visible]:outline-2',
          )
          .children(
            AskField(h, model, h.props).class('min-w-0 grow'),
            SendButton(h, model, h.props),
          ),
      ),
})

export const AskForm = Component.provide(
  AskFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
