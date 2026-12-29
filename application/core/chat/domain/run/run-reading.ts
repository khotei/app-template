import { type DateTime, Effect, Option } from 'effect'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { Message } from '#chat/domain/message/message.model'
import { RunState } from '#chat/domain/run/run-state'
import type { Run } from '#chat/domain/run/run.model'

/** A record as its user reads it at a time: its overdue Run failed, else the record as stored. */
export class RunReading {
  static readonly buildRun = (run: Run, now: DateTime.Utc): Run =>
    Option.getOrElse(RunState.failIfOverdue(run, now), () => run)

  static readonly buildChat = (chat: Chat, now: DateTime.Utc): Effect.Effect<Chat> =>
    Option.match(
      Option.flatMap(chat.run, (run) => RunState.failIfOverdue(run, now)),
      {
        onNone: () => Effect.succeed(chat),
        onSome: (failed) => ChatFactory.buildChat({ ...chat, run: Option.some(failed) }),
      },
    )

  static readonly buildMessage = (message: Message, now: DateTime.Utc): Effect.Effect<Message> =>
    Message.match(message, {
      assistant: (reply) => Effect.succeed(reply),
      user: (asked) =>
        Option.match(RunState.failIfOverdue(asked.run, now), {
          onNone: () => Effect.succeed(asked),
          onSome: (failed) => MessageFactory.buildUserMessage(failed, asked),
        }),
    })
}
