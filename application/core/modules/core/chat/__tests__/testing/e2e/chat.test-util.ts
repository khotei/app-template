import { DateTime, Effect } from 'effect'

import { chat, chatId, firstMessage, owner, queuedRun } from '@app-template/domain/chat/testing'

import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ReplyRunFlow } from '#chat/services/reply-run-flow'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { DatabaseClient, users } from '#data'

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

/** A helper: the event of `queuedRun` handled as its queue's handler does, the reply as its work. */
export const handleAsked = Effect.gen(function* () {
  const flow = yield* ReplyRunFlow
  const replies = yield* ReplyToMessageUseCase
  const where = { chatId, id: queuedRun.id, userId: owner }
  yield* flow.withHandle(where, (run) => replies.reply(run))
})
