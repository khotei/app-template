import { Array as Arr } from 'effect'

import { activeRunStatuses } from '@app-template/domain/chat'

import { Message } from '#chat/domain/message/message.model'

export class MessagePolicy {
  /** Whether a reply is still to come: the chat takes no ask, and its messages are read again. */
  static readonly hasActiveRun = (messages: ReadonlyArray<Message>): boolean =>
    Arr.some(messages, (message) =>
      Message.match(message, {
        assistant: () => false,
        user: ({ runStatus }) => Arr.contains(activeRunStatuses, runStatus),
      }),
    )
}
