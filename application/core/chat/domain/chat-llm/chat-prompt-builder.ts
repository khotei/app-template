import { Array as Arr, type Option, pipe } from 'effect'
import { Prompt } from 'effect/ai'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { ChatMessagePromptBuilder } from '#chat/domain/chat-llm/chat-message-prompt-builder'
import { ChatSystemPrompt } from '#chat/domain/chat-llm/chat-system-prompt'
import type { Message } from '#chat/domain/message/message.model'
import { MessageText } from '#chat/domain/message/message.util'

/** What the chat asks a language model for, each prompt whole: its instructions and its messages. */
export class ChatPromptBuilder {
  /** The next message of a chat, after `messages`, the chat's from where `compacted` starts. */
  static readonly buildReplyPrompt = (
    compacted: Option.Option<ChatContext>,
    messages: ReadonlyArray<Message>,
  ): Prompt.Prompt =>
    pipe(
      ChatMessagePromptBuilder.buildPrompt(compacted, messages),
      Arr.map(({ author, text }) => ({ content: text, role: author })),
      Prompt.make,
      Prompt.setSystem(ChatSystemPrompt.replyPrompt),
    )

  /**
   * A summary of the same context, `messages` after the summary `compacted` holds: one user message,
   * the conversation as a transcript, apart from the request, so neither a folded user message nor
   * the model reads the request as the user's words.
   */
  static readonly buildSummaryPrompt = (
    compacted: Option.Option<ChatContext>,
    messages: ReadonlyArray<Message>,
  ): Prompt.Prompt =>
    pipe(
      [
        '<conversation>',
        ...Arr.map(
          ChatMessagePromptBuilder.buildPrompt(compacted, messages),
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
      MessageText.buildOpening(text),
      Prompt.make,
      Prompt.setSystem(ChatSystemPrompt.titlePrompt),
    )
}
