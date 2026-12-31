import { Layer } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AskMessage, CreateChat } from '@app-template/ui/headless/chat'

import {
  AskFormBox,
  AskFormKeyMessage,
  AskFormLogic,
  AskFormRoot,
  focusAskField,
  showAskNotice,
} from '#chat'
import { Suggestions } from '#features/new-chat/elements/suggestions/suggestions.view'

/** The form a first question makes its chat by, and under it what may be asked first. */
export const NewChatFormNoDeps = Html.component(AskFormLogic, { message: AskFormKeyMessage }).make({
  update: {
    FailedAsk: ($) => $.run(showAskNotice),
    PickedSuggestion: ($) => $.run(focusAskField),
    RepeatedEnter: ($) => $.model,
  },
  view: (h, model) =>
    AskFormRoot(h)
      .class('flex flex-col gap-4')
      .children(AskFormBox(h, model, h.props), Suggestions(h, model)),
})

export const NewChatForm = Component.provide(
  NewChatFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
