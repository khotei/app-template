import { Array as Arr, pipe } from 'effect'
import { Prompt } from 'effect/ai'

import type { MessagePrompt } from '#chat/domain/chat-llm/chat-message-prompt-builder'
import { ChatSystemPrompt } from '#chat/domain/chat-llm/chat-system-prompt'
import { MessageString } from '#chat/domain/message/message.util'

/** What the chat asks a language model for, each prompt whole: its instructions and its messages. */
export class ChatPromptBuilder {
  /** The next message of a chat, after `messages`, its context by `ChatMessagePromptBuilder`. */
  static readonly buildReplyPrompt = (messages: ReadonlyArray<MessagePrompt>): Prompt.Prompt =>
    pipe(
      messages,
      Arr.map(({ author, text }) => ({ content: text, role: author })),
      Prompt.make,
      Prompt.setSystem(ChatSystemPrompt.replyPrompt),
    )

  /**
   * A summary of `messages`, a context by the same builder: one user message, the conversation as a
   * transcript, apart from the request, so neither a folded user message nor the model reads the
   * request as the user's words.
   */
  static readonly buildSummaryPrompt = (messages: ReadonlyArray<MessagePrompt>): Prompt.Prompt =>
    pipe(
      [
        '<conversation>',
        ...Arr.map(
          messages,
          ({ author, text }) => `<message author="${author}">\n${text}\n</message>`,
        ),
        '</conversation>',
        '',
        'Summarise the conversation above.',
      ],
      Arr.join('\n'),
      Prompt.make,
      Prompt.setSystem(ChatSystemPrompt.summaryPrompt),
    )

  /** A title for a chat opened by `text`, which is never blank, from the text's opening alone. */
  static readonly buildTitlePrompt = (text: string): Prompt.Prompt =>
    pipe(
      MessageString.buildOpening(text),
      Prompt.make,
      Prompt.setSystem(ChatSystemPrompt.titlePrompt),
    )
}
