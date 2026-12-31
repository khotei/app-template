import { Schema } from 'effect'

import { Chat, ChatId, RunStatus } from '@app-template/domain/chat'

/** The domain's chat of the fields an interface shows, and when it was read. */
export const UiChat = Chat.json.mapFields(({ createdAt, id, title }) => ({
  createdAt,
  id,
  /**
   * By this host's clock: it tells the chat's age then, by which a title may still come, and names
   * the read of a page that the chat's own read follows.
   */
  readAt: Schema.DateTimeUtc,
  /** Its newest Run. */
  run: Schema.OptionFromNullOr(Schema.Struct({ status: RunStatus })),
  title,
}))
export type UiChat = typeof UiChat.Type

/** A page of the user's chats, the newest created first, and the cursor of the next one. */
export const UiChatPage = Schema.Struct({
  items: Schema.Array(UiChat),
  nextCursor: Schema.OptionFromNullOr(ChatId),
})
export type UiChatPage = typeof UiChatPage.Type
