import { Option, Result, type Types } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { MessageFields } from '#chat/domain/message/message-factory'
import { type CompletedRun, type FailedRun, Run, RunActiveError } from '#chat/domain/run/run.model'

/** A chat an ask may reach: its newest Run, if any, settled. */
export type AskableChat = Types.Simplify<
  Pick<Chat, 'id' | 'userId'> & { readonly run: Option.Option<CompletedRun | FailedRun> }
>

/** A user's ask in a chat: its check, the message it stores and whether it starts the chat. */
export class ChatAsk {
  /**
   * An ask needs a chat whose newest Run is not active; an active one is `RunActiveError`, naming
   * that Run.
   */
  static readonly ensureAllowed = (
    chat: Pick<Chat, 'id' | 'run' | 'userId'>,
  ): Result.Result<AskableChat, RunActiveError> =>
    Option.match(chat.run, {
      onNone: () => Result.succeed({ id: chat.id, run: Option.none(), userId: chat.userId }),
      onSome: (newest) =>
        Run.match(newest, {
          completed: (run) =>
            Result.succeed({ id: chat.id, run: Option.some(run), userId: chat.userId }),
          failed: (run) =>
            Result.succeed({ id: chat.id, run: Option.some(run), userId: chat.userId }),
          queued: ({ id }) => Result.fail(new RunActiveError({ id })),
          started: ({ id }) => Result.fail(new RunActiveError({ id })),
        }),
    })

  /**
   * True while no ask has reached the chat, so the ask initializes it: every user message starts
   * a Run, so none is newest.
   */
  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => Option.isNone(chat.run)

  /** The fields of the user's message an allowed ask of `text` stores. */
  static readonly buildMessageFields = (
    chat: AskableChat,
    text: string,
  ): MessageFields<'user'> => ({ author: 'user', chatId: chat.id, text, userId: chat.userId })
}
