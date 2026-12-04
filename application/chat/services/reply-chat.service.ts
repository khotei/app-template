import { type Cause, Context, Effect, Layer, Option, pipe, Struct, type Types } from 'effect'

import { chatContextConfig } from '@app-template/kernel/config'
import { Transaction } from '@app-template/packages/db'

import type { ChatContext } from '#chat/domain/chat.model'
import { ChatContextPolicy } from '#chat/domain/chat-context-policy'
import { ChatContextTokenizer } from '#chat/domain/chat-context-tokenizer'
import {
  activeRunStatuses,
  type Run,
  type RunNotFoundError,
  type RunStartedError,
} from '#chat/domain/run.model'
import { RunMove } from '#chat/domain/run-move'
import { RunPolicy } from '#chat/domain/run-policy'
import { type AssistantReply, ChatAssistant } from '#chat/infrastructure/chat-assistant.llm'
import { ChatService } from '#chat/services/chat.service'
import { ContextChatService, type ContextChatWhere } from '#chat/services/context-chat.service'
import { MessageService } from '#chat/services/message.service'
import { RunService } from '#chat/services/run.service'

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
    const chats = yield* ChatService
    const contexts = yield* ContextChatService
    const messages = yield* MessageService
    const runs = yield* RunService
    const transaction = yield* Transaction
    const assistant = yield* ChatAssistant
    const { chatContextTokensLimit } = yield* chatContextConfig

    // Fails `run` with what ended its work; a Run settled meanwhile makes that write die.
    const failUnanswered = (run: Run) =>
      Effect.fnUntraced(function* <E>(cause: Cause.Cause<E>) {
        return yield* runs.update(run, yield* RunMove.fail(run, cause))
      })

    // Reads the message's active Run and starts it; a Run some worker started was left by a worker that
    // died, so it fails as it is read.
    const start = Effect.fnUntraced(function* (where: ReplyChatWhere) {
      const active = yield* runs.getOne({ ...where, status: activeRunStatuses })
      const queued = yield* RunPolicy.ensureUnstarted(active).pipe(
        Effect.onError(failUnanswered(active)),
      )

      return yield* runs.update(queued, yield* RunMove.start(queued))
    })

    // Over the limit, the cut of the chat's context the reply passes; none under it.
    const summariseOverLimit = Effect.fnUntraced(function* (
      where: ContextChatWhere,
      { usage }: AssistantReply,
    ) {
      const tokensSize = ChatContextTokenizer.usageTokensSize(usage)
      if (!ChatContextPolicy.isOverLimit(tokensSize, chatContextTokensLimit)) return Option.none()

      return yield* contexts.summarise(where)
    })

    // The model's calls, writing nothing, so no transaction is open while they run: the reply,
    // then the cut of its chat's context, as a Run is done only with its context cut.
    // Interruptible, so the worker can still stop during them.
    const answer = Effect.fnUntraced(function* (started: Run) {
      const where = Struct.pick(started, ['chatId', 'userId'])
      const context = yield* contexts.getMessages(where)
      const answered = yield* assistant.reply(context)
      const cut = yield* summariseOverLimit(where, answered)

      return { answered, cut }
    }, Effect.interruptible)

    // One short transaction once the model has answered: the cut context and the reply are
    // written together or not at all, the reply first, as the Run names it; a Run another worker
    // settled meanwhile dies on its update, and the transaction takes the cut and the reply back.
    const complete = (started: Run) =>
      Effect.fnUntraced(function* ({
        answered: { text, usage },
        cut,
      }: {
        readonly answered: AssistantReply
        readonly cut: Option.Option<ChatContext>
      }) {
        yield* pipe(
          cut,
          Option.map((context) =>
            chats.update(
              { context: Option.some(context) },
              { id: started.chatId, userId: started.userId },
            ),
          ),
          Effect.transposeOption,
        )
        const message = yield* messages.create({
          ...Struct.pick(started, ['chatId', 'userId']),
          text,
          author: 'assistant',
        })
        yield* runs.update(started, yield* RunMove.complete(started, message.id, usage))
      }, transaction.run)

    // Uninterruptible but for the model's calls: an interrupt that lands while the Run starts waits
    // for it, so the Run it started is always there to fail and never stays `generating`, and one
    // that lands while the Run's end is written waits for the commit.
    const reply = Effect.fn('ReplyChatService.reply')(
      function* (where: ReplyChatWhere) {
        const started = yield* start(where)

        yield* answer(started).pipe(
          Effect.flatMap(complete(started)),
          Effect.onError(failUnanswered(started)),
        )
      },
      // A Run's chat is there while the Run is, so a chat not found is a defect.
      Effect.catchTag('ChatNotFoundError', Effect.die),
      Effect.uninterruptible,
    )

    return { reply }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      ChatService.layer,
      ContextChatService.layer,
      MessageService.layer,
      RunService.layer,
    ]),
  )
}
