import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option, Result } from 'effect'
import { SqlError } from 'effect/sql'

import { chatId, firstMessage, owner, queuedRun } from '@app-template/domain/chat/testing'

import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { ReplyRunFlow } from '#chat/services/reply-run-flow'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { DatabaseClient, llmUsages, messages as messageTable } from '#data'
import { DatabaseClientTest } from '#data/testing/e2e'
import { buildAnthropicAnswer, layerAnthropicTest } from '#llm/testing'
import { storeAsked } from '#testing/chat/e2e/chat.test-util'

/**
 * The reply over Postgres and the chat's own assistant, the language model answering "Sure." to
 * every request. Its 135 tokens pass 0.8 of a context's limit of 150, so a reply compacts its
 * chat's context.
 */
const ReplyToMessageTest = ReplyToMessageUseCase.layer.pipe(
  Layer.provide([
    ChatAssistant.layer({ replyModel: 'claude-sonnet-5-5', titleModel: 'claude-haiku-5-5' }).pipe(
      Layer.provide(layerAnthropicTest(() => Effect.sync(() => buildAnthropicAnswer('Sure.')))),
    ),
    Layer.succeed(ChatContextTokensLimit, 150),
  ]),
  Layer.provideMerge(ReplyRunFlow.layer),
  Layer.provideMerge(
    Layer.mergeAll(ChatRepository.layer, MessageRepository.layer, RunRepository.layer),
  ),
  Layer.provideMerge(DatabaseClientTest),
)

const reply = Effect.gen(function* () {
  const flow = yield* ReplyRunFlow
  const replies = yield* ReplyToMessageUseCase
  const where = { chatId, id: queuedRun.id, userId: owner }
  return yield* flow.withHandle(where, (run) => replies.reply(run))
})

describe('ReplyToMessageUseCase', () => {
  describe('reply', () => {
    it.effect(
      'whose completed Run Postgres refuses keeps no reply and no compaction of the context, ends the Run failed and stays billed',
      () =>
        Effect.gen(function* () {
          const db = yield* DatabaseClient
          const chats = yield* ChatRepository
          yield* storeAsked
          // The Run's completion is the last write of a reply, after the compaction and the
          // message.
          yield* db.execute(
            `ALTER TABLE runs ADD CONSTRAINT refuse_completed CHECK (status <> 'completed')`,
          )

          const defect = yield* reply.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

          const kept = yield* chats.getOne({ id: chatId, userId: owner })
          const messages = yield* db.select().from(messageTable)
          const usages = yield* db.select().from(llmUsages)
          assert(SqlError.isSqlError(defect))
          assert.strictEqual(defect.reason._tag, 'ConstraintError')
          assert.include(String(defect.reason.cause), 'refuse_completed')
          assert.deepStrictEqual(
            Arr.map(messages, ({ id }) => id),
            [firstMessage.id],
          )
          assert.deepStrictEqual(kept.compacted, Option.none())
          assert.deepStrictEqual(
            Option.map(kept.run, ({ status }) => status),
            Option.some('failed'),
          )
          assert.sameMembers(
            Arr.map(usages, ({ purpose }) => purpose),
            ['reply', 'summary'],
          )
        }).pipe(Effect.provide(ReplyToMessageTest)),
    )

    it.effect('of one message delivered twice at once bills its user for one reply', () =>
      Effect.gen(function* () {
        const db = yield* DatabaseClient
        yield* storeAsked

        yield* Effect.all([Effect.exit(reply), Effect.exit(reply)], { concurrency: 'unbounded' })

        const usages = yield* db.select().from(llmUsages)
        assert.deepStrictEqual(
          Arr.filterMap(usages, ({ purpose, userId }) =>
            purpose === 'reply' ? Result.succeed(userId) : Result.failVoid,
          ),
          [owner],
        )
      }).pipe(Effect.provide(ReplyToMessageTest)),
    )
  })
})
