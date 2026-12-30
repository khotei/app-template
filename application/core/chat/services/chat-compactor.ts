import { Context, Effect, Layer } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import { ChatContextFactory } from '#chat/domain/chat-context/chat-context-factory'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { ChatCompaction } from '#chat/domain/chat-llm/chat-compaction-builder'
import { ChatPromptBuilder } from '#chat/domain/chat-llm/chat-prompt-builder'
import type { Chat } from '#chat/domain/chat/chat.model'
import {
  ChatAssistant,
  type ChatAssistantError,
  type ChatAssistantPurpose,
} from '#chat/infra/adapters/chat-assistant.llm'

/** Compacts a chat's stored context once a reply passes its limit. */
export class ChatCompactor extends Context.Service<
  ChatCompactor,
  {
    /**
     * The context `compaction` leaves, billed to `userId`, for its caller to store: the summary of
     * what it summarises, with its new head. It reads and writes nothing; a summary that fails is
     * the assistant's failure.
     */
    readonly compact: (
      userId: Chat['userId'],
      compaction: ChatCompaction,
    ) => Effect.Effect<ChatContext, ChatAssistantError<'generateChatSummary'>>
  }
>()('@app-template/application/core/chat/services/ChatCompactor', {
  make: Effect.gen(function* () {
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const compact = Effect.fn('ChatCompactor.compact')(function* (
      userId: Chat['userId'],
      { compacted, remain, toSummarise }: ChatCompaction,
    ) {
      const summary = yield* assistant
        .generateChatSummary(ChatPromptBuilder.buildSummaryPrompt(compacted, toSummarise))
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('summary' satisfies ChatAssistantPurpose),
            userId,
          }),
        )
      return ChatContextFactory.buildChatContext(remain, summary)
    })

    return { compact }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserLlmUsageMeter.layer))
}
