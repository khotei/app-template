import { Array as Arr, Effect, type Layer, Ref } from 'effect'

import { epoch } from '@app-template/packages/testing'

import type { Chat } from '#chat/domain/chat/chat.model'
import type {
  AssistantMessageFields,
  UserMessageFields,
} from '#chat/domain/message/message-factory'
import type { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { QueuedRunFields, RunMove } from '#chat/domain/run/run-factory'
import type { QueuedRun } from '#chat/domain/run/run.model'
import type { ChatRepository, ChatSet, ChatWhere } from '#chat/infra/data/chat.repository'
import type { MessageRepository } from '#chat/infra/data/message.repository'
import type { RunRepository } from '#chat/infra/data/run.repository'
import {
  chat,
  firstMessageStored,
  queuedRun,
  sureMessageStored,
} from '#testing/chat/chat.test-fixture'

/**
 * A recorder standing in for `ChatRepository`: its reads are `reads`; it keeps what each insert,
 * update and delete is handed, an insert answering `inserted` and an update `epoch`, the
 * `TestClock`'s now, as its `updatedAt`; a read left out dies on its first call.
 */
export function recordChatWrites(
  reads: Layer.PartialEffectful<Pick<ChatRepository['Service'], 'getOne' | 'selectMany'>> = {},
  { inserted = chat }: { readonly inserted?: Chat } = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<Pick<Chat, 'userId'>>>([])
  const updates = Ref.makeUnsafe<
    ReadonlyArray<{ readonly set: ChatSet; readonly where: ChatWhere }>
  >([])
  const deletes = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
  return {
    deletes: Ref.get(deletes),
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      delete: (where: ChatWhere) => Ref.update(deletes, (all) => Arr.append(all, where)),
      insert: (fields: Pick<Chat, 'userId'>) =>
        Ref.update(inserts, (all) => Arr.append(all, fields)).pipe(Effect.as(inserted)),
      update: (set: ChatSet, where: ChatWhere) =>
        Ref.update(updates, (all) => Arr.append(all, { set, where })).pipe(
          Effect.as({ updatedAt: epoch }),
        ),
    },
    updates: Ref.get(updates),
  }
}

/**
 * A recorder standing in for `ChatRepository`'s one-chat read: each read answers `found`, and it
 * keeps the where of each, so a case counts the reads a transaction holds.
 */
export function recordChatReads(found: Chat) {
  const reads = Ref.makeUnsafe<ReadonlyArray<ChatWhere>>([])
  return {
    mock: {
      getOne: (where: ChatWhere) =>
        Ref.update(reads, (all) => Arr.append(all, where)).pipe(Effect.as(found)),
    },
    reads: Ref.get(reads),
  }
}

/**
 * A recorder standing in for `MessageRepository`: its reads are `reads`; it keeps what each
 * insert is handed, runs `before` first, and answers a user's `user` and an assistant's
 * `assistant`; a read left out dies on its first call.
 */
export function recordMessageWrites(
  reads: Layer.PartialEffectful<Pick<MessageRepository['Service'], 'getOne' | 'selectMany'>> = {},
  {
    assistant = sureMessageStored,
    before = Effect.void,
    user = firstMessageStored,
  }: {
    readonly assistant?: Omit<AssistantMessage, 'run'>
    readonly before?: Effect.Effect<void>
    readonly user?: Omit<UserMessage, 'run'>
  } = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<AssistantMessageFields | UserMessageFields>>([])
  function insert(fields: UserMessageFields): Effect.Effect<Omit<UserMessage, 'run'>>
  function insert(fields: AssistantMessageFields): Effect.Effect<Omit<AssistantMessage, 'run'>>
  function insert(
    fields: AssistantMessageFields | UserMessageFields,
  ): Effect.Effect<Omit<AssistantMessage, 'run'> | Omit<UserMessage, 'run'>> {
    return before.pipe(
      Effect.andThen(Ref.update(inserts, (all) => Arr.append(all, fields))),
      Effect.as(fields.author === 'user' ? user : assistant),
    )
  }
  return { inserts: Ref.get(inserts), mock: { ...reads, insert } }
}

/**
 * A recorder standing in for `RunRepository`: its reads are `reads`; it keeps what each insert
 * and move is handed, an insert answering `inserted` and a move its `to` as handed, its
 * `updatedAt` the `TestClock`'s now as the fixtures hold it; a read left out dies on its first call.
 */
export function recordRunWrites(
  reads: Layer.PartialEffectful<
    Pick<RunRepository['Service'], 'count' | 'getActive' | 'getOne'>
  > = {},
  { inserted = queuedRun }: { readonly inserted?: QueuedRun } = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<QueuedRunFields>>([])
  const moves = Ref.makeUnsafe<ReadonlyArray<RunMove>>([])
  return {
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      insert: (fields: QueuedRunFields) =>
        Ref.update(inserts, (all) => Arr.append(all, fields)).pipe(Effect.as(inserted)),
      move: (move: RunMove) =>
        Ref.update(moves, (all) => Arr.append(all, move)).pipe(Effect.as(move.to)),
    },
    moves: Ref.get(moves),
  }
}
