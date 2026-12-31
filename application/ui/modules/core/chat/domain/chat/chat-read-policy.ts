import { Duration, Option } from 'effect'

import { ChatPolicy, RunPolicy } from '@app-template/domain/chat'

import type { UiChat } from '#chat/domain/chat/chat.model'

/** Whether an open chat, or one of the list, is read again by itself, and how long until it is. */
export class ChatReadPolicy {
  /** How long until a chat with a change to come is read again. */
  static readonly changeWait = Duration.seconds(2)

  /**
   * How long until a chat whose read failed is read again: longer, as each failed read raises the
   * notice of a lost api again.
   */
  static readonly failedReadWait = Duration.seconds(10)

  /** Whether the chat, as it was read, has its reply or its title still to come. */
  static readonly isChangeAwaited = (chat: Omit<UiChat, 'id'>): boolean =>
    Option.exists(chat.run, (run) => RunPolicy.isActive(run)) ||
    ChatPolicy.isTitleAwaited(chat, chat.readAt)
}
