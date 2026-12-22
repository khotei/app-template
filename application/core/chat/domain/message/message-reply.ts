import { AssistantMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { RunUsage, StartedRun } from '#chat/domain/run/run.model'

/** The assistant's reply to a user's message. */
export class MessageReply {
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
