import { Array as Arr, type Option, pipe } from 'effect'
import { Prompt } from 'effect/ai'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { maxTitleLength } from '#chat/domain/chat/chat.model'
import type { ContextMessage, Message } from '#chat/domain/message/message.model'
import { MessageText } from '#chat/domain/message/message.util'

/** What the chat asks a language model for, each prompt whole: its instructions and its messages. */
export class ChatPromptBuilder {
  /** Fixed for every request: a date or user data here would break the cached prefix. */
  static readonly replySystem = Arr.join(
    [
      'You are the assistant of a chat app. Answer the last user message, using the whole conversation as context.',
      'Reply in the language of the last user message.',
      'Be accurate and direct. When you do not know something or cannot help, say so plainly instead of guessing.',
    ],
    '\n',
  )

  static readonly summarySystem = Arr.join(
    [
      'You summarise the earlier part of a conversation between a user and the assistant of a chat app. The assistant keeps answering from your summary once those messages are no longer shown to it, so keep what a later answer may need.',
      'Write the summary under these headings, in this order, leaving out a heading with nothing under it:',
      'User: who the user is and what they want from this conversation.',
      "Standing instructions: what the user asked the assistant to do or to avoid from now on, such as a format, a length, a language or a tone, each in the user's own words.",
      'Facts and decisions: names, numbers, dates and choices. Where the user corrected a value, the latest one, with the value it replaced.',
      'Open: questions not yet answered, requests not yet done, and what the assistant offered or promised.',
      "Assistant's voice: the language it answers in, how it addresses the user, such as a formal or an informal form of address, and how it speaks of itself, its grammatical gender included.",
      'So far: what was asked and answered, in order, in a few sentences each. Keep a detail of a long answer only when a later question may need it.',
      'A summary that opens the conversation is its earlier part: carry over what it holds, unless a later message changes it.',
      'Write in the language of the conversation, addressing no one, in at most 600 words.',
    ],
    '\n',
  )

  static readonly titleSystem = `Write a title of at most ${maxTitleLength} characters, in the language of the next message, for a chat that opens with it.`

  /** The next message of a chat, after `messages`, the chat's from where `context` starts. */
  static readonly buildReply = (
    context: Option.Option<ChatContext>,
    messages: ReadonlyArray<Message>,
  ): Prompt.Prompt =>
    pipe(
      ChatContextBuilder.build(context, messages),
      Arr.map(({ author, text }) => ({ content: text, role: author })),
      Prompt.make,
      Prompt.setSystem(ChatPromptBuilder.replySystem),
    )

  /**
   * A summary of `messages`: one user message, the conversation as a transcript, apart from the
   * request, so neither a folded user message nor the model reads the request as the user's words.
   */
  static readonly buildSummary = (messages: ReadonlyArray<ContextMessage>): Prompt.Prompt =>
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
      Prompt.setSystem(ChatPromptBuilder.summarySystem),
    )

  /** A title for a chat opened by `text`, which is never blank, from the text's opening alone. */
  static readonly buildTitle = (text: string): Prompt.Prompt =>
    pipe(
      MessageText.buildOpening(text),
      Prompt.make,
      Prompt.setSystem(ChatPromptBuilder.titleSystem),
    )
}
