import { Schema } from 'effect'

import { Chat, RunStatus } from '@app-template/domain/chat'

/** The domain's chat of the fields an interface shows. */
export const UiChat = Chat.json.mapFields(({ createdAt, id, title }) => ({
  createdAt,
  id,
  /** Its newest Run. */
  run: Schema.OptionFromNullOr(Schema.Struct({ status: RunStatus })),
  title,
}))
export type UiChat = typeof UiChat.Type
