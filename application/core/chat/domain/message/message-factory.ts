import { Struct } from 'effect'

import type { Minted } from '@app-template/packages/schema'

import type { Chat } from '#chat/domain/chat/chat.model'
import {
  AskedMessage,
  AssistantMessage,
  type UserMessage,
} from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { CompletedRun, QueuedRun } from '#chat/domain/run/run.model'

/** What a user's message is made of: its text, and the ids and times of it and its Run. */
export interface UserMessageParts {
  readonly minted: {
    readonly message: Minted<typeof UserMessage>
    readonly run: Minted<typeof QueuedRun>
  }
  readonly text: string
}

/** New messages by who says them, each with its Run. It checks nothing and stores nothing. */
export class MessageFactory {
  /** The user's message in their chat, with its queued Run. */
  static readonly createUserMessage = (
    chat: Pick<Chat, 'id' | 'userId'>,
    { minted, text }: UserMessageParts,
  ): AskedMessage => {
    const message = {
      ...minted.message,
      author: 'user',
      chatId: chat.id,
      text,
      userId: chat.userId,
    } as const
    return new AskedMessage({ ...message, run: RunFactory.createFirstRun(message, minted.run) })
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
