import { Context, Effect, Layer } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import {
  type Chat,
  type ChatContext,
  type ChatContextCut,
  ChatContextFactory,
} from '@app-template/domain/chat'
import { LlmUsagePurpose } from '@app-template/domain/usage'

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
    ) => Effect.Effect<ChatContext, ChatAssistantError<'summarise'>>
  }
>()('@app-template/core/application/core/chat/services/ChatContextSummariser', {
  make: Effect.gen(function* () {
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const summarise = Effect.fn('ChatContextSummariser.summarise')(function* (
      userId: Chat['userId'],
      { remain, toSummarise }: ChatContextCut,
    ) {
      const compacted = yield* assistant.summarise(toSummarise).pipe(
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
