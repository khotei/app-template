import { DateTime, Effect } from 'effect'

import { DatabaseClient, users } from '@app-template/kernel/data'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { chat, firstMessage, owner, queuedRun } from '#testing/chat/chat.test-fixture'

/** A helper: `firstMessage` stored in its chat, its Run queued. */
export const storeAsked = Effect.gen(function* () {
  const db = yield* DatabaseClient
  const chats = yield* ChatRepository
  const messages = yield* MessageRepository
  const runs = yield* RunRepository
  yield* db.insert(users).values({ createdAt: DateTime.toDateUtc(chat.createdAt), id: owner })
  yield* chats.insert(chat)
  yield* messages.insert(firstMessage)
  yield* runs.insert(queuedRun)
})
