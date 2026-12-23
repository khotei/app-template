import { Option, Result, Struct } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { RunFields } from '#chat/domain/run/run-factory'
import { type FailedRun, Run, RunNotRetryableError } from '#chat/domain/run/run.model'

/** A user's retry of a chat: its check and the Run it stores. */
export class ChatRetry {
  /**
   * A retry needs a chat whose newest Run failed, and answers that Run: only the newest user
   * message ever gets a Run, so the retry answers the chat's last user message.
   */
  static readonly ensureAllowed = (
    chat: Pick<Chat, 'run'>,
  ): Result.Result<FailedRun, RunNotRetryableError> =>
    Option.match(chat.run, {
      onNone: () => Result.fail(new RunNotRetryableError()),
      onSome: (newest) =>
        Run.match(newest, {
          completed: () => Result.fail(new RunNotRetryableError()),
          failed: (failed) => Result.succeed(failed),
          queued: () => Result.fail(new RunNotRetryableError()),
          started: () => Result.fail(new RunNotRetryableError()),
        }),
    })

  /** The new Run of the user message the failed Run answered. */
  static readonly buildRunFields = (failed: FailedRun): RunFields<'queued'> => ({
    ...Struct.pick(failed, ['chatId', 'userId', 'userMessageId']),
    status: 'queued',
  })
}
