import { Data, Effect, Schema, type Types } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/model'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId } from '#chat/domain/message.util'
import { RunId } from '#chat/domain/run.util'

/** `queued` until a worker starts it, `generating` while it works, `done` or `failed` at its end. */
export const RunStatus = Schema.Literals(['queued', 'generating', 'done', 'failed'])
export type RunStatus = typeof RunStatus.Type

/** Why a Run failed: the full text of what ended it, for operators; no wire shape holds it. */
export const RunFailure = Schema.Struct({ cause: Schema.String })
export type RunFailure = typeof RunFailure.Type

/**
 * What a Run's reply cost: the model that answered, the tokens of its prompt (`promptTokens`, of which
 * the cache served `cacheReadTokens` and stored `cacheWriteTokens`) and of its text.
 */
export const RunUsage = Schema.Struct({
  model: Schema.String,
  promptTokens: Schema.Int,
  outputTokens: Schema.Int,
  cacheReadTokens: Schema.Int,
  cacheWriteTokens: Schema.Int,
})
export type RunUsage = typeof RunUsage.Type

export class RunStatusInvalidError extends Data.TaggedError('RunStatusInvalidError')<{
  readonly id: RunId
  readonly from: RunStatus
  readonly to: RunStatus
}> {
  override get message() {
    return `Run ${this.id} cannot move from ${this.from} to ${this.to}`
  }
}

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
    return 'id' in this.where
      ? `no Run ${this.where.id}`
      : `no active Run for message ${this.where.userMessageId}`
  }
}

export class RunStartedError extends Data.TaggedError('RunStartedError')<{ readonly id: RunId }> {
  override get message() {
    return `Run ${this.id} was started by a worker that stopped before it ended`
  }
}

/** An ask refused: the chat's newest Run, `id`, is queued or generating. */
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

/**
 * The work of answering one user message, as `runs` holds it: `userMessageId` names the message
 * it answers, `assistantMessageId` its reply. A retry is a new Run of the same message. An update
 * writes its status, failure, reply, usage and `updatedAt`; no json variant holds `failure` or
 * `usage`, so the provider's text and the reply's cost never reach the wire.
 */
export class Run extends Model.Class<Run>('Run')({
  id: Model.UuidV7Insert(RunId),
  chatId: ChatId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /** The owner of the Run's chat. */
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  userMessageId: MessageId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  status: RunStatus.pipe(Schema.withConstructorDefault(Effect.succeed('queued' as const))),
  failure: Schema.OptionFromNullOr(RunFailure).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.Sensitive,
  ),
  /** The reply's id, none until the Run is done. */
  assistantMessageId: Schema.OptionFromNullOr(MessageId).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
  ),
  /** What the reply cost, none until the Run is done. */
  usage: Schema.OptionFromNullOr(RunUsage).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.Sensitive,
  ),
  createdAt: Model.DateTimeInsertFromDate,
  updatedAt: Model.DateTimeUpdateFromDate,
}) {}

/** A Run's fields: what a move takes, a Run, a spread Run or another shape's. */
export type RunFields = Schema.Struct.Type<typeof Run.fields>

/** The statuses of a Run still in flight. */
export const activeRunStatuses = [
  'queued',
  'generating',
] as const satisfies ReadonlyArray<RunStatus>

/**
 * A Run as a read finds it: a user's by its id in its chat, which a call on a user's behalf
 * reads, or a user's message's in its chat in one of the statuses `status` lists, which its reply
 * reads.
 */
export type RunWhere =
  | Types.Simplify<Pick<Run, 'id' | 'chatId' | 'userId'>>
  | Types.Simplify<
      Pick<Run, 'userMessageId' | 'chatId' | 'userId'> & {
        readonly status: ReadonlyArray<RunStatus>
      }
    >

/** The output a chat's assistant is asked for: the purpose its usage is billed for. */
export type ChatAssistantPurpose = 'reply' | 'summary' | 'title'
