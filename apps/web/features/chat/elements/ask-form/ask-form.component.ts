import { Layer } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  AskFormLogic,
  AskFormMessage,
  AskMessage,
  CreateChat,
} from '@app-template/ui/headless/chat'

import { AskField, AskNotice, SendButton } from '#chat/elements/ask-form/ask-form.view'

/** The field a user asks in, with its Send, and what became of the last ask. */
export const AskFormNoDeps = Html.component(AskFormLogic).make({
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
