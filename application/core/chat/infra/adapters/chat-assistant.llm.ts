import { AnthropicLanguageModel } from '@effect/ai-anthropic'
import {
  Array as Arr,
  Context,
  Effect,
  Layer,
  Option,
  Schema,
  SchemaTransformation,
  String as Str,
} from 'effect'
import type { Prompt } from 'effect/ai'

import type { LlmModel } from '@app-template/application/usage/domain'
import { LlmCall } from '@app-template/kernel/llm'
import { LlmError } from '@app-template/kernel/llm/model'

import { ChatTitle, maxTitleLength } from '#chat/domain/chat/chat.model'
import { AssistantMessage, type ContextMessage } from '#chat/domain/message/message.model'
import { MessageString } from '#chat/domain/message/message.util'
import { RunUsage } from '#chat/domain/run/run.model'

/** The output a chat's assistant is asked for: the purpose its usage is billed for. */
export type ChatAssistantPurpose = 'reply' | 'summary' | 'title'

/** What the chat's assistant tells a language model: each output's system prompt and its messages. */
class ChatAssistantPrompt {
  /** Fixed for every request: a date or user data here would break the cached prefix. */
  static readonly reply = Arr.join(
    [
      'You are the assistant of a chat app. Answer the last user message, using the whole conversation as context.',
      'Reply in the language of the last user message.',
      'Be accurate and direct. When you do not know something or cannot help, say so plainly instead of guessing.',
    ],
    '\n',
  )

  static readonly summary = Arr.join(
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

  static readonly title = `Write a title of at most ${maxTitleLength} characters, in the language of the next message, for a chat that opens with it.`

  static readonly buildMessage = ({ author, text }: ContextMessage): Prompt.MessageEncoded => ({
    content: [{ text, type: 'text' }],
    role: author,
  })

  /**
   * One user message: the conversation as a transcript, apart from the request, so neither a
   * folded user message nor the model reads the request as the user's words.
   */
  static readonly buildSummaryRequest = (messages: ReadonlyArray<ContextMessage>) =>
    ChatAssistantPrompt.buildMessage({
      author: 'user',
      text: Arr.join(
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
        '\n',
      ),
    })
}

/** A bare `String`: `Schema.Trim` would send the language model its `expected` text as a description. */
const TitleObject = Schema.Struct({
  title: Schema.String.pipe(Schema.decodeTo(ChatTitle, SchemaTransformation.trim())),
})

/**
 * An answer's text without U+0000, which the database refuses in a message's text and in a chat's
 * context, so no billed answer is lost for it.
 */
const dropNul = (text: string) => Str.replaceAll(text, '\u0000', '')

/**
 * The reply's answer: its text without the U+0000 a message's `text` refuses, as a reply is not
 * refused for it.
 */
const ReplyAnswer = Schema.Struct({
  text: Schema.String.pipe(
    Schema.decodeTo(
      AssistantMessage.fields.text,
      SchemaTransformation.transform({
        decode: (text) => dropNul(text),
        encode: (text) => text,
      }),
    ),
  ),
  usage: RunUsage,
})

/** The language models the assistant asks, by their names in Anthropic's API. */
interface ChatAssistantModels {
  /** Answers a reply and a summary. */
  readonly replyModel: LlmModel
  /** Proposes a title. */
  readonly titleModel: LlmModel
}

export class ChatAssistant extends Context.Service<
  ChatAssistant,
  {
    /** The next message of a chat, after `messages`, sent as they are. */
    readonly reply: (
      messages: ReadonlyArray<ContextMessage>,
    ) => Effect.Effect<
      { readonly text: AssistantMessage['text']; readonly usage: RunUsage },
      LlmError
    >
    /** A summary of `messages`, sent as one transcript, for a context that leaves them out. */
    readonly summarise: (messages: ReadonlyArray<ContextMessage>) => Effect.Effect<string, LlmError>
    /**
     * Proposes a title for a chat opened by `text`, which is never blank; an answer that fails the
     * title's schema is asked again, then fails.
     */
    readonly proposeTitle: (text: string) => Effect.Effect<ChatTitle, LlmError>
  }
>()('@app-template/application/core/chat/infra/adapters/ChatAssistant', {
  make: Effect.fnUntraced(function* (models: ChatAssistantModels) {
    const replyModel = yield* AnthropicLanguageModel.make({
      config: {
        cache_control: { type: 'ephemeral' },
        max_tokens: 16_000,
        system: ChatAssistantPrompt.reply,
      },
      model: models.replyModel,
    })
    // The reply's model, as what a cut leaves out fits the window its context fitted.
    const summaryModel = yield* AnthropicLanguageModel.make({
      config: { max_tokens: 8_000, system: ChatAssistantPrompt.summary },
      model: models.replyModel,
    })
    const titleModel = yield* AnthropicLanguageModel.make({
      config: {
        max_tokens: 1_000,
        output_config: { effort: 'low' },
        system: ChatAssistantPrompt.title,
        thinking: { type: 'disabled' },
      },
      model: models.titleModel,
    })

    // Decoded after the call's retries, a blank reply is not asked again: it would most likely recur.
    const reply = Effect.fn('ChatAssistant.reply')(
      (messages: ReadonlyArray<ContextMessage>) =>
        replyModel.generateText({
          prompt: Arr.map(messages, (message) => ChatAssistantPrompt.buildMessage(message)),
        }),
      LlmCall.retry,
      LlmCall.ask,
      // The usage as the provider counted it; a count or the name it left out fails the decode.
      Effect.map(({ text, usage, content }) => ({
        text,
        usage: {
          cacheReadTokens: usage.inputTokens.cacheRead,
          cacheWriteTokens: usage.inputTokens.cacheWrite,
          model: Arr.findFirst(content, (part) => part.type === 'response-metadata').pipe(
            Option.flatMapNullishOr((part) => part.modelId),
            Option.getOrUndefined,
          ),
          outputTokens: usage.outputTokens.total,
          promptTokens: usage.inputTokens.total,
        },
      })),
      Effect.flatMap((answer) => Schema.decodeUnknownEffect(ReplyAnswer)(answer)),
      Effect.catchTag('SchemaError', ({ message }) => Effect.fail(new LlmError({ message }))),
    )

    const summarise = Effect.fn('ChatAssistant.summarise')(
      (messages: ReadonlyArray<ContextMessage>) =>
        summaryModel.generateText({ prompt: [ChatAssistantPrompt.buildSummaryRequest(messages)] }),
      LlmCall.retry,
      LlmCall.ask,
      Effect.map(({ text }) => dropNul(text)),
      Effect.filterOrFail(
        (summary) => !MessageString.isBlank(summary),
        () => new LlmError({ message: 'a blank summary' }),
      ),
    )

    const proposeTitle = Effect.fn('ChatAssistant.proposeTitle')(
      (text: string) => titleModel.generateObject({ prompt: text, schema: TitleObject }),
      LlmCall.retry,
      LlmCall.ask,
      Effect.map(({ value }) => value.title),
    )

    return { proposeTitle, reply, summarise }
  }),
}) {
  static readonly layer = (models: ChatAssistantModels) =>
    Layer.effect(ChatAssistant, ChatAssistant.make(models))
}

/** What the assistant's method `K` answers, named through it as its failures are. */
export type ChatAssistantAnswer<K extends keyof ChatAssistant['Service']> = Effect.Success<
  ReturnType<ChatAssistant['Service'][K]>
>

/**
 * The failures of the assistant's method `K`, named through it, as a service imports no part of
 * the kernel that calls out.
 */
export type ChatAssistantError<K extends keyof ChatAssistant['Service']> = Effect.Error<
  ReturnType<ChatAssistant['Service'][K]>
>
