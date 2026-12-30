import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { RunStatus } from '#chat/domain/run/run.model'

/** Messages by who says them. It checks nothing and reads nothing. */
export class MessageFactory {
  /** The user's message `run` answers, its newest Run. */
  static readonly buildUserMessage = (
    run: { readonly status: RunStatus },
    fields: Pick<UserMessage, 'id' | 'text'>,
  ): UserMessage => new UserMessage({ ...fields, author: 'user', runStatus: run.status })

  static readonly buildAssistantMessage = (
    fields: Pick<AssistantMessage, 'id' | 'text'>,
  ): AssistantMessage => new AssistantMessage({ ...fields, author: 'assistant' })
}
