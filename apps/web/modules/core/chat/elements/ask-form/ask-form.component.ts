import { Layer } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AskMessage, CreateChat } from '@app-template/ui/headless/chat'

import { AskFormLogic } from '#chat/elements/ask-form/ask-form.logic'
import {
  AskFormBox,
  AskFormKeyMessage,
  AskFormRoot,
  showAskNotice,
} from '#chat/elements/ask-form/ask-form.view'

/** The form alone. One with more in it is a component of its own over `AskFormLogic` and these parts. */
export const AskFormNoDeps = Html.component(AskFormLogic, { message: AskFormKeyMessage }).make({
  update: {
    FailedAsk: ($) => $.run(showAskNotice),
    RepeatedEnter: ($) => $.model,
  },
  view: (h, model) => AskFormRoot(h).children(AskFormBox(h, model, h.props)),
})

export const AskForm = Component.provide(
  AskFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
