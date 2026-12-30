import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Deferred, Effect, Exit, Fiber, Layer, Option, Stream, Struct } from 'effect'
import { TestClock } from 'effect/testing'

import {
  LlmUsageGlobalBudget,
  UserLlmUsageLimit,
  UserLlmUsageMeter,
} from '@app-template/application/usage'
import { recordMessages } from '@app-template/core-packages/aws/queue/testing'
import { DbTransaction } from '@app-template/core-packages/db'
import { RunFinishedError } from '@app-template/domain/chat'
import { chat, chatId, firstMessage, owner, queuedRun } from '@app-template/domain/chat/testing'
import {
  DatabaseClient,
  llmUsages,
  messages as messageTable,
  runs as runTable,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import {
  buildAnthropicAnswer,
  buildAnthropicEvents,
  buildAnthropicStream,
  layerAnthropicTest,
} from '@app-template/kernel/llm/testing'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { ChatContextSummariser } from '#chat/services/chat-context-summariser'
import { RunMover } from '#chat/services/run-mover'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { CancelRunUseCase } from '#chat/use-cases/cancel-run.use-case'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'
import { holdCall } from '#testing/chat/chat.test-util'
import { storeAsked } from '#testing/chat/e2e/chat.test-util'

const where = { chatId, id: queuedRun.id, userId: owner }

/** The model's whole answer. */
const sure = Effect.sync(() => buildAnthropicAnswer('Sure.'))

/** The reply over the real units, `hold` run after each read, its mover's too, of a Run started. */
const layerHeldReplyTest = (hold: Effect.Effect<void>) =>
  ReplyToMessageUseCase.layerNoDeps.pipe(
    // Fresh, or it is the Cancel's own mover, memoised over the reads that hold nothing.
    Layer.provide(Layer.fresh(RunMover.layerNoDeps)),
    Layer.updateService(RunRepository, (runs) => ({
      ...runs,
      getOne: (where) =>
        runs
          .getOne(where)
          .pipe(Effect.tap((run) => (run.status === 'started' ? hold : Effect.void))),
    })),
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

/**
 * The Cancel, the ask and `replies` over Postgres, no limit bounding the user, `answer` the model.
 */
const layerCancelRunTest = (
  answer: Effect.Effect<Response>,
  replies = ReplyToMessageUseCase.layer,
) =>
  Layer.mergeAll(CancelRunUseCase.layer, AskMessageUseCase.layer, replies).pipe(
    Layer.provide([
      recordMessages(chatQueues).layer,
      ChatAssistant.layer({ replyModel: 'claude-sonnet-5-5', titleModel: 'claude-haiku-5-5' }).pipe(
        Layer.provide(layerAnthropicTest(() => answer)),
      ),
      Layer.succeed(ChatContextTokensLimit, 100_000),
      Layer.succeed(UserLlmUsageLimit, Option.none()),
      Layer.succeed(LlmUsageGlobalBudget, Option.none()),
      Layer.succeed(UserRunLimit, Option.none()),
    ]),
    Layer.provideMerge(
      Layer.mergeAll(ChatRepository.layer, MessageRepository.layer, RunRepository.layer),
    ),
    Layer.provideMerge(DatabaseClientTest),
  )

const cancel = Effect.gen(function* () {
  const cancels = yield* CancelRunUseCase
  return yield* cancels.cancel(where)
})

describe('CancelRunUseCase', () => {
  describe('cancel', () => {
    it.effect(
      'of a Run whose answer is being written lets the next ask in, and ends the answer, billed by what came of it and not stored',
      () => {
        const begun = Deferred.makeUnsafe<void>()
        const { start, texts } = buildAnthropicEvents(['Sure.'])
        // The answer waits once its text was read, so only the Cancel ends it.
        const held = Stream.unwrap(Deferred.succeed(begun, undefined).pipe(Effect.as(Stream.never)))
        const answer = Effect.sync(() => buildAnthropicStream([start, ...texts], held))
        return Effect.gen(function* () {
          const asks = yield* AskMessageUseCase
          const replies = yield* ReplyToMessageUseCase
          const db = yield* DatabaseClient
          yield* storeAsked
          const worker = yield* Effect.forkChild(Effect.flip(replies.reply(where)))
          yield* Deferred.await(begun)

          yield* cancel
          const next = yield* asks.ask({ id: chat.id, userId: owner }, 'And in Porto?')
          yield* TestClock.adjust('2 seconds')
          const late = yield* Fiber.join(worker)

          const kept = {
            messages: yield* db.select().from(messageTable),
            runs: yield* db.select().from(runTable),
            usages: yield* db.select().from(llmUsages),
          }
          assertSchemaEquals(RunFinishedError, late, new RunFinishedError({ id: queuedRun.id }))
          assert.sameMembers(
            Arr.map(kept.messages, ({ id }) => id),
            [firstMessage.id, next.id],
          )
          assert.sameDeepMembers(
            Arr.map(kept.runs, ({ id, status }) => ({ id, status })),
            [
              { id: queuedRun.id, status: 'cancelled' },
              { id: next.run.id, status: 'queued' },
            ],
          )
          assert.deepStrictEqual(
            Arr.map(kept.usages, (usage) =>
              Struct.pick(usage, ['cacheReadTokens', 'cacheWriteTokens', 'inputTokens', 'outcome']),
            ),
            [{ cacheReadTokens: 100, cacheWriteTokens: 20, inputTokens: 10, outcome: 'timeout' }],
          )
        }).pipe(Effect.provide(layerCancelRunTest(answer)))
      },
    )

    it.effect.each([
      { answer: sure, end: 'completed' },
      { answer: Effect.die('provider exploded'), end: 'failed' },
    ])(
      "between a late reply's read of its Run and its $end write keeps the Run cancelled, the reply dying and not stored",
      ({ answer }) => {
        const held = holdCall()
        return Effect.gen(function* () {
          const replies = yield* ReplyToMessageUseCase
          const db = yield* DatabaseClient
          yield* storeAsked

          const worker = yield* Effect.forkChild(Effect.exit(replies.reply(where)))
          yield* held.reached
          yield* cancel
          yield* held.release
          const late = yield* Fiber.join(worker)

          const kept = {
            messages: yield* db.select().from(messageTable),
            runs: yield* db.select().from(runTable),
          }
          assert.deepStrictEqual(
            Arr.map(kept.runs, ({ status }) => status),
            ['cancelled'],
          )
          assert.deepStrictEqual(
            Arr.map(kept.messages, ({ id }) => id),
            [firstMessage.id],
          )
          assert.isTrue(Exit.hasDies(late))
        }).pipe(Effect.provide(layerCancelRunTest(answer, layerHeldReplyTest(held.hold))))
      },
    )

    it.effect('of one Run twice at once succeeds once, the Run cancelled', () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        yield* storeAsked

        const cancels = yield* Effect.all([Effect.exit(cancel), Effect.exit(cancel)], {
          concurrency: 'unbounded',
        })

        const kept = yield* db.select().from(runTable)
        assert.lengthOf(Arr.filter(cancels, Exit.isSuccess), 1)
        assert.deepStrictEqual(
          Arr.map(kept, ({ status }) => status),
          ['cancelled'],
        )
      }).pipe(Effect.provide(layerCancelRunTest(sure))),
    )
  })
})
