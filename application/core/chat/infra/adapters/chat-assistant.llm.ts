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

import { ChatTitle } from '#chat/domain/chat/chat.model'
import { AssistantMessage } from '#chat/domain/message/message.model'
import { MessageString } from '#chat/domain/message/message.util'
import { RunUsage } from '#chat/domain/run/run.model'

/** The output a chat's assistant is asked for: the purpose its usage is billed for. */
export type ChatAssistantPurpose = 'reply' | 'summary' | 'title'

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
    /** The next message of the chat `prompt` holds, sent as it is. */
    readonly generateMessageReply: (
      prompt: Prompt.Prompt,
    ) => Effect.Effect<
      { readonly text: AssistantMessage['text']; readonly usage: RunUsage },
      LlmError
    >
    /** The summary `prompt` asks for. */
    readonly generateChatSummary: (prompt: Prompt.Prompt) => Effect.Effect<string, LlmError>
    /**
     * The title `prompt` asks for; an answer that fails the title's schema is asked again, then
     * fails.
     */
    readonly generateChatTitle: (prompt: Prompt.Prompt) => Effect.Effect<ChatTitle, LlmError>
  }
>()('@app-template/application/core/chat/infra/adapters/ChatAssistant', {
  make: Effect.fnUntraced(function* (models: ChatAssistantModels) {
    const replyModel = yield* AnthropicLanguageModel.make({
      config: {
        cache_control: { type: 'ephemeral' },
        max_tokens: 16_000,
      },
      model: models.replyModel,
    })
    // The reply's model, as what a compaction leaves out fits the window its context fitted.
    const summaryModel = yield* AnthropicLanguageModel.make({
      config: { max_tokens: 8_000 },
      model: models.replyModel,
    })
    const titleModel = yield* AnthropicLanguageModel.make({
      config: {
        max_tokens: 1_000,
        output_config: { effort: 'low' },
        thinking: { type: 'disabled' },
      },
      model: models.titleModel,
    })

    // Decoded after the call's retries, a blank reply is not asked again: it would most likely recur.
    const generateMessageReply = Effect.fn('ChatAssistant.generateMessageReply')(
      (prompt: Prompt.Prompt) => replyModel.generateText({ prompt }),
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

    const generateChatSummary = Effect.fn('ChatAssistant.generateChatSummary')(
      (prompt: Prompt.Prompt) => summaryModel.generateText({ prompt }),
      LlmCall.retry,
      LlmCall.ask,
      Effect.map(({ text }) => dropNul(text)),
      Effect.filterOrFail(
        (summary) => !MessageString.isBlank(summary),
        () => new LlmError({ message: 'a blank summary' }),
      ),
    )

    const generateChatTitle = Effect.fn('ChatAssistant.generateChatTitle')(
      (prompt: Prompt.Prompt) => titleModel.generateObject({ prompt, schema: TitleObject }),
      LlmCall.retry,
      LlmCall.ask,
      Effect.map(({ value }) => value.title),
    )

    return { generateChatSummary, generateChatTitle, generateMessageReply }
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
