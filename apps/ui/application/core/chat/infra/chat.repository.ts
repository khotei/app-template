import { Context, Effect, Layer } from 'effect'

import type { ApiError } from '@app-template/ui-kernel/api-client'
import type { IdentityUnknownError } from '@app-template/ui/identity/domain'

import type { AskLimitError, AskRefusedError } from '#chat/domain/ask/ask.model'
import type { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { ChatId } from '#chat/domain/chat/chat.util'
import type { Message, UserMessage } from '#chat/domain/message/message.model'
import type { MessageText } from '#chat/domain/message/message.util'

/** What the api keeps of the user's chats. */
export class ChatRepository extends Context.Service<
  ChatRepository,
  {
    /** Makes a chat of its first question and answers the chat's id. */
    readonly create: (ask: {
      readonly text: MessageText
    }) => Effect.Effect<ChatId, ApiError | AskLimitError | IdentityUnknownError>
    /** Asks in a chat and answers the question as the api took it, its Run queued. */
    readonly askMessage: (ask: {
      readonly chatId: ChatId
      readonly text: MessageText
    }) => Effect.Effect<UserMessage, ApiError | AskRefusedError | IdentityUnknownError>
    /** The chat's messages, oldest first. */
    readonly listMessages: (where: {
      readonly chatId: ChatId
    }) => Effect.Effect<ReadonlyArray<Message>, ApiError | ChatNotFoundError | IdentityUnknownError>
  }
>()('@app-template/apps/ui/application/core/chat/infra/ChatRepository', {
  make: Effect.succeed({
    askMessage: Effect.fn('ChatRepository.askMessage')((ask) => Effect.die(['todo', ask])),
    create: Effect.fn('ChatRepository.create')((ask) => Effect.die(['todo', ask])),
    listMessages: Effect.fn('ChatRepository.listMessages')((where) => Effect.die(['todo', where])),
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
