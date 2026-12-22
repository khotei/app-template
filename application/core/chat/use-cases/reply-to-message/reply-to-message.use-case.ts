import { Context, Effect, Layer, Match, Option, Struct, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { Where } from '@app-template/kernel/data'
import { DbTransaction } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import type { AssistantReply } from '#chat/domain/assistant-reply/assistant-reply.model'
import { ChatContextPolicy } from '#chat/domain/chat-context/chat-context-policy'
import { ChatContextTokenizer } from '#chat/domain/chat-context/chat-context-tokenizer'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { MessageReply } from '#chat/domain/message/message-reply'
import { AssistantMessage } from '#chat/domain/message/message.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunStart } from '#chat/domain/run/run-start'
import {
  type ActiveRun,
  activeRunStatuses,
  RunNotFoundError,
  type RunStartedError,
  type StartedRun,
} from '#chat/domain/run/run.model'
import { ChatAssistant, type ChatAssistantPurpose } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRowMapper } from '#chat/infra/data/run-row.mapper'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextBuilder } from '#chat/use-cases/reply-to-message/chat-context-builder'
import { ChatContextTokensLimit } from '#chat/use-cases/reply-to-message/chat-context-tokens-limit'
import { RunWrite } from '#chat/use-cases/run-write'

/**
 * The user message a reply answers, by its id, in the chat `chatId` names, of the user `userId`
 * names.
 */
export type ReplyMessageWhere = Types.Simplify<
  Pick<ActiveRun, 'chatId' | 'userId' | 'userMessageId'>
>

/** The assistant's failures, named through it, as a service imports no part of the kernel that calls out. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['reply']>>

/** The assistant replies to a user's message through its active Run. */
export class ReplyToMessageUseCase extends Context.Service<
  ReplyToMessageUseCase,
  {
    /**
     * Replies to the user's message `where` names through its active Run, which ends `completed`
     * with the assistant's message, its chat's context cut first when the reply passes its limit,
     * or `failed` with the full text of what ended it, no reply stored: a summary that fails, an
     * interrupt and `RunStartedError`, for a Run some worker started, included. A message with no
     * active Run in that chat of that user fails `RunNotFoundError`, unwritten.
     */
    readonly reply: (
      where: ReplyMessageWhere,
    ) => Effect.Effect<void, ChatAssistantError | RunNotFoundError | RunStartedError>
  }
>()('@app-template/application/core/chat/use-cases/reply-to-message/ReplyToMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const transaction = yield* DbTransaction
    const contexts = yield* ChatContextBuilder
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter
    const chatContextTokensLimit = yield* ChatContextTokensLimit

    /** The Run `where` names, as active, moved to `started`; one a worker left started fails. */
    const start = Effect.fnUntraced(function* (where: ReplyMessageWhere) {
      const active = yield* runs
        .selectOne(Where.encode({ ...where, status: activeRunStatuses }))
        .pipe(
          Effect.flatMap((row) => RunRowMapper.toActiveRun(row)),
          Effect.flatMap((found) =>
            Effect.fromOption(
              found,
              () => new RunNotFoundError({ where: { userMessageId: where.userMessageId } }),
            ),
          ),
        )

      return yield* Match.valueTags(RunStart.decide(active), {
        Abandoned: ({ error, from, to }) =>
          RunWrite.move(runs, { from, to }).pipe(Effect.andThen(Effect.fail(error))),
        Started: ({ from, to }) => RunWrite.move(runs, { from, to }).pipe(Effect.as(to)),
      })
    })

    /** The assistant's answer to the chat of `started`, with the cut its size calls for. */
    const answer = Effect.fnUntraced(function* (started: StartedRun) {
      const where = Struct.pick(started, ['chatId', 'userId'])
      const context = yield* contexts.getMessages(where)
      const answered = yield* assistant.reply(context).pipe(
        meter.billTo({
          purpose: LlmUsagePurpose.make('reply' satisfies ChatAssistantPurpose),
          userId: where.userId,
        }),
      )
      const tokensSize = ChatContextTokenizer.buildUsageTokensSize(answered.usage)
      if (!ChatContextPolicy.isOverLimit(tokensSize, { tokensLimit: chatContextTokensLimit })) {
        return { answered, cut: Option.none<ChatContext>() }
      }

      return { answered, cut: yield* contexts.summarise(where) }
    }, Effect.interruptible)

    const complete = Effect.fnUntraced(function* (
      started: StartedRun,
      {
        answered,
        cut,
      }: { readonly answered: AssistantReply; readonly cut: Option.Option<ChatContext> },
    ) {
      yield* Effect.transposeOption(
        Option.map(cut, (context) =>
          SchemaRowCodec.makeUpdate(Chat)({
            context: Option.some(context),
            id: started.chatId,
          }).pipe(
            Effect.flatMap(({ row }) =>
              chats.update(row, Where.encode({ id: started.chatId, userId: started.userId })),
            ),
          ),
        ),
      )
      const message = yield* SchemaRowCodec.makeInsert(AssistantMessage)(
        MessageFactory.reply(started, answered.text),
      )
      const replied = MessageReply.complete(started, {
        message: message.set,
        usage: answered.usage,
      })

      yield* messages.insert(message.row)
      yield* RunWrite.move(runs, { from: started, to: replied.run })
    }, transaction.run)

    /**
     * Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
     * for it, so the Run it started is always there to fail and never stays `started`, and one
     * that lands while the Run's end is written waits for the commit.
     */
    const reply = Effect.fn('ReplyToMessageUseCase.reply')(
      function* (where: ReplyMessageWhere) {
        const started = yield* start(where)

        yield* answer(started).pipe(
          Effect.flatMap((answered) => complete(started, answered)),
          Effect.onError((cause) =>
            RunWrite.move(runs, { from: started, to: RunFactory.fail(started, cause) }),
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
      ChatContextBuilder.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
      UserLlmUsageMeter.layer,
    ]),
  )
}
