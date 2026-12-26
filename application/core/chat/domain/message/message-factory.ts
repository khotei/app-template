import { Struct } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import type { Chat } from '#chat/domain/chat/chat.model'
import { AskedMessage, AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { CompletedRun, QueuedRun } from '#chat/domain/run/run.model'

/** What a user's message is made of: its text, and the generated fields of it and its Run. */
export interface UserMessageParts {
  readonly generated: {
    readonly message: Pick<UserMessage, 'createdAt' | 'id'>
    readonly run: Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt'>
  }
  readonly text: string
}

/** New messages by who says them, each with its Run. It checks nothing and stores nothing. */
export class MessageFactory {
  /** The id and time of a new message of either author, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(UserMessage)

  /** The user's message in their chat, with its queued Run. */
  static readonly createUserMessage = (
    chat: Pick<Chat, 'id' | 'userId'>,
    { generated, text }: UserMessageParts,
  ): AskedMessage => {
    const message = {
      ...generated.message,
      author: 'user',
      chatId: chat.id,
      text,
      userId: chat.userId,
    } as const
    return new AskedMessage({ ...message, run: RunFactory.createFirstRun(message, generated.run) })
  }

  /** The assistant's message `completed` names, said at `createdAt` in the chat of that Run. */
  static readonly createAssistantMessage = (
    completed: CompletedRun,
    { createdAt, text }: Pick<AssistantMessage, 'createdAt' | 'text'>,
  ): AssistantMessage =>
    new AssistantMessage({
      ...Struct.pick(completed, ['chatId', 'userId']),
      author: 'assistant',
      createdAt,
      id: completed.assistantMessageId,
      run: completed,
      text,
    })
}
