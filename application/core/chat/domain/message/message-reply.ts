import { Struct } from 'effect'

import { AssistantMessage, type MessageFields } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { RunUsage, StartedRun } from '#chat/domain/run/run.model'

/** The assistant's reply to a user's message. */
export class MessageReply {
  /** The fields of the assistant's message a started Run stores. */
  static readonly buildMessageFields = (
    started: Pick<StartedRun, 'chatId' | 'userId'>,
    text: string,
  ): MessageFields<'assistant'> => ({
    ...Struct.pick(started, ['chatId', 'userId']),
    author: 'assistant',
    text,
  })

  /** The assistant's message `message`, its Run `started` completed by it at `usage`. */
  static readonly complete = (
    started: StartedRun,
    reply: { readonly message: Omit<AssistantMessage, 'run'>; readonly usage: RunUsage },
  ): AssistantMessage =>
    new AssistantMessage({
      ...reply.message,
      run: RunFactory.complete(started, {
        assistantMessageId: reply.message.id,
        usage: reply.usage,
      }),
    })
}
