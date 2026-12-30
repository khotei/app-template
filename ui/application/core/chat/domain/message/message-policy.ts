import { Array as Arr } from 'effect'

import { RunPolicy } from '@app-template/domain/chat'

import type { UiMessage } from '#chat/domain/message/message.model'

export class MessagePolicy {
  /** Whether a reply is still to come: the chat takes no ask, and its messages are read again. */
  static readonly hasActiveRun = (messages: ReadonlyArray<UiMessage>): boolean =>
    Arr.some(messages, ({ run }) => RunPolicy.isActive(run))
}
