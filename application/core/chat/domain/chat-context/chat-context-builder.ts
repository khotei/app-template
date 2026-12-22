import { Array as Arr, Option } from 'effect'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { ContextMessage } from '#chat/domain/message/message.model'

/** How a chat's context, what its reply sends the model, is sent. */
export class ChatContextBuilder {
  // Fixed, as a context's opening is part of the prefix the provider caches.
  static readonly summaryLead =
    'Earlier messages of this conversation are not shown to you. A summary of them:'

  /**
   * `messages`, the chat's from where `context` starts, as they are sent: opened by a user's
   * message that holds the context's summary. The messages themselves while the chat holds no
   * context.
   */
  static readonly build = <M extends ContextMessage>(
    context: Option.Option<ChatContext>,
    messages: ReadonlyArray<M>,
  ): ReadonlyArray<ContextMessage | M> =>
    Option.match(context, {
      onNone: (): ReadonlyArray<ContextMessage | M> => messages,
      onSome: ({ compacted }) =>
        Arr.prepend(messages, {
          author: 'user',
          text: `${ChatContextBuilder.summaryLead}\n\n${compacted}`,
        }),
    })
}
