import { Layer } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AskMessage, CreateChat } from '@app-template/ui/chat'

import {
  AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
} from '#chat/components/ask-form/ask-form.logic'
import { AskFormBox, AskFormRoot, showAskNotice } from '#chat/elements/ask-form/ask-form.view'

/** Enter held down, which asked by its first press: one press asks once. */
export const AskFormKeyMessage = UiSchema.TaggedEnum({ RepeatedEnter: {} })

/** The form alone. One with more in it is a component of its own over `AskFormLogic` and the form's elements. */
export const AskFormNoDeps = Html.component(AskFormLogic, { message: AskFormKeyMessage }).make({
  update: {
    FailedAsk: ($) => $.run(showAskNotice),
    RepeatedEnter: ($) => $.model,
  },
  view: (h) =>
    AskFormRoot(h, {
      onAsk: AskFormMessage.RequestedAsk(),
      onRepeat: AskFormKeyMessage.RepeatedEnter(),
    }).children(
      AskFormBox(h, {
        ...AskFormPolicy.buildShown(AskFormPolicy.getForm(h.reads.forms, h.props.chatId), h.props),
        onInput: (text) => AskFormMessage.UpdatedDraft({ text }),
      }),
    ),
})

export const AskForm = Component.provide(
  AskFormNoDeps,
  Layer.mergeAll(AskMessage.layer, CreateChat.layer),
  { server: false },
)
