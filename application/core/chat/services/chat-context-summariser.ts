import { Context, Effect, Layer } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import type { ChatContextCut } from '#chat/domain/chat-context/chat-context-cutter'
import { ChatContextFactory } from '#chat/domain/chat-context/chat-context-factory'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { ChatPromptBuilder } from '#chat/domain/chat-llm/chat-prompt-builder'
import type { Chat } from '#chat/domain/chat/chat.model'
import {
  ChatAssistant,
  type ChatAssistantError,
  type ChatAssistantPurpose,
} from '#chat/infra/adapters/chat-assistant.llm'

/** Summarises a chat's stored context once a reply passes its limit. */
export class ChatContextSummariser extends Context.Service<
  ChatContextSummariser,
  {
    /**
     * The context `cut` leaves, billed to `userId`, for its caller to store: the summary of what
     * it summarises, with its new head. It reads and writes nothing; a summary that fails is the
     * assistant's failure.
     */
    readonly summarise: (
      userId: Chat['userId'],
      cut: ChatContextCut,
    ) => Effect.Effect<ChatContext, ChatAssistantError<'generateChatSummary'>>
  }
>()('@app-template/application/core/chat/services/ChatContextSummariser', {
  make: Effect.gen(function* () {
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const summarise = Effect.fn('ChatContextSummariser.summarise')(function* (
      userId: Chat['userId'],
      { context, remain, toSummarise }: ChatContextCut,
    ) {
      const compacted = yield* assistant
        .generateChatSummary(ChatPromptBuilder.buildSummaryPrompt(context, toSummarise))
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('summary' satisfies ChatAssistantPurpose),
            userId,
          }),
        )
      return ChatContextFactory.buildChatContext(remain, compacted)
    })

    return { summarise }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserLlmUsageMeter.layer))
}
