import { Context, Effect, Layer, Struct } from 'effect'

import {
  AskChatService,
  type AskChatWhere,
  type ChatNotFoundError,
  ChatService,
  ChatState,
  type Message,
  type RunActiveError,
} from '@app-template/application/chat'
import { ChatInitialized, ChatInitializedQueue } from '@app-template/application/chat/queues'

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
    ) => Effect.Effect<Message, ChatNotFoundError | RunActiveError>
  }
>()('@app-template/application/use-cases/chat/AskChatUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatService
    const asks = yield* AskChatService
    const initializations = yield* ChatInitializedQueue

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
      yield* initializations.send(event).pipe(Effect.catchTag('QueueError', () => Effect.void))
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
