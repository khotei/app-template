import { Array as Arr, Option } from 'effect'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { type ContextMessage, Message } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'

const buildLabel = (text: string): ContextMessage => ({ author: 'user', text })

/**
 * `message` as it is sent: a question that ended with no reply is followed by a label of how it
 * ended, as the model would else see two questions in a row and not why. The label is a message of
 * its own, so the question stays as it was sent before and the provider's cached prefix holds.
 */
const buildWithLabel = (message: Message): ReadonlyArray<ContextMessage> =>
  Message.match(message, {
    assistant: (reply) => [reply],
    user: (question) =>
      Run.match(question.run, {
        cancelled: () => [
          question,
          buildLabel('[The user stopped this request before it was answered]'),
        ],
        completed: () => [question],
        failed: () => [
          question,
          buildLabel('[This request failed with an error and was not answered]'),
        ],
        queued: () => [question],
        started: () => [question],
      }),
  })

/** How a chat's context, what its reply sends the model, is sent. */
export class ChatContextBuilder {
  // Fixed, as a context's opening is part of the prefix the provider caches.
  static readonly summaryLead =
    'Earlier messages of this conversation are not shown to you. A summary of them:'

  /**
   * `messages`, the chat's from where `context` starts, as they are sent, each question left
   * unanswered with its label: opened by a user's message that holds the context's summary, once
   * the chat holds a context.
   */
  static readonly build = (
    context: Option.Option<ChatContext>,
    messages: ReadonlyArray<Message>,
  ): ReadonlyArray<ContextMessage> => {
    const labelled = Arr.flatMap(messages, (message) => buildWithLabel(message))

    return Option.match(context, {
      onNone: () => labelled,
      onSome: ({ compacted }) =>
        Arr.prepend(labelled, {
          author: 'user',
          text: `${ChatContextBuilder.summaryLead}\n\n${compacted}`,
        }),
    })
  }
}
