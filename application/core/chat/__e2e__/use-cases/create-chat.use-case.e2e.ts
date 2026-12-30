import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Layer, Option } from 'effect'
import { SqlError } from 'effect/sql'

import { LlmUsageGlobalBudget, UserLlmUsageLimit } from '@app-template/application/usage'
import { layerMessageQueueTest } from '@app-template/core-packages/aws/queue/testing'
import { chat, firstMessage, owner } from '@app-template/domain/chat/testing'
import { chats, DatabaseClient, messages, users } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'

import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { CreateChatUseCase } from '#chat/use-cases/create-chat.use-case'
import { chatQueues } from '#testing/chat/chat-queue.test-fake'

/** The create over Postgres, no limit bounding the user, a case sending no event. */
const CreateChatTest = CreateChatUseCase.layer.pipe(
  Layer.provide([
    layerMessageQueueTest(chatQueues, () => Effect.die(new Error('the case sends no event'))),
    Layer.succeed(UserLlmUsageLimit, Option.none()),
    Layer.succeed(LlmUsageGlobalBudget, Option.none()),
    Layer.succeed(UserRunLimit, Option.none()),
  ]),
  Layer.provideMerge(DatabaseClientTest),
)

describe('CreateChatUseCase', () => {
  describe('create', () => {
    it.effect('whose Run Postgres refuses dies, keeping no chat and no message', () =>
      Effect.gen(function* () {
        const creations = yield* CreateChatUseCase
        const db = yield* DatabaseClient
        yield* db.insert(users).values({ createdAt: DateTime.toDateUtc(chat.createdAt), id: owner })
        // The Run is the last write of a create, after its chat and its message.
        yield* db.execute(`ALTER TABLE runs ADD CONSTRAINT refuse_run CHECK (status <> 'queued')`)

        const defect = yield* creations
          .create({ title: Option.none(), userId: owner }, firstMessage.text)
          .pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert(SqlError.isSqlError(defect))
        assert.strictEqual(defect.reason._tag, 'ConstraintError')
        assert.include(String(defect.reason.cause), 'refuse_run')
        assert.deepStrictEqual(
          { chats: yield* db.select().from(chats), messages: yield* db.select().from(messages) },
          { chats: [], messages: [] },
        )
      }).pipe(Effect.provide(CreateChatTest)),
    )
  })
})
