import { type DBQueryConfigRelationsOrderBy, defineRelations } from 'drizzle-orm'

import type { Types } from 'effect'

import { chats } from '#data/chat/chat.table'
import { messages } from '#data/chat/message.table'
import { runs } from '#data/chat/run.table'
import { llmUsages } from '#data/llm/llm-usage.table'
import { credentials, users } from '#data/user/user.table'

export const relations = defineRelations(
  { chats, credentials, llmUsages, messages, runs, users },
  (r) => ({
    chats: {
      // One of many, so a read orders it: one lateral join.
      run: r.one.runs({ from: r.chats.id, to: r.runs.chatId }),
    },
    messages: {
      // An assistant's message: the Run that wrote it.
      assistantMessageRun: r.one.runs({ from: r.messages.id, to: r.runs.assistantMessageId }),
      // A user's message: the newest of the Runs that answer it, ordered by the read.
      userMessageRun: r.one.runs({ from: r.messages.id, to: r.runs.userMessageId }),
    },
    users: {
      credentials: r.many.credentials({ from: r.users.id, to: r.credentials.userId }),
    },
  }),
)

/** The order a relational read of the table `Name` takes, and the most rows, besides its `where`. */
export type SelectOptionsOf<Name extends keyof typeof relations> = Types.Simplify<{
  readonly limit?: number
  readonly orderBy: DBQueryConfigRelationsOrderBy<(typeof relations)[Name], typeof relations>
}>
