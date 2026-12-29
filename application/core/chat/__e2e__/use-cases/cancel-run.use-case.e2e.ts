import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Deferred, Effect, Exit, Fiber, Layer, Option, Schema } from 'effect'
import { TestClock } from 'effect/testing'

import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import {
  DatabaseClient,
  EntityOrder,
  messages as messageTable,
  runs as runTable,
} from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { buildAnthropicAnswer, layerAnthropicTest } from '@app-template/kernel/llm/testing'
import { recordMessages } from '@app-template/packages/aws/queue/testing'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { Run } from '#chat/domain/run/run.model'
import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { CancelRunUseCase } from '#chat/use-cases/cancel-run.use-case'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'
import { chat, chatId, firstMessage, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { storeAsked } from '#testing/chat/e2e/chat.test-util'

const where = { chatId, id: queuedRun.id, userId: owner }

/** The Cancel, the ask and the reply over Postgres, no limit bounding the user, `answer` the model. */
const layerCancelRunTest = (answer: Effect.Effect<void>) =>
  Layer.mergeAll(CancelRunUseCase.layer, AskMessageUseCase.layer, ReplyToMessageUseCase.layer).pipe(
    Layer.provide([
      recordMessages(chatQueues).layer,
      ChatAssistant.layer({ replyModel: 'claude-sonnet-5-5', titleModel: 'claude-haiku-5-5' }).pipe(
        Layer.provide(layerAnthropicTest(() => Effect.as(answer, buildAnthropicAnswer('Sure.')))),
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
      'of a Run whose answer is being written lets the next ask in, and the late reply is not stored',
      () => {
        const asked = Deferred.makeUnsafe<void>()
        const answered = Deferred.makeUnsafe<void>()
        const answer = Deferred.succeed(asked, undefined).pipe(
          Effect.andThen(Deferred.await(answered)),
        )
        return Effect.gen(function* () {
          const asks = yield* AskMessageUseCase
          const replies = yield* ReplyToMessageUseCase
          const db = yield* DatabaseClient
          yield* storeAsked
          const worker = yield* Effect.forkChild(Effect.exit(replies.reply(where)))
          yield* Deferred.await(asked)

          yield* cancel
          const next = yield* asks.ask({ id: chat.id, userId: owner }, 'And in Porto?')
          yield* Deferred.succeed(answered, undefined)
          const late = yield* Fiber.join(worker)

          const kept = {
            messages: yield* db.select().from(messageTable),
            runs: yield* db.select().from(runTable),
          }
          assert.isTrue(Exit.hasDies(late))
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
        }).pipe(Effect.provide(layerCancelRunTest(answer)))
      },
    )

    it.effect('then an ask by a clock behind leaves the chat reading its active Run', () =>
      Effect.gen(function* () {
        const asks = yield* AskMessageUseCase
        const chats = yield* ChatRepository
        const messages = yield* MessageRepository
        yield* storeAsked
        yield* cancel
        yield* TestClock.setTime(-500)

        const next = yield* asks.ask({ id: chat.id, userId: owner }, 'And in Porto?')

        const { run } = yield* chats.getOne({ id: chat.id, userId: owner })
        const listed = yield* messages.select(
          { chatId, userId: owner },
          { orderBy: EntityOrder.earliest },
        )
        assertSchemaEquals(Schema.Option(Run), run, Option.some(next.run))
        assert.deepStrictEqual(
          Arr.map(listed, ({ id }) => id),
          [firstMessage.id, next.id],
        )
      }).pipe(Effect.provide(layerCancelRunTest(Effect.void))),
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
      }).pipe(Effect.provide(layerCancelRunTest(Effect.void))),
    )
  })
})
