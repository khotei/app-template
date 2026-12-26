import {
  Array as Arr,
  type DateTime,
  Effect,
  type Layer,
  Option,
  Predicate,
  Struct,
  UndefinedOr,
} from 'effect'
import { Spy } from 'effect/testing'

import { epoch, ranWith } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'
import type {
  ChatInsert,
  ChatKey,
  ChatRepository,
  ChatUpdate,
  ChatUpdateWhere,
  ChatWhere,
} from '#chat/infra/data/chat.repository'
import type {
  MessageInsert,
  MessageRepository,
  MessageWhere,
} from '#chat/infra/data/message.repository'
import type { RunInsert, RunOf, RunUpdate, RunUpdateWhere } from '#chat/infra/data/run.repository'

/** The `where` an update was handed, as a key a recorder keeps only when there was one. */
const keepWhere = <W>(where: W | undefined) => UndefinedOr.map(where, (given) => ({ where: given }))

/** A recorder's insert: runs `before`, then keeps each record it is handed and answers them. */
function recordInserts<I extends object>(before: Effect.Effect<void> = Effect.void) {
  const inserts = Spy.effect((_record: I) => Effect.void)
  return {
    insert: <G extends I | ReadonlyArray<I>>(given: G) =>
      before.pipe(
        Effect.andThen(
          Effect.forEach(Arr.ensure<I>(given), (record) => inserts(record), {
            concurrency: 1,
            discard: true,
          }),
        ),
        Effect.as(given),
      ),
    inserts: ranWith(inserts),
  }
}

/**
 * A recorder standing in for `ChatRepository`: its reads are `reads`; it keeps what each insert,
 * update and delete is handed, an insert answering it and an update the chat with `epoch` as its
 * `updatedAt`; a read left out dies on its first call.
 */
export function recordChatWrites(
  reads: Layer.PartialEffectful<Pick<ChatRepository['Service'], 'getOne' | 'select'>> = {},
) {
  const { insert, inserts } = recordInserts<ChatInsert>()
  const updates = Spy.effect(
    (_update: { readonly chat: Chat; readonly where?: ChatUpdateWhere }) => Effect.void,
  )
  const deletes = Spy.effect((_chat: ChatKey) => Effect.void)

  const updateOne = (chat: Chat, where?: ChatUpdateWhere) =>
    updates({ chat, ...keepWhere(where) }).pipe(Effect.as(new Chat({ ...chat, updatedAt: epoch })))

  const updateListed = (listed: Chat | ChatUpdate, where?: ChatUpdateWhere) =>
    Predicate.hasProperty(listed, 'chat')
      ? updateOne(listed.chat, listed.where)
      : updateOne(listed, where)

  function update(chat: Chat, where?: ChatUpdateWhere): Effect.Effect<Chat>
  function update(updates: ReadonlyArray<ChatUpdate>): Effect.Effect<ReadonlyArray<Chat>>
  function update(
    chats: ReadonlyArray<Chat>,
    where?: ChatUpdateWhere,
  ): Effect.Effect<ReadonlyArray<Chat>>
  function update(
    given: Chat | ReadonlyArray<Chat | ChatUpdate>,
    where?: ChatUpdateWhere,
  ): Effect.Effect<Chat | ReadonlyArray<Chat>> {
    return Predicate.hasProperty(given, 'id')
      ? updateOne(given, where)
      : Effect.forEach(given, (listed) => updateListed(listed, where), { concurrency: 1 })
  }

  return {
    deletes: ranWith(deletes),
    inserts,
    mock: {
      ...reads,
      delete: deletes,
      insert,
      update,
    },
    updates: ranWith(updates),
  }
}

/**
 * A recorder standing in for `ChatRepository`'s one-chat read: each read answers `found`, and it
 * keeps the where of each, so a case counts the reads a transaction holds.
 */
export function recordChatReads(found: Chat) {
  const getOne = Spy.effect((_where: ChatWhere) => Effect.succeed(found))
  return { mock: { getOne }, reads: ranWith(getOne) }
}

/** A stub of `ChatRepository`'s one-chat read: `read` answers it. */
export const stubChatRead = (read: Chat) => ({
  getOne: () => Effect.succeed(read),
})

/**
 * A stub of `MessageRepository`'s one-message read: `read` answers it, and a message by another
 * author than the where names dies, as no row is read as one.
 */
export const stubMessageRead = (
  read: (where: MessageWhere) => Effect.Effect<Message, MessageNotFoundError>,
) => ({
  getOne: <A extends Message['author'] = Message['author']>(where: MessageWhere<A>) => {
    const isAsked = (message: Message): message is Extract<Message, { readonly author: A }> =>
      Predicate.isUndefined(where.author) || message.author === where.author
    return read(where).pipe(
      Effect.filterOrElse(isAsked, () => Effect.die(new Error('read by another author'))),
    )
  },
})

/**
 * A recorder standing in for `MessageRepository`: its reads are `reads`; it keeps each message an
 * insert is handed, runs `before` first, and answers what it was handed; a read left out dies on
 * its first call.
 */
export function recordMessageWrites(
  reads: Layer.PartialEffectful<Pick<MessageRepository['Service'], 'getOne' | 'select'>> = {},
  { before }: { readonly before?: Effect.Effect<void> } = {},
) {
  const { insert, inserts } = recordInserts<MessageInsert>(before)
  return { inserts, mock: { ...reads, insert } }
}

/**
 * A recorder standing in for `RunRepository`'s writes: it keeps each Run an insert is handed, runs
 * `before` first, and answers it; it keeps each update once `guard`, which stands for the row that
 * meets its `where`, has passed it, and answers its Run with `writtenAt` as its `updatedAt`,
 * `epoch` unless a case gives one; a read dies on its first call.
 */
export function recordRunWrites({
  before,
  guard = () => Effect.void,
  writtenAt = epoch,
}: {
  readonly before?: Effect.Effect<void>
  readonly guard?: (where: RunUpdateWhere | undefined) => Effect.Effect<void>
  readonly writtenAt?: DateTime.Utc
} = {}) {
  const { insert, inserts } = recordInserts<RunInsert>(before)
  const updates = Spy.effect(
    (_update: { readonly run: Run; readonly where?: RunUpdateWhere }) => Effect.void,
  )

  const updateOne = <T extends Run>(run: T, where?: RunUpdateWhere) =>
    guard(where).pipe(
      Effect.andThen(updates({ run, ...keepWhere(where) })),
      Effect.andThen(Run.makeEffect({ ...run, updatedAt: writtenAt })),
      Effect.flatMap((written) =>
        Effect.fromOption(
          Option.liftPredicate(written, (moved) => Run.isAnyOf([Struct.get(run, 'status')])(moved)),
        ),
      ),
      Effect.orDie,
    )

  const updateListed = <T extends Run>(listed: RunUpdate<T> | T, where?: RunUpdateWhere) =>
    Predicate.hasProperty(listed, 'run')
      ? updateOne(listed.run, listed.where)
      : updateOne(listed, where)

  function update<T extends Run>(run: T, where?: RunUpdateWhere): Effect.Effect<RunOf<T>>
  function update<T extends ReadonlyArray<Run>>(updates: {
    readonly [K in keyof T]: RunUpdate<T[K]>
  }): Effect.Effect<ReadonlyArray<RunOf<T[number]>>>
  function update<T extends Run>(
    runs: ReadonlyArray<T>,
    where?: RunUpdateWhere,
  ): Effect.Effect<ReadonlyArray<RunOf<T>>>
  function update<T extends Run>(
    given: ReadonlyArray<RunUpdate<T> | T> | T,
    where?: RunUpdateWhere,
  ): Effect.Effect<ReadonlyArray<RunOf<T>> | RunOf<T>> {
    return Predicate.hasProperty(given, 'id')
      ? updateOne(given, where)
      : Effect.forEach(given, (listed) => updateListed(listed, where), { concurrency: 1 })
  }

  return { inserts, mock: { insert, update }, updates: ranWith(updates) }
}
