import { Effect, Struct, type Types } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { CompletedRun, Run } from '#chat/domain/run/run.model'

/** Messages by who says them, each made from its Run. It checks nothing and stores nothing. */
export class MessageFactory {
  /** The id and time of a new message of either author, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(UserMessage)

  /** The user's message `run` answers, said in that Run's chat now or at `createdAt`, `run` its Run. */
  static readonly buildUserMessage = <R extends Run>(
    run: R,
    fields: Types.Simplify<Partial<Pick<UserMessage, 'createdAt'>> & Pick<UserMessage, 'text'>>,
  ): Effect.Effect<UserMessage<R>> =>
    MessageFactory.generateFields.pipe(
      Effect.map(
        ({ createdAt }) =>
          new UserMessage({
            createdAt,
            ...fields,
            ...Struct.pick(run, ['chatId', 'userId']),
            author: 'user',
            id: run.userMessageId,
            run,
          }),
      ),
    )

  /** The assistant's message `completed` names, said in the chat of that Run now or at `createdAt`. */
  static readonly buildAssistantMessage = (
    completed: CompletedRun,
    fields: Types.Simplify<
      Partial<Pick<AssistantMessage, 'createdAt'>> & Pick<AssistantMessage, 'text'>
    >,
  ): Effect.Effect<AssistantMessage> =>
    MessageFactory.generateFields.pipe(
      Effect.map(
        ({ createdAt }) =>
          new AssistantMessage({
            createdAt,
            ...fields,
            ...Struct.pick(completed, ['chatId', 'userId']),
            author: 'assistant',
            id: completed.assistantMessageId,
            run: completed,
          }),
      ),
    )
}
