import { Context, Effect, Layer } from 'effect'

import {
  type Chat,
  type ChatCompacted,
  ChatCompactedFactory,
  type ChatCompaction,
  ChatMessagePromptBuilder,
  ChatPromptBuilder,
} from '@app-template/domain/chat'
import { LlmUsagePurpose } from '@app-template/domain/usage'
import { UserLlmUsageMeter } from '@app-template/modules/usage'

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
     * What `compaction` leaves of the context, billed to `userId`, for its caller to store: the
     * summary of what it summarises, with the new head. It reads and writes nothing; a summary that
     * fails is the assistant's failure.
     */
    readonly compact: (
      userId: Chat['userId'],
      compaction: ChatCompaction,
    ) => Effect.Effect<ChatCompacted, ChatAssistantError<'generateChatSummary'>>
  }
>()('@app-template/application/core/modules/core/chat/services/ChatCompactor', {
  make: Effect.gen(function* () {
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const compact = Effect.fn('ChatCompactor.compact')(function* (
      userId: Chat['userId'],
      { compacted, remain, toSummarise }: ChatCompaction,
    ) {
      const summary = yield* assistant
        .generateChatSummary(
          ChatPromptBuilder.buildSummaryPrompt(
            ChatMessagePromptBuilder.buildPrompt({ compacted, messages: toSummarise }),
          ),
        )
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('summary' satisfies ChatAssistantPurpose),
            userId,
          }),
        )
      return ChatCompactedFactory.buildChatCompacted(remain, summary)
    })

    return { compact }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(UserLlmUsageMeter.layer))
}
