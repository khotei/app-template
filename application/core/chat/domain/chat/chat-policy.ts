import { Option, Result } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import { Run, RunActiveError } from '#chat/domain/run/run.model'

/** The checks a chat passes before an ask. */
export class ChatPolicy {
  /**
   * An ask takes a chat whose newest Run is not active; an active one is `RunActiveError`, naming
   * that Run.
   */
  static readonly ensureNoActiveRun = (
    newestRun: Option.Option<Run>,
  ): Result.Result<void, RunActiveError> =>
    Option.match(newestRun, {
      onNone: () => Result.void,
      onSome: (run) =>
        Run.match(run, {
          completed: () => Result.void,
          failed: () => Result.void,
          queued: ({ id }) => Result.fail(new RunActiveError({ id })),
          started: ({ id }) => Result.fail(new RunActiveError({ id })),
        }),
    })

  /** True while no ask has reached the chat: every user message starts a Run, so none is newest. */
  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => Option.isNone(chat.run)
}
