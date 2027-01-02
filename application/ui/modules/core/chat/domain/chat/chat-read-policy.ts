import { type DateTime, Duration, Option } from 'effect'

import { ChatPolicy, RunPolicy } from '@app-template/domain/chat'

import type { UiChat } from '#chat/domain/chat/chat.model'

/** How long until a chat with a change to come is read again. */
export const changeWait = Duration.seconds(2)

/**
 * How long until a chat whose read failed is read again: longer, as each failed read raises the
 * notice of a lost api again.
 */
export const failedReadWait = Duration.seconds(10)

/** Whether a chat is read again by itself. */
export class ChatReadPolicy {
  /** Whether the chat, as it was read at `now`, has its reply or its title still to come. */
  static readonly isChangeAwaited = (chat: Omit<UiChat, 'id'>, now: DateTime.Utc): boolean =>
    Option.exists(chat.run, (run) => RunPolicy.isActive(run)) ||
    ChatPolicy.isTitleAwaited(chat, now)
}
