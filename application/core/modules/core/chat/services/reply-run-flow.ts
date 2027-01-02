import { Context, Effect, Layer, Option, Predicate } from 'effect'

import {
  type AssistantMessage,
  type ChatCompacted,
  ChatFactory,
  MessageFactory,
  type QueuedRun,
  type Run,
  type RunFinishedError,
  type RunNotFoundError,
  RunPolicy,
  type RunStartedError,
  RunTransition,
  type RunUsage,
  type StartedRun,
} from '@app-template/domain/chat'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository, type RunWhere } from '#chat/infra/data/run.repository'
import { RunMover } from '#chat/services/run-mover'
import { DbTransaction } from '#db'
import { RunFlow, type RunFlowShape } from '#runs'

/** What the work of a reply returns; `compacted` is there where the reply passed its limit. */
export interface ChatReply {
  readonly compacted: Option.Option<ChatCompacted>
  readonly text: AssistantMessage['text']
  readonly usage: RunUsage
}

/** Why a Run is not started or completed. */
type ReplyRunRefusal = RunFinishedError | RunNotFoundError | RunStartedError

/**
 * The flow of the Runs that answer a user's message, over the table `runs`: a completed Run is
 * stored with the assistant's message and, where the reply compacted it, its chat's context.
 */
export class ReplyRunFlow extends Context.Service<
  ReplyRunFlow,
  RunFlowShape<RunWhere, QueuedRun, StartedRun, ChatReply, Run>
>()('@app-template/application/core/modules/core/chat/services/ReplyRunFlow', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const mover = yield* RunMover
    const transaction = yield* DbTransaction

    const readRun = ({ chatId, id, userId }: RunWhere) => runs.getOne({ chatId, id, userId })

    const start = Effect.fnUntraced(function* (where: RunWhere) {
      const run = yield* readRun(where)
      return yield* mover.start(run)
    })

    const isStarted = (run: StartedRun) =>
      readRun(run).pipe(
        Effect.map((stored) => RunPolicy.isStarted(stored)),
        Effect.catchTag('RunNotFoundError', () => Effect.succeed(false)),
      )

    /** Keeps `compacted` on the chat of `started`, read here so its title is the newest. */
    const keepCompacted = Effect.fnUntraced(function* (
      started: StartedRun,
      compacted: ChatCompacted,
    ) {
      const chat = yield* chats.getOne({ id: started.chatId, userId: started.userId })
      const kept = yield* ChatFactory.buildChat({ ...chat, compacted: Option.some(compacted) })
      yield* chats.update(kept)
    })

    const complete = Effect.fn('ReplyRunFlow.complete')(
      function* (started: StartedRun, { compacted, text, usage }: ChatReply) {
        const run = yield* readRun(started)
        const { id } = yield* MessageFactory.generateFields
        const completed = yield* RunTransition.completeRun(run, { assistantMessageId: id, usage })

        yield* Effect.transposeOption(Option.map(compacted, (next) => keepCompacted(started, next)))
        const message = yield* MessageFactory.buildAssistantMessage(completed, { text })
        yield* messages.insert(message)
        yield* mover.complete(completed)
      },
      transaction.run,
      // A Run's chat is there while the Run is, so a chat not found is a defect.
      Effect.catchTag('ChatNotFoundError', (error) => Effect.die(error)),
    )

    return RunFlow.make<RunWhere, QueuedRun, StartedRun, ChatReply, Run, ReplyRunRefusal>({
      complete,
      fail: mover.fail,
      isEndedError: Predicate.or(
        Predicate.isTagged('RunFinishedError'),
        Predicate.isTagged('RunNotFoundError'),
      ),
      isStarted,
      start,
    })
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      RunMover.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
    ]),
  )
}
