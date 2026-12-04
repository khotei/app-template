import { Context, Effect, Layer, Struct } from 'effect'

import {
  AskChatService,
  type AskChatWhere,
  type ChatBusyError,
  ChatInitialized,
  ChatInitializedQueue,
  type ChatNotFoundError,
  ChatService,
  ChatState,
  type Message,
} from '@app-template/application/chat'

/** Asks a user's chat and, for a new one, sends its initialization. */
export class AskChatUseCase extends Context.Service<
  AskChatUseCase,
  {
    /**
     * Asks the user's chat `where` names for a reply to `text`, then sends a new chat's
     * initialization; returns the message with its Run. Another user's chat is not found.
     */
    readonly ask: (
      where: AskChatWhere,
      text: string,
    ) => Effect.Effect<Message, ChatNotFoundError | ChatBusyError>
  }
>()('@app-template/application/use-cases/chat/AskChatUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatService
    const asks = yield* AskChatService
    const chatInitialized = yield* ChatInitializedQueue

    // Uninterruptible whole: a client's abort after the ask would leave a new chat with no event
    // that titles it.
    const ask = Effect.fn('AskChatUseCase.ask')(function* (where: AskChatWhere, text: string) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const message = yield* asks.ask(chat, text)
      if (!ChatState.isNew(chat)) return message

      const event = new ChatInitialized({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      // Its send logs a refusal, which settles nothing here: the ask goes on.
      yield* chatInitialized.send(event).pipe(Effect.ignore)
      return message
    }, Effect.uninterruptible)

    return { ask }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatService.layer, AskChatService.layer]),
  )
}
