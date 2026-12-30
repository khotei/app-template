import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'
import { SqlError } from 'effect/sql'

import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import { layerMessageQueueTest } from '@app-template/core-packages/aws/queue/testing'
import { chat, firstMessage, owner } from '@app-template/domain/chat/testing'
import { DatabaseClient, messages, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'

/** The ask over Postgres, no limit bounding the user, a case sending no event. */
const AskMessageTest = AskMessageUseCase.layer.pipe(
  Layer.provide([
    layerMessageQueueTest(chatQueues, () => Effect.die(new Error('the case sends no event'))),
    Layer.succeed(UserLlmUsageLimit, Option.none()),
    Layer.succeed(LlmUsageGlobalBudget, Option.none()),
    Layer.succeed(UserRunLimit, Option.none()),
  ]),
  Layer.provideMerge(ChatRepository.layer),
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
  })
})
