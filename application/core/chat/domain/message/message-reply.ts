import type { AssistantMessage } from '#chat/domain/message/message.model'
import type { RunUsage, StartedRun } from '#chat/domain/run/run.model'

/** The assistant's reply to a user's message. */
export class MessageReply {
  /** The assistant's message `message`, its Run `started` completed by it at `usage`. */
  static readonly complete = (
    started: StartedRun,
    reply: { readonly message: Omit<AssistantMessage, 'run'>; readonly usage: RunUsage },
  ): AssistantMessage => {
    throw new Error('todo', { cause: [started, reply] })
  }
}
