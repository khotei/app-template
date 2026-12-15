import { Context, Effect, Layer, Option, Struct, type Types } from 'effect'

import { LlmUsagePurpose, UserLlmUsageMeter } from '@app-template/application/usage'

import { ChatAssistant, type ChatAssistantPurpose } from '#chat/adapters/chat-assistant.llm'
import { ChatContextPolicy } from '#chat/domain/chat-context-policy'
import { ChatContextTokenizer } from '#chat/domain/chat-context-tokenizer'
import type { Run, RunNotFoundError, RunStartedError } from '#chat/domain/run.model'
import { AggregateChatService } from '#chat/services/aggregate-chat.service'
import { ChatContextTokensLimit } from '#chat/services/chat-context-tokens-limit'
import { ContextChatService } from '#chat/services/context-chat.service'

/**
 * The user message a reply answers, by its id, in the chat `chatId` names, of the user `userId`
 * names.
 */
export type ReplyChatWhere = Types.Simplify<Pick<Run, 'userMessageId' | 'chatId' | 'userId'>>

/** The assistant's failures, named through it, as a service imports no part of the kernel that calls out. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['reply']>>

/** Replies to a user's message through its active Run. */
export class ReplyChatService extends Context.Service<
  ReplyChatService,
  {
    /**
     * Replies to the user's message `where` names through its active Run, which ends `done`
     * with the assistant's message, its chat's context cut first when the reply passes its limit,
     * or `failed` with the full text of what ended it, no reply stored: a summary that fails, an
     * interrupt and `RunStartedError`, for a Run some worker started, included. A message with no
     * active Run in that chat of that user fails `RunNotFoundError`, unwritten.
     */
    readonly reply: (
      where: ReplyChatWhere,
    ) => Effect.Effect<void, RunNotFoundError | RunStartedError | ChatAssistantError>
  }
>()('@app-template/application/chat/services/ReplyChatService', {
  make: Effect.gen(function* () {
    const aggregates = yield* AggregateChatService
    const contexts = yield* ContextChatService
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    // The model's calls, billed to the Run's user, which write nothing but each request's usage,
    // recorded through the meter, so no transaction is open while they run: the reply, then the
    // cut of its chat's context, as a Run is done only with its context cut.
    // Interruptible, so the worker can still stop during them.
    const answer = Effect.fnUntraced(function* (started: Run) {
      const where = Struct.pick(started, ['chatId', 'userId'])
      const context = yield* contexts.getMessages(where)
      const answered = yield* assistant.reply(context).pipe(
        meter.billTo({
          userId: where.userId,
          purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
        }),
      )

      const tokensSize = ChatContextTokenizer.usageTokensSize(answered.usage)
      if (!ChatContextPolicy.isOverLimit(tokensSize, chatContextTokensLimit))
        return { answered, cut: Option.none() }

      return { answered, cut: yield* contexts.summarise(where) }
    }, Effect.interruptible)

    // Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
    // for it, so the Run it started is always there to fail and never stays `generating`, and one
    // that lands while the Run's end is written waits for the commit.
    const reply = Effect.fn('ReplyChatService.reply')(
      function* (where: ReplyChatWhere) {
        const started = yield* aggregates.start(where)

        yield* answer(started).pipe(
          Effect.flatMap((answered) => aggregates.complete(started, answered)),
          Effect.onError((cause) => aggregates.fail(started, cause)),
        )
      },
      // A Run's chat is there while the Run is, so a chat not found is a defect.
      Effect.catchTag('ChatNotFoundError', (error) => Effect.die(error)),
      Effect.uninterruptible,
    )

    return { reply }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([AggregateChatService.layer, ContextChatService.layer, UserLlmUsageMeter.layer]),
  )
}
