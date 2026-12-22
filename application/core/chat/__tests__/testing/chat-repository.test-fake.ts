import { Array as Arr, type Layer, Ref } from 'effect'

import type { ChatColumns, MessageColumns, RunColumns } from '@app-template/kernel/data'

import type { ChatEntitySet, ChatEntityWhere } from '#chat/infra/data/chat.entity'
import type { ChatRepository } from '#chat/infra/data/chat.repository'
import type { MessageRepository } from '#chat/infra/data/message.repository'
import type { RunEntitySet, RunEntityWhere } from '#chat/infra/data/run.entity'
import type { RunRepository } from '#chat/infra/data/run.repository'

/**
 * A recorder standing in for `ChatRepository`: its reads are `reads`, and it keeps the row of each
 * insert, the set and where of each update and the where of each delete; a read left out dies on
 * its first call.
 */
export function recordChatWrites(
  reads: Layer.PartialEffectful<Pick<ChatRepository['Service'], 'selectMany' | 'selectOne'>> = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<ChatColumns>>([])
  const updates = Ref.makeUnsafe<
    ReadonlyArray<{ readonly set: ChatEntitySet; readonly where: ChatEntityWhere }>
  >([])
  const deletes = Ref.makeUnsafe<ReadonlyArray<ChatEntityWhere>>([])
  return {
    deletes: Ref.get(deletes),
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      delete: (where: ChatEntityWhere) => Ref.update(deletes, (all) => Arr.append(all, where)),
      insert: (row: ChatColumns) => Ref.update(inserts, (all) => Arr.append(all, row)),
      update: (set: ChatEntitySet, where: ChatEntityWhere) =>
        Ref.update(updates, (all) => Arr.append(all, { set, where })),
    },
    updates: Ref.get(updates),
  }
}

/**
 * A recorder standing in for `MessageRepository`: its reads are `reads`, and it keeps the row of
 * each insert; a read left out dies on its first call.
 */
export function recordMessageWrites(
  reads: Layer.PartialEffectful<
    Pick<MessageRepository['Service'], 'selectMany' | 'selectOne'>
  > = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<MessageColumns>>([])
  return {
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      insert: (row: MessageColumns) => Ref.update(inserts, (all) => Arr.append(all, row)),
    },
  }
}

/**
 * A recorder standing in for `RunRepository`: its reads are `reads`, and it keeps the row of each
 * insert and the set and where of each update; a read left out dies on its first call.
 */
export function recordRunWrites(
  reads: Layer.PartialEffectful<Pick<RunRepository['Service'], 'count' | 'selectOne'>> = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<RunColumns>>([])
  const updates = Ref.makeUnsafe<
    ReadonlyArray<{ readonly set: RunEntitySet; readonly where: RunEntityWhere }>
  >([])
  return {
    inserts: Ref.get(inserts),
    mock: {
      ...reads,
      insert: (row: RunColumns) => Ref.update(inserts, (all) => Arr.append(all, row)),
      update: (set: RunEntitySet, where: RunEntityWhere) =>
        Ref.update(updates, (all) => Arr.append(all, { set, where })),
    },
    updates: Ref.get(updates),
  }
}
