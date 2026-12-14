import { Schema } from 'effect'

/** What the chat's assistant is asked for, one of its outputs: the purpose its usage is billed for. */
export const ChatAssistantPurpose = Schema.Literals(['reply', 'summary', 'title'])
export type ChatAssistantPurpose = typeof ChatAssistantPurpose.Type
