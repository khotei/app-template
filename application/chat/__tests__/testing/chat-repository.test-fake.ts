import { Array as Arr, Effect, type Layer, Ref, type Schema } from 'effect'

import type {
  ChatColumns,
  ChatEntitySet,
  ChatEntityWhere,
  ChatRepository,
  MessageColumns,
  MessageRepository,
  RunColumns,
  RunEntitySet,
  RunEntityWhere,
  RunRepository,
} from '@app-template/kernel/data'
import { SchemaCodec } from '@app-template/packages/schema'

/** A read that finds `value`, as the row of `model` a repository's `selectOne` returns. */
export const rowOf =
  <Model extends Schema.Constraint>(model: Model) =>
  (value: Model['Type']) =>
  () =>
    SchemaCodec.encode(model)(value).pipe(Effect.asSome)

/**
 * A `ChatRepository` mock whose reads are `reads`, keeping the row of each insert, the set and
 * where of each update and the where of each delete; a read left out dies on its first call.
 */
export function recordChatWrites(
  reads: Layer.PartialEffectful<Pick<ChatRepository['Service'], 'selectOne' | 'selectMany'>> = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<ChatColumns>>([])
  const updates = Ref.makeUnsafe<
    ReadonlyArray<{ readonly set: ChatEntitySet; readonly where: ChatEntityWhere }>
  >([])
  const deletes = Ref.makeUnsafe<ReadonlyArray<ChatEntityWhere>>([])
  return {
    inserts: Ref.get(inserts),
    updates: Ref.get(updates),
    deletes: Ref.get(deletes),
    mock: {
      ...reads,
      insert: (row: ChatColumns) => Ref.update(inserts, (all) => Arr.append(all, row)),
      update: (set: ChatEntitySet, where: ChatEntityWhere) =>
        Ref.update(updates, (all) => Arr.append(all, { set, where })),
      delete: (where: ChatEntityWhere) => Ref.update(deletes, (all) => Arr.append(all, where)),
    },
  }
}

/**
 * A `MessageRepository` mock whose reads are `reads`, keeping the row of each insert; a read left
 * out dies on its first call.
 */
export function recordMessageWrites(
  reads: Layer.PartialEffectful<
    Pick<MessageRepository['Service'], 'selectOne' | 'selectMany'>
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
 * A `RunRepository` mock whose reads are `reads`, keeping the row of each insert and the set and
 * where of each update; a read left out dies on its first call.
 */
export function recordRunWrites(
  reads: Layer.PartialEffectful<Pick<RunRepository['Service'], 'selectOne'>> = {},
) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<RunColumns>>([])
  const updates = Ref.makeUnsafe<
    ReadonlyArray<{ readonly set: RunEntitySet; readonly where: RunEntityWhere }>
  >([])
  return {
    inserts: Ref.get(inserts),
    updates: Ref.get(updates),
    mock: {
      ...reads,
      insert: (row: RunColumns) => Ref.update(inserts, (all) => Arr.append(all, row)),
      update: (set: RunEntitySet, where: RunEntityWhere) =>
        Ref.update(updates, (all) => Arr.append(all, { set, where })),
    },
  }
}
