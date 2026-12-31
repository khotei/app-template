import { Array as Arr, Layer, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiSchema } from 'effect/ui'
import { TestHost } from 'effect/ui/testing'

import { chatId } from '@app-template/domain/chat/testing'

import type { scriptApi } from '#api-client/testing'
import { AskMessage } from '#chat/commands/ask-message.command'
import { CreateChat } from '#chat/commands/create-chat.command'
import { ChatReadPolicy } from '#chat/domain/chat/chat-read-policy'
import type { UiChat } from '#chat/domain/chat/chat.model'
import { ChatListPresentationPolicy } from '#chat/presentation/chat-list-presentation.logic'
import { ChatRowPresentationPolicy } from '#chat/presentation/chat-row-presentation.logic'
import { GetChat } from '#chat/queries/get-chat.query'
import { ListChats } from '#chat/queries/list-chats.query'
import { firstQuestion, secondQuestion } from '#testing/chat/chat.test-fixture'

/** A helper: the user's acts in `ChatsScreen`. */
export const ChatsScreenMessage = UiSchema.TaggedEnum({
  ClickedAsk: {},
  ClickedCreate: {},
})

const silent = { onFailure: () => Component.noop, onSuccess: () => Component.noop }

const getNewest = (
  chats: AsyncResult.AsyncResult<{ readonly items: ReadonlyArray<UiChat> }, unknown>,
): Option.Option<UiChat> => Option.flatMap(AsyncResult.value(chats), ({ items }) => Arr.head(items))

/**
 * A helper: a screen that watches the list of chats, asks in `chatId` or in a new chat, and says
 * what the row of the newest chat tells of its reply, read by itself while a change is awaited.
 */
export const ChatsScreen = Component.define({
  message: ChatsScreenMessage,
  model: Schema.Null,
  name: 'ChatsScreen',
  queries: {
    chats: { args: () => ({}), query: ListChats },
    own: {
      args: ({ queries }) =>
        Option.all({
          after: ChatListPresentationPolicy.findReadAt(queries.chats),
          chat: getNewest(queries.chats),
        }).pipe(
          Option.filter(({ after, chat }) => ChatReadPolicy.isChangeAwaited(chat, after)),
          Option.map(({ after, chat }) => ({ after, chatId: chat.id })),
          Option.getOrUndefined,
        ),
      dropPrevious: true,
      query: GetChat,
    },
  },
}).make({
  init: () => null,
  update: {
    ClickedAsk: ($) =>
      $.run(AskMessage.make({ chatId, text: secondQuestion }).pipe(Command.match(silent))),
    ClickedCreate: ($) =>
      $.run(CreateChat.make({ text: firstQuestion }).pipe(Command.match(silent))),
  },
  view: (h) =>
    h.el('p').children(
      Option.match(getNewest(h.queries.chats), {
        onNone: () => '',
        onSome: (chat) => ChatRowPresentationPolicy.build(chat, h.queries.own).reply,
      }),
    ),
})

/** A helper: what `ChatsScreen` asks and reads by, over the client `api`. */
export const layerChatsScreenTest = (api: ReturnType<typeof scriptApi>['layer']) =>
  Layer.mergeAll(AskMessage.layer, CreateChat.layer, GetChat.layer, ListChats.layer).pipe(
    Layer.provide(api),
    Layer.provideMerge(TestHost.layer()),
  )
