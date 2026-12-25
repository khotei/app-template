import { Option, Result } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import { Run, RunActiveError } from '#chat/domain/run/run.model'

/** What a chat allows, and whether it is new, read off its newest Run. */
export class ChatPolicy {
  /**
   * A chat takes a new user message while its newest Run is not active; an active one is
   * `RunActiveError`, naming that Run.
   */
  static readonly ensureNoActiveRun = (
    chat: Pick<Chat, 'run'>,
  ): Result.Result<void, RunActiveError> =>
    Option.match(chat.run, {
      onNone: () => Result.void,
      onSome: (newest) =>
        Run.match(newest, {
          completed: () => Result.void,
          failed: () => Result.void,
          queued: ({ id }) => Result.fail(new RunActiveError({ id })),
          started: ({ id }) => Result.fail(new RunActiveError({ id })),
        }),
    })

  /** True while the chat has no message: every user message starts a Run, so none is newest. */
  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => Option.isNone(chat.run)
}
