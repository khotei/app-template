import { Data, Match, Schema, type Types } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'
import { SchemaField, SchemaUnion } from '@app-template/packages/schema'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId } from '#chat/domain/message/message.util'
import { RunId } from '#chat/domain/run/run.util'

/** Why a Run failed: the full text of what ended it, for operators; no wire shape holds it. */
export const RunFailure = Schema.Struct({ cause: Schema.String })
export type RunFailure = typeof RunFailure.Type

/**
 * What a Run's reply cost: the model that answered, the tokens of its prompt (`promptTokens`, of which
 * the cache served `cacheReadTokens` and stored `cacheWriteTokens`) and of its text.
 */
export const RunUsage = Schema.Struct({
  cacheReadTokens: Schema.Natural,
  cacheWriteTokens: Schema.Natural,
  model: Schema.String,
  outputTokens: Schema.Natural,
  promptTokens: Schema.Natural,
})
export type RunUsage = typeof RunUsage.Type

export class RunNotFoundError extends Schema.TaggedError<RunNotFoundError>()(
  'RunNotFoundError',
  {
    where: Schema.Union([
      Schema.Struct({ id: RunId }),
      Schema.Struct({ userMessageId: MessageId }),
    ]),
  },
  { httpApiStatus: 404 },
) {
  override get message() {
    return Match.value(this.where).pipe(
      Match.when({ id: Match.defined }, ({ id }) => `no Run ${id}`),
      Match.when(
        { userMessageId: Match.defined },
        ({ userMessageId }) => `no active Run for message ${userMessageId}`,
      ),
      Match.exhaustive,
    )
  }
}

export class RunStartedError extends Data.TaggedError('RunStartedError')<{ readonly id: RunId }> {
  override get message() {
    return `Run ${this.id} was started by a worker that stopped before it ended`
  }
}

/** An ask refused: the chat's newest Run, `id`, is queued or started. */
export class RunActiveError extends Schema.TaggedError<RunActiveError>()(
  'RunActiveError',
  { id: RunId },
  { httpApiStatus: 409 },
) {}

export class RunNotRetryableError extends Schema.TaggedError<RunNotRetryableError>()(
  'RunNotRetryableError',
  {},
  { httpApiStatus: 409 },
) {}

const runFields = {
  chatId: ChatId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(RunId),
  updatedAt: Model.DateTimeUpdateFromDate,
  /** The owner of the Run's chat. */
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  userMessageId: MessageId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
}

/**
 * Every column of `runs`: each status's variant spreads them and narrows those its status fills;
 * of the three below, a column its status does not fill stays always none.
 */
const baseRunFields = {
  ...runFields,
  /** The reply's id, once a Run is completed. */
  assistantMessageId: SchemaField.Never,
  /** Why a Run failed, once it has. */
  failure: SchemaField.Never,
  /** What the reply cost, once a Run is completed. */
  usage: SchemaField.Never,
}

/**
 * The work of answering one user message, as `runs` holds it: `userMessageId` names the message
 * it answers. A retry is a new Run of the same message. Each status is a variant of the same
 * columns, filling only its own; no json variant holds `failure` or `usage`, so the provider's
 * text and the reply's cost never reach the wire.
 */
export class QueuedRun extends Model.Class<QueuedRun>('QueuedRun')({
  ...baseRunFields,
  status: Schema.tag('queued'),
}) {}
export class StartedRun extends Model.Class<StartedRun>('StartedRun')({
  ...baseRunFields,
  status: Schema.tag('started'),
}) {}
export class CompletedRun extends Model.Class<CompletedRun>('CompletedRun')({
  ...baseRunFields,
  assistantMessageId: MessageId,
  status: Schema.tag('completed'),
  usage: RunUsage.pipe(Model.Sensitive),
}) {}
export class FailedRun extends Model.Class<FailedRun>('FailedRun')({
  ...baseRunFields,
  failure: RunFailure.pipe(Model.Sensitive),
  status: Schema.tag('failed'),
}) {}

export const Run = Model.Union([QueuedRun, StartedRun, CompletedRun, FailedRun]).pipe(
  SchemaUnion.toTagged('status'),
)
export type Run = typeof Run.Type

/**
 * What a new Run of the status `S` is made of: its variant's insert fields but those minted
 * there, its status a literal, so the insert answers that variant.
 */
export type RunFields<S extends Run['status'] = Run['status']> = {
  readonly [K in S]: Types.Simplify<
    Omit<
      (typeof Run.cases)[K]['insert']['~type.make.in'],
      'createdAt' | 'id' | 'status' | 'updatedAt'
    > &
      Pick<(typeof Run.cases)[K]['Type'], 'status'>
  >
}[S]

/** A Run still in flight: `queued` until a worker starts it, `started` while it works. */
export const ActiveRun = Model.Union([QueuedRun, StartedRun]).pipe(SchemaUnion.toTagged('status'))
export type ActiveRun = typeof ActiveRun.Type

/** The statuses of a Run still in flight, as a read's where names them. */
export const activeRunStatuses = ActiveRun.discriminants
