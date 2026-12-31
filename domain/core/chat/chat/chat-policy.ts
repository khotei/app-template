import { DateTime, Duration, Effect, Option } from 'effect'

import type { Chat } from '#chat/chat/chat.model'
import { RunPolicy } from '#chat/run/run-policy'
import { RunActiveError } from '#chat/run/run.model'

/** What a chat allows, read off its newest Run, and what is known of its title. */
export class ChatPolicy {
  /**
   * How long after its creation a chat may still be given its title by the assistant: until the
   * last delivery of `ChatInitializedQueue` has ended.
   */
  static readonly maxTitleWait = Duration.minutes(5)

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

  static readonly isUntitled = (chat: Pick<Chat, 'title'>): boolean => Option.isNone(chat.title)

  /** Whether the assistant may still title the chat: past `maxTitleWait` no title comes by itself. */
  static readonly isTitleAwaited = (
    chat: Pick<Chat, 'createdAt' | 'title'>,
    now: DateTime.Utc,
  ): boolean =>
    ChatPolicy.isUntitled(chat) &&
    DateTime.isLessThan(now, DateTime.addDuration(chat.createdAt, ChatPolicy.maxTitleWait))
}
