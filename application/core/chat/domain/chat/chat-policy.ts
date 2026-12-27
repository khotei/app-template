import { Effect, Option } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import { RunPolicy } from '#chat/domain/run/run-policy'
import { RunActiveError } from '#chat/domain/run/run.model'

/** What a chat allows and whether it is new, read off its newest Run, and whether it is untitled. */
export class ChatPolicy {
  /**
   * A chat takes a new user message while its newest Run is not active; an active one is
   * `RunActiveError`, naming that Run.
   */
  static readonly ensureNoActiveRun = (
    chat: Pick<Chat, 'run'>,
  ): Effect.Effect<void, RunActiveError> =>
    Option.match(
      Option.filter(chat.run, (newest) => RunPolicy.isActive(newest)),
      {
        onNone: () => Effect.void,
        onSome: ({ id }) => Effect.fail(new RunActiveError({ id })),
      },
    )

  /** True while the chat has no message: every user message starts a Run, so none is newest. */
  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => Option.isNone(chat.run)

  static readonly isUntitled = (chat: Pick<Chat, 'title'>): boolean => Option.isNone(chat.title)
}
