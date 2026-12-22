import type { Option, Result } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { Run, RunActiveError } from '#chat/domain/run/run.model'

/** The checks a chat passes before an ask. */
export class ChatPolicy {
  /**
   * An ask takes a chat whose newest Run is not active; an active one is `RunActiveError`, naming
   * that Run.
   */
  static readonly ensureNoActiveRun = (
    newestRun: Option.Option<Run>,
  ): Result.Result<void, RunActiveError> => {
    throw new Error('todo', { cause: [newestRun] })
  }

  /** True while no ask has reached the chat: every user message starts a Run, so none is newest. */
  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => {
    throw new Error('todo', { cause: [chat] })
  }
}
