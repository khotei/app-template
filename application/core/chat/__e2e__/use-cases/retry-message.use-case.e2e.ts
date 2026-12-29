import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option } from 'effect'
import { SqlError } from 'effect/sql'
import { TestClock } from 'effect/testing'

import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import { DatabaseClient, runs as runTable } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'
import { chat, overdueAt, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { storeAsked } from '#testing/chat/e2e/chat.test-util'

/** The retry over Postgres, no limit bounding the user, a case sending no event. */
const RetryMessageTest = RetryMessageUseCase.layer.pipe(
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

describe('RetryMessageUseCase', () => {
  describe('retry', () => {
    it.effect(
      'of a chat whose Run is overdue, its new Run refused by Postgres, dies, leaving that Run queued',
      () =>
        Effect.gen(function* () {
          const retries = yield* RetryMessageUseCase
          const db = yield* DatabaseClient
          yield* storeAsked
          // The new Run is the last write of a retry; NOT VALID, as the row of the old one is queued.
          yield* db.execute(
            `ALTER TABLE runs ADD CONSTRAINT refuse_run CHECK (status <> 'queued') NOT VALID`,
          )
          yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

          const defect = yield* retries
            .retry({ id: chat.id, userId: owner })
            .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          const kept = yield* db.select().from(runTable)
          assert(SqlError.isSqlError(defect))
          assert.strictEqual(defect.reason._tag, 'ConstraintError')
          assert.include(String(defect.reason.cause), 'refuse_run')
          assert.deepStrictEqual(
            Arr.map(kept, ({ id, status }) => ({ id, status })),
            [{ id: queuedRun.id, status: 'queued' }],
          )
        }).pipe(Effect.provide(RetryMessageTest)),
    )
  })
})
