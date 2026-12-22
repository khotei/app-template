import { Array as Arr, Context, Effect, Layer, Option } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import { ChatContextCutter } from '#chat/domain/chat-context/chat-context-cutter'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { Chat } from '#chat/domain/chat/chat.model'
import { ChatAssistant, type ChatAssistantPurpose } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import type { StoredChatContext } from '#chat/services/chat-context-reader'

/** The assistant's failures, named through it, as a service imports no part of the kernel that calls out. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['summarise']>>

/** Summarises a chat's stored context once a reply passes its limit. */
export class ChatContextSummariser extends Context.Service<
  ChatContextSummariser,
  {
    /**
     * The cut of `current`, whatever its size, billed to `userId`, for its caller to store: the
     * summary of the messages its split drops, of those that remain when it drops none, with the
     * context's new head; none for a context with no message. It reads and writes nothing; a
     * summary that fails is the assistant's failure.
     */
    readonly summarise: (
      userId: Chat['userId'],
      current: StoredChatContext,
    ) => Effect.Effect<Option.Option<ChatContext>, ChatAssistantError>
  }
>()('@app-template/application/core/chat/services/ChatContextSummariser', {
  make: Effect.gen(function* () {
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    const summarise = Effect.fn('ChatContextSummariser.summarise')(function* (
      userId: Chat['userId'],
      { context, messages }: StoredChatContext,
    ) {
      const { remain, summarised } = ChatContextCutter.cut(messages, chatContextTokensLimit)
      if (!Arr.isReadonlyArrayNonEmpty(remain)) return Option.none()

      // Opened by what the context held compacted, so the new summary carries it over.
      const compacted = yield* assistant
        .summarise(ChatContextBuilder.build(context, summarised))
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('summary' satisfies ChatAssistantPurpose),
            userId,
          }),
        )
      return Option.some({ compacted, headMessageId: Arr.headNonEmpty(remain).id })
    })

    return { summarise }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserLlmUsageMeter.layer))
}
