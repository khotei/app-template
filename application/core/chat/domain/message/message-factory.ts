import { Struct } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import type { Chat } from '#chat/domain/chat/chat.model'
import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { CompletedRun, QueuedRun, Run } from '#chat/domain/run/run.model'

/** What a user's message is made of: its text, and the generated fields of it and its Run. */
export interface UserMessageParts {
  readonly generated: {
    readonly message: Pick<UserMessage, 'createdAt' | 'id'>
    readonly run: Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt'>
  }
  readonly text: string
}

/**
 * Messages by who says them, each made from its Run or, asked, with the queued Run that answers
 * it. It checks nothing and stores nothing.
 */
export class MessageFactory {
  /** The id and time of a new message of either author, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(UserMessage)

  /**
   * The user's new message in `chat` with its queued Run, whatever Run the chat has: an ask of a
   * stored chat reaches it only through `MessageAdmission`.
   */
  static readonly buildAskedMessage = (
    chat: Pick<Chat, 'id' | 'userId'>,
    { generated, text }: UserMessageParts,
  ): UserMessage<QueuedRun> => {
    const { createdAt, id } = generated.message
    const queued = RunFactory.buildQueuedRun(
      { chatId: chat.id, id, userId: chat.userId },
      generated.run,
    )
    return MessageFactory.buildUserMessage(queued, { createdAt, text })
  }

  /** The user's message `run` answers, said at `createdAt` in that Run's chat, `run` its Run. */
  static readonly buildUserMessage = <R extends Run>(
    run: R,
    { createdAt, text }: Pick<UserMessage, 'createdAt' | 'text'>,
  ): UserMessage<R> =>
    new UserMessage({
      ...Struct.pick(run, ['chatId', 'userId']),
      author: 'user',
      createdAt,
      id: run.userMessageId,
      run,
      text,
    })

  /** The assistant's message `completed` names, said at `createdAt` in the chat of that Run. */
  static readonly buildAssistantMessage = (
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
