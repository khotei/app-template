import { Struct } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { CompletedRun, Run } from '#chat/domain/run/run.model'

/** New messages by who says them, each made from its Run. It checks nothing and stores nothing. */
export class MessageFactory {
  /** The id and time of a new message of either author, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(UserMessage)

  /** The user's message `run` answers, said at `createdAt` in that Run's chat, `run` its Run. */
  static readonly createUserMessage = <R extends Run>(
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
