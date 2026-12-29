import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option } from 'effect'
import { SqlError } from 'effect/sql'
import { TestClock } from 'effect/testing'

import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import { DatabaseClient, messages, runs as runTable, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'
import { chat, firstMessage, overdueAt, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { storeAsked } from '#testing/chat/e2e/chat.test-util'

/** The ask over Postgres, no limit bounding the user, a case sending no event. */
const AskMessageTest = AskMessageUseCase.layer.pipe(
  Layer.provide([
    layerMessageQueueTest(chatQueues, () => Effect.die(new Error('the case sends no event'))),
    Layer.succeed(UserLlmUsageLimit, Option.none()),
    Layer.succeed(LlmUsageGlobalBudget, Option.none()),
    Layer.succeed(UserRunLimit, Option.none()),
  ]),
  Layer.provideMerge(
    Layer.mergeAll(ChatRepository.layer, MessageRepository.layer, RunRepository.layer),
  ),
  Layer.provideMerge(DatabaseClientTest),
)

describe('AskMessageUseCase', () => {
  describe('ask', () => {
    it.effect('whose Run Postgres refuses dies, keeping no message', () =>
      Effect.gen(function* () {
        const asks = yield* AskMessageUseCase
        const chats = yield* ChatRepository
        const db = yield* DatabaseClient
        yield* db.insert(users).values({ createdAt: DateTime.toDateUtc(chat.createdAt), id: owner })
        yield* chats.insert(chat)
        // The Run is the last write of an ask, after its message.
        yield* db.execute(`ALTER TABLE runs ADD CONSTRAINT refuse_run CHECK (status <> 'queued')`)

        const defect = yield* asks
          .ask({ id: chat.id, userId: owner }, firstMessage.text)
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert(SqlError.isSqlError(defect))
        assert.strictEqual(defect.reason._tag, 'ConstraintError')
        assert.include(String(defect.reason.cause), 'refuse_run')
        assert.deepStrictEqual(yield* db.select().from(messages), [])
      }).pipe(Effect.provide(AskMessageTest)),
    )

    it.effect(
      'in a chat whose Run is overdue, its new Run refused by Postgres, dies, leaving that Run queued and keeping no new message',
      () =>
        Effect.gen(function* () {
          const asks = yield* AskMessageUseCase
          const db = yield* DatabaseClient
          yield* storeAsked
          // The new Run is the last write of an ask; NOT VALID, as the row of the old one is queued.
          yield* db.execute(
            `ALTER TABLE runs ADD CONSTRAINT refuse_run CHECK (status <> 'queued') NOT VALID`,
          )
          yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

          const defect = yield* asks
            .ask({ id: chat.id, userId: owner }, 'And in Porto?')
            .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          const kept = {
            messages: yield* db.select().from(messages),
            runs: yield* db.select().from(runTable),
          }
          assert(SqlError.isSqlError(defect))
          assert.strictEqual(defect.reason._tag, 'ConstraintError')
          assert.include(String(defect.reason.cause), 'refuse_run')
          assert.deepStrictEqual(
            {
              messages: Arr.map(kept.messages, ({ id }) => id),
              runs: Arr.map(kept.runs, ({ id, status }) => ({ id, status })),
            },
            { messages: [firstMessage.id], runs: [{ id: queuedRun.id, status: 'queued' }] },
          )
        }).pipe(Effect.provide(AskMessageTest)),
    )
  })
})
