import { Context, Effect, Layer, Option } from 'effect'

import {
  ChatCompactionBuilder,
  ChatMessagePromptBuilder,
  ChatPromptBuilder,
  type StartedRun,
} from '@app-template/domain/chat'
import { LlmUsagePurpose } from '@app-template/domain/usage'

import {
  ChatAssistant,
  type ChatAssistantError,
  type ChatAssistantPurpose,
} from '#chat/infra/adapters/chat-assistant.llm'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { ChatCompactor } from '#chat/services/chat-compactor'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import type { ChatReply } from '#chat/services/reply-run-flow'
import { UserLlmUsageMeter } from '#usage'

/** The assistant replies to a user's message through the Run it was asked by. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Asks the assistant for the reply to the chat of `run`, and for the compaction of its context
     * where the reply passes its limit, each billed to the Run's user; fails where either does. It
     * stores neither: both are `ReplyRunFlow`'s to keep as the Run completes.
     */
    readonly reply: (
      run: StartedRun,
    ) => Effect.Effect<ChatReply, ChatAssistantError<'generateMessageReply'>>
  }
>()('@app-template/application/core/modules/core/chat/use-cases/ReplyToMessageUseCase', {
  make: Effect.gen(function* () {
    const contexts = yield* ChatContextReader
    const compactor = yield* ChatCompactor
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    /** The chat's stored context is read once, for the reply and for its compaction alike. */
    const reply = Effect.fn('ReplyToMessageUseCase.reply')(
      function* ({ chatId, userId }: StartedRun) {
        const current = yield* contexts.read({ id: chatId, userId })
        const answered = yield* assistant
          .generateMessageReply(
            ChatPromptBuilder.buildReplyPrompt(ChatMessagePromptBuilder.buildPrompt(current)),
          )
          .pipe(
            meter.billTo({
              purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
              userId,
            }),
          )
        const due = ChatCompactionBuilder.buildCompaction(current.messages, {
          compacted: current.compacted,
          tokensLimit: chatContextTokensLimit,
          usage: answered.usage,
        })
        const compacted = yield* Effect.transposeOption(
          Option.map(due, (compaction) => compactor.compact(userId, compaction)),
        )
        return { ...answered, compacted }
      },
      // A Run's chat is there while the Run is, so a chat not found is a defect.
      Effect.catchTag('ChatNotFoundError', (error) => Effect.die(error)),
    )

    return { reply }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatContextReader.layer, ChatCompactor.layer, UserLlmUsageMeter.layer]),
  )
}
