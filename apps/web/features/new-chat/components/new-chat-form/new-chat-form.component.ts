import { Layer } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AskMessage, CreateChat } from '@app-template/ui/chat'

import {
  AskFormBox,
  AskFormKeyMessage,
  AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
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
  view: (h) => {
    const form = AskFormPolicy.getForm(h.reads.forms, h.props.chatId)

    return AskFormRoot(h, {
      onAsk: AskFormMessage.RequestedAsk(),
      onRepeat: AskFormKeyMessage.RepeatedEnter(),
    })
      .class('flex flex-col gap-4')
      .children(
        AskFormBox(h, {
          ...AskFormPolicy.buildShown(form, h.props),
          onInput: (text) => AskFormMessage.UpdatedDraft({ text }),
        }),
        Suggestions(h, {
          onPick: (text) => AskFormMessage.PickedSuggestion({ text }),
          shown: AskFormPolicy.isOpenToSuggestion(form),
        }),
      )
  },
})

export const NewChatForm = Component.provide(
  NewChatFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
