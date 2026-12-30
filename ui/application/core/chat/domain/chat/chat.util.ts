import { Schema } from 'effect'

export const ChatId = Schema.String.check(Schema.isUUID()).pipe(Schema.brand('ChatId'))
export type ChatId = typeof ChatId.Type
