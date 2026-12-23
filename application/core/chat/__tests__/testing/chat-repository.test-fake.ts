import { Array as Arr, Effect, type Layer, Ref, Struct } from 'effect'

import { epoch } from '@app-template/packages/testing'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { MessageFields } from '#chat/domain/message/message-factory'
import type { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { RunFields } from '#chat/domain/run/run-factory'
import { type QueuedRun, Run } from '#chat/domain/run/run.model'
import type {
  ChatFields,
  ChatRepository,
  ChatSet,
  ChatWhere,
} from '#chat/infra/data/chat.repository'
import type { MessageRepository } from '#chat/infra/data/message.repository'
import type { RunRepository, RunUpdateWhere } from '#chat/infra/data/run.repository'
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
  const inserts = Ref.makeUnsafe<ReadonlyArray<ChatFields>>([])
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
      insert: (fields: ChatFields) =>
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
 * insert is handed, runs `before` first, and answers the fields with the id and time of a user's
 * `user` and an assistant's `assistant`; a read left out dies on its first call.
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
  const inserts = Ref.makeUnsafe<ReadonlyArray<MessageFields>>([])
  return {
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      insert: <F extends MessageFields>(fields: F) =>
        before.pipe(
          Effect.andThen(Ref.update(inserts, (all) => Arr.append(all, fields))),
          Effect.as({
            ...fields,
            ...Struct.pick({ assistant, user }[fields.author], ['createdAt', 'id']),
          }),
        ),
    },
  }
}

/**
 * A recorder standing in for `RunRepository`: its reads are `reads`; it keeps what each insert
 * and update is handed, an insert answering `inserted` and an update the Run it was handed, at
 * `epoch`, the `TestClock`'s now, as its `updatedAt`; a read left out dies on its first call.
 */
export function recordRunWrites(
  reads: Layer.PartialEffectful<Pick<RunRepository['Service'], 'count' | 'getOne'>> = {},
  { inserted = queuedRun }: { readonly inserted?: QueuedRun } = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<RunFields>>([])
  const updates = Ref.makeUnsafe<
    ReadonlyArray<{ readonly set: Run; readonly where: RunUpdateWhere }>
  >([])
  return {
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      insert: (fields: RunFields) =>
        Ref.update(inserts, (all) => Arr.append(all, fields)).pipe(Effect.as(inserted)),
      update: (set: Run, where: RunUpdateWhere) =>
        Ref.update(updates, (all) => Arr.append(all, { set, where })).pipe(
          Effect.andThen(Run.makeEffect({ ...set, updatedAt: epoch })),
          Effect.orDie,
        ),
    },
    updates: Ref.get(updates),
  }
}
