import { Array as Arr, Option, type Types } from 'effect'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { Message } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'

/** A message as a language model is sent it: who wrote it and its text. */
export type ContextMessage = Types.Simplify<Pick<Message, 'author' | 'text'>>

/** The messages of a chat's context, as a language model is sent them. */
export class ChatMessagePromptBuilder {
  // Fixed, as a context's opening is part of the prefix the provider caches.
  static readonly summaryLead =
    'Earlier messages of this conversation are not shown to you. A summary of them:'

  static readonly cancelledLabel: ContextMessage = {
    author: 'user',
    text: '[The user stopped this request before it was answered]',
  }

  static readonly failedLabel: ContextMessage = {
    author: 'user',
    text: '[This request failed with an error and was not answered]',
  }

  /**
   * `message` as it is sent: a question that ended with no reply is followed by a label of how it
   * ended, as the model would else see two questions in a row and not why. The label is a message
   * of its own, so the question stays as it was sent before and the provider's cached prefix holds.
   */
  static readonly buildContextMessages = (message: Message): ReadonlyArray<ContextMessage> =>
    Message.match(message, {
      assistant: (reply) => [reply],
      user: (question) =>
        Run.match(question.run, {
          cancelled: () => [question, ChatMessagePromptBuilder.cancelledLabel],
          completed: () => [question],
          failed: () => [question, ChatMessagePromptBuilder.failedLabel],
          queued: () => [question],
          started: () => [question],
        }),
    })

  /**
   * The messages of a prompt over the chat's context: `messages`, the chat's from where
   * `compacted` starts, each as it is sent, opened by a user's message that holds its summary, once
   * the chat holds one.
   */
  static readonly buildPrompt = (
    compacted: Option.Option<ChatContext>,
    messages: ReadonlyArray<Message>,
  ): ReadonlyArray<ContextMessage> => {
    const sent = Arr.flatMap(messages, (message) =>
      ChatMessagePromptBuilder.buildContextMessages(message),
    )

    return Option.match(compacted, {
      onNone: () => sent,
      onSome: (context) =>
        Arr.prepend(sent, {
          author: 'user',
          text: `${ChatMessagePromptBuilder.summaryLead}\n\n${context.compacted}`,
        }),
    })
  }
}
