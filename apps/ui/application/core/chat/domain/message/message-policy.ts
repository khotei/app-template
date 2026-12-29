import { Array as Arr } from 'effect'

import { Message } from '#chat/domain/message/message.model'
import type { RunStatus } from '#chat/domain/run/run.model'

const isActive = {
  cancelled: false,
  completed: false,
  failed: false,
  queued: true,
  started: true,
} as const satisfies Record<RunStatus, boolean>

export class MessagePolicy {
  /** Whether a reply is still to come: the chat takes no ask, and its messages are read again. */
  static readonly hasActiveRun = (messages: ReadonlyArray<Message>): boolean =>
    Arr.some(messages, (message) =>
      Message.match(message, {
        assistant: () => false,
        user: ({ runStatus }) => isActive[runStatus],
      }),
    )
}
