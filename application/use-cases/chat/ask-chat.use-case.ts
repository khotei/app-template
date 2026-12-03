import { Effect, Struct } from 'effect'

import {
  AskChatService,
  type AskChatWhere,
  ChatInitialized,
  ChatInitializedQueue,
  ChatService,
  ChatState,
} from '@app-template/application/chat'

/**
 * Asks the user's chat `where` names for a reply to `text`, then sends a new chat's initialization;
 * returns the message with its Run. Another user's chat is not found.
 *
 * Uninterruptible whole: a client's abort after the ask would leave a new chat with no event that
 * titles it.
 */
export const askChat = Effect.fn('askChat')(function* (where: AskChatWhere, text: string) {
  const chats = yield* ChatService
  const asks = yield* AskChatService
  const chatInitialized = yield* ChatInitializedQueue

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
