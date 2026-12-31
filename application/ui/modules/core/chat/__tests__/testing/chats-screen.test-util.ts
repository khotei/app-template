import { Layer, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'
import { TestHost } from 'effect/ui/testing'

import { AskMessage } from '#chat/commands/ask-message.command'
import { CreateChat } from '#chat/commands/create-chat.command'
import { ChatRepository } from '#chat/infra/chat.repository'
import { GetChat } from '#chat/queries/get-chat.query'
import { ListChats } from '#chat/queries/list-chats.query'
import { chatId, firstQuestion, olderChat, secondQuestion } from '#testing/chat/chat.test-fixture'

export const ChatsScreenMessage = UiSchema.TaggedEnum({
  ClickedAsk: {},
  ClickedCreate: {},
})

const silent = { onFailure: () => Component.noop, onSuccess: () => Component.noop }

/** A helper: a screen that watches the list of chats and `olderChat`, and asks in `chatId` or in a new chat. */
export const ChatsScreen = Component.define({
  message: ChatsScreenMessage,
  model: Schema.Null,
  name: 'ChatsScreen',
  queries: {
    chat: { args: () => ({ chatId: olderChat.id }), query: GetChat },
    chats: { args: () => ({}), query: ListChats },
  },
}).make({
  init: () => null,
  update: {
    ClickedAsk: ($) =>
      $.run(AskMessage.make({ chatId, text: secondQuestion }).pipe(Command.match(silent))),
    ClickedCreate: ($) =>
      $.run(CreateChat.make({ text: firstQuestion }).pipe(Command.match(silent))),
  },
  view: (h) => h.el('p'),
})

/** A helper: what `ChatsScreen` asks and reads by, over an api that is `chats`. */
export const layerChatsScreenTest = (chats: Partial<ChatRepository['Service']>) =>
  Layer.mergeAll(
    AskMessage.layerNoDeps,
    CreateChat.layerNoDeps,
    GetChat.layerNoDeps,
    ListChats.layerNoDeps,
  ).pipe(Layer.provide(Layer.mock(ChatRepository, chats)), Layer.provideMerge(TestHost.layer()))
