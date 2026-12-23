import { Context, Effect, Layer, Match, Option, Struct, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'

import type { AssistantReply } from '#chat/domain/assistant-reply/assistant-reply.model'
import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import { ChatContextPolicy } from '#chat/domain/chat-context/chat-context-policy'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { MessageReply } from '#chat/domain/message/message-reply'
import type { MessageNotFoundError, UserMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunStart } from '#chat/domain/run/run-start'
import type {
  QueuedRun,
  Run,
  RunNotFoundError,
  RunStartedError,
  StartedRun,
} from '#chat/domain/run/run.model'
import {
  ChatAssistant,
  type ChatAssistantError,
  type ChatAssistantPurpose,
} from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { ChatContextSummariser } from '#chat/services/chat-context-summariser'

/**
 * The user message a reply answers, by its id, in the chat `chatId` names, of the user `userId`
 * names.
 */
export type ReplyMessageWhere = Types.Simplify<Pick<Run, 'chatId' | 'userId' | 'userMessageId'>>

/** The assistant replies to a user's message through its active Run. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Replies to the user's message `where` names through its active Run, which ends `completed`
     * with the assistant's message, its chat's context cut first when the reply passes its limit,
     * or `failed` with the full text of what ended it, no reply stored: a summary that fails, an
     * interrupt and `RunStartedError`, for a Run some worker started, included. A message not
     * found in that chat of that user fails `MessageNotFoundError`, and one whose newest Run is not
     * active `RunNotFoundError`, both unwritten.
     */
    readonly reply: (
      where: ReplyMessageWhere,
    ) => Effect.Effect<
      void,
      ChatAssistantError<'reply'> | MessageNotFoundError | RunNotFoundError | RunStartedError
    >
  }
>()('@app-template/application/core/chat/use-cases/ReplyToMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const transaction = yield* DbTransaction
    const contexts = yield* ChatContextReader
    const summariser = yield* ChatContextSummariser
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    /** The queued Run `queued`, moved to `started` under the status it was read in. */
    const startRun = Effect.fn('ReplyToMessageUseCase.startRun')(function* (queued: QueuedRun) {
      return yield* runs.update(RunFactory.start(queued), {
        id: queued.id,
        status: [queued.status],
      })
    })

    /**
     * The assistant's answer to the chat of `userMessage`, its stored context read once and built
     * as the reply sends it; with the cut its size calls for, summarised from that same context.
     */
    const answer = Effect.fnUntraced(function* (userMessage: UserMessage) {
      const current = yield* contexts.read(Struct.pick(userMessage, ['chatId', 'userId']))
      const answered = yield* assistant
        .reply(ChatContextBuilder.build(current.context, current.messages))
        .pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
            userId: userMessage.userId,
          }),
        )
      if (!ChatContextPolicy.isOverLimit(answered.usage, { tokensLimit: chatContextTokensLimit })) {
        return { answered, cut: Option.none<ChatContext>() }
      }

      return { answered, cut: yield* summariser.summarise(userMessage.userId, current) }
    }, Effect.interruptible)

    const completeRun = Effect.fn('ReplyToMessageUseCase.completeRun')(function* (
      started: StartedRun,
      {
        answered,
        cut,
      }: { readonly answered: AssistantReply; readonly cut: Option.Option<ChatContext> },
    ) {
      yield* Effect.transposeOption(
        Option.map(cut, (context) =>
          chats.update(ChatFactory.cut(context), { id: started.chatId, userId: started.userId }),
        ),
      )
      const message = yield* messages.insert(MessageFactory.reply(started, answered.text))
      const replied = MessageReply.complete(started, { message, usage: answered.usage })

      yield* runs.update(replied.run, { id: started.id, status: [started.status] })
    }, transaction.run)

    /**
     * Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
     * for it, so the Run it started is always there to fail and never stays `started`, and one
     * that lands while the Run's end is written waits for the commit.
     */
    const reply = Effect.fn('ReplyToMessageUseCase.reply')(
      function* (where: ReplyMessageWhere) {
        const userMessage = yield* messages.getOne({
          author: 'user',
          chatId: where.chatId,
          id: where.userMessageId,
          userId: where.userId,
        })
        const outcome = yield* Effect.fromResult(RunStart.decide(userMessage.run))
        const started = yield* Match.valueTags(outcome, {
          Abandoned: ({ error, from, to }) =>
            runs
              .update(to, { id: from.id, status: [from.status] })
              .pipe(Effect.andThen(Effect.fail(error))),
          Started: ({ from }) => startRun(from),
        })

        yield* answer(userMessage).pipe(
          Effect.flatMap((answered) => completeRun(started, answered)),
          Effect.onError((cause) =>
            runs.update(RunFactory.fail(started, cause), {
              id: started.id,
              status: [started.status],
            }),
          ),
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
    Layer.provide([
      ChatContextReader.layer,
      ChatContextSummariser.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
      UserLlmUsageMeter.layer,
    ]),
  )
}
