import { AnthropicLanguageModel } from '@effect/ai-anthropic'
import {
  Array as Arr,
  Context,
  Effect,
  Layer,
  Option,
  pipe,
  Schema,
  SchemaTransformation,
  String as Str,
} from 'effect'
import type { Prompt } from 'effect/ai'

import { LlmCaller, type LlmModel } from '@app-template/application/usage/contract'
import type { UserId } from '@app-template/application/user/contract'
import { LlmCall } from '@app-template/kernel/llm'
import { LlmError } from '@app-template/kernel/llm/model'

import { ChatTitle, maxTitleLength } from '#chat/domain/chat.model'
import { type ContextMessage, Message } from '#chat/domain/message.model'
import { RunUsage } from '#chat/domain/run.model'

/** What the chat's assistant tells a language model: each output's system prompt and its messages. */
class ChatAssistantPrompt {
  /** Fixed for every request: a date or user data here would break the cached prefix. */
  static readonly reply = [
    'You are the assistant of a chat app. Answer the last user message, using the whole conversation as context.',
    'Reply in the language of the last user message.',
    'Be accurate and direct. When you do not know something or cannot help, say so plainly instead of guessing.',
  ].join('\n')

  static readonly summary = [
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
  ].join('\n')

  static readonly title =
    `Write a title of at most ${maxTitleLength} characters, in the language of the next message, for a chat that opens with it.`

  static readonly buildMessage = ({ author, text }: ContextMessage): Prompt.MessageEncoded => ({
    role: author,
    content: [{ type: 'text', text }],
  })

  // One user message: the conversation as a transcript, apart from the request, so neither a
  // folded user message nor the model reads the request as the user's words.
  static readonly buildSummaryRequest = (messages: ReadonlyArray<ContextMessage>) =>
    ChatAssistantPrompt.buildMessage({
      author: 'user',
      text: [
        '<conversation>',
        ...Arr.map(
          messages,
          ({ author, text }) => `<message author="${author}">\n${text}\n</message>`,
        ),
        '</conversation>',
        '',
        'Summarise the conversation above.',
      ].join('\n'),
    })
}

/**
 * What a reply's call returns. Decoding drops the U+0000 a message's `text` refuses, as a reply
 * is not refused for it.
 */
export class AssistantReply extends Schema.Class<AssistantReply>('AssistantReply')({
  text: Schema.String.pipe(
    Schema.decodeTo(
      Message.fields.text,
      SchemaTransformation.transform({
        decode: (text) => Str.replaceAll(text, '\u0000', ''),
        encode: (text) => text,
      }),
    ),
  ),
  usage: RunUsage,
}) {}

/** A bare `String`: `Schema.Trim` would send the language model its `expected` text as a description. */
const TitleObject = Schema.Struct({
  title: Schema.String.pipe(Schema.decodeTo(ChatTitle, SchemaTransformation.trim())),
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
    /** The next message of a chat, after `messages`, sent as they are, billed to `userId`. */
    readonly reply: (
      userId: UserId,
      messages: ReadonlyArray<ContextMessage>,
    ) => Effect.Effect<AssistantReply, LlmError>
    /**
     * A summary of `messages`, sent as one transcript, for a context that leaves them out, billed
     * to `userId`.
     */
    readonly summarise: (
      userId: UserId,
      messages: ReadonlyArray<ContextMessage>,
    ) => Effect.Effect<string, LlmError>
    /**
     * Proposes a title for a chat opened by `text`, which is never blank, billed to `userId`; an
     * answer that fails the title's schema is asked again, then fails.
     */
    readonly proposeTitle: (userId: UserId, text: string) => Effect.Effect<ChatTitle, LlmError>
  }
>()('@app-template/application/chat/adapters/ChatAssistant', {
  make: Effect.fnUntraced(function* (models: ChatAssistantModels) {
    const replyModel = yield* AnthropicLanguageModel.make({
      model: models.replyModel,
      config: {
        system: ChatAssistantPrompt.reply,
        max_tokens: 16_000,
        cache_control: { type: 'ephemeral' },
      },
    })
    // The reply's model, as what a cut leaves out fits the window its context fitted.
    const summaryModel = yield* AnthropicLanguageModel.make({
      model: models.replyModel,
      config: { system: ChatAssistantPrompt.summary, max_tokens: 8_000 },
    })
    const titleModel = yield* AnthropicLanguageModel.make({
      model: models.titleModel,
      config: {
        system: ChatAssistantPrompt.title,
        max_tokens: 1_000,
        output_config: { effort: 'low' },
        thinking: { type: 'disabled' },
      },
    })

    // Decoded after the call's retries, a blank reply is not asked again: it would most likely recur.
    const reply = Effect.fn('ChatAssistant.reply')(
      (_userId: UserId, messages: ReadonlyArray<ContextMessage>) =>
        replyModel.generateText({
          prompt: Arr.map(messages, (message) => ChatAssistantPrompt.buildMessage(message)),
        }),
      LlmCall.ask,
      (asked, userId) => Effect.provideService(asked, LlmCaller, { userId, purpose: 'reply' }),
      // The usage as the provider counted it; a count or the name it left out fails the decode.
      Effect.map(({ text, usage, content }) => ({
        text,
        usage: {
          model: Arr.findFirst(content, (part) => part.type === 'response-metadata').pipe(
            Option.flatMapNullishOr((part) => part.modelId),
            Option.getOrUndefined,
          ),
          promptTokens: usage.inputTokens.total,
          outputTokens: usage.outputTokens.total,
          cacheReadTokens: usage.inputTokens.cacheRead,
          cacheWriteTokens: usage.inputTokens.cacheWrite,
        },
      })),
      Effect.flatMap((answer) => Schema.decodeUnknownEffect(AssistantReply)(answer)),
      Effect.catchTag('SchemaError', ({ message }) => Effect.fail(new LlmError({ message }))),
    )

    const summarise = Effect.fn('ChatAssistant.summarise')(
      (_userId: UserId, messages: ReadonlyArray<ContextMessage>) =>
        summaryModel.generateText({ prompt: [ChatAssistantPrompt.buildSummaryRequest(messages)] }),
      LlmCall.ask,
      (asked, userId) => Effect.provideService(asked, LlmCaller, { userId, purpose: 'summary' }),
      Effect.map(({ text }) => text),
      Effect.filterOrFail(
        (summary) => pipe(summary, Str.trim, Str.isNonEmpty),
        () => new LlmError({ message: 'a blank summary' }),
      ),
    )

    const proposeTitle = Effect.fn('ChatAssistant.proposeTitle')(
      (_userId: UserId, text: string) =>
        titleModel.generateObject({ prompt: text, schema: TitleObject }),
      LlmCall.ask,
      (asked, userId) => Effect.provideService(asked, LlmCaller, { userId, purpose: 'title' }),
      Effect.map(({ value }) => value.title),
    )

    return { reply, summarise, proposeTitle }
  }),
}) {
  static readonly layer = (models: ChatAssistantModels) => Layer.effect(this, this.make(models))
}
