import { Array as Arr, Number as Num, Option, pipe } from 'effect'

import { ChatContextPolicy } from '#chat/domain/chat-context/chat-context-policy'
import { Message } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'

/**
 * Where a chat's context, what its reply sends the model, is cut for its summary. It counts no
 * token itself: the usage of the last completed Run that wrote a message is spread over the messages
 * like their characters.
 */
export class ChatContextCutter {
  /** A cut leaves this share of the limit, so the next cut is many replies away. */
  static readonly keepShare = 0.3

  /**
   * The tokens the next prompt starts from, by the Run read with `message`: its prompt's with its
   * reply's. None for a message no completed Run wrote.
   */
  static readonly buildTokensSize = (message: Message): number =>
    Message.match(message, {
      assistant: ({ run }) => ChatContextPolicy.buildUsageTokensSize(run.usage),
      user: ({ run }) =>
        Run.match(run, {
          completed: ({ usage }) => ChatContextPolicy.buildUsageTokensSize(usage),
          failed: () => 0,
          queued: () => 0,
          started: () => 0,
        }),
    })

  /**
   * The context `messages` split for its compaction, its size read from the last message a completed
   * Run wrote, the last reply's, as the question after it holds none yet: `remain` are the
   * messages from the oldest whose tail holds at most `keepShare` of `tokensLimit`, the last
   * alone when no tail fits; `dropped` are those before it, for a summary. All remain, none
   * dropped, when the whole fits or no size is read.
   */
  static readonly splitToCompact = (
    messages: ReadonlyArray<Message>,
    tokensLimit: number,
  ): { readonly dropped: ReadonlyArray<Message>; readonly remain: ReadonlyArray<Message> } => {
    const tokensSize = pipe(
      messages,
      Arr.map((message) => ChatContextCutter.buildTokensSize(message)),
      Arr.findLast((size) => size > 0),
      Option.getOrElse(() => 0),
    )
    if (tokensSize === 0) return { dropped: [], remain: messages }

    const chars = Arr.map(messages, ({ text }) => text.length)
    const keptChars = (Num.sumAll(chars) * ChatContextCutter.keepShare * tokensLimit) / tokensSize
    // tails[i]: the characters of messages[i] and of every message after it.
    const tails = Arr.scanRight(chars, 0, (tail, length) => tail + length)
    const last = messages.length - 1
    const head = pipe(
      Arr.findFirstIndex(tails, (tail) => tail <= keptChars),
      Option.match({ onNone: () => last, onSome: (index) => Num.min(index, last) }),
    )
    const [dropped, remain] = Arr.splitAt(messages, head)

    return { dropped, remain }
  }

  /**
   * The cut of `messages` for a summary: `summarised` the dropped ones, or those that remain
   * when the split drops none, so a cut asked for always summarises something.
   */
  static readonly cut = (
    messages: ReadonlyArray<Message>,
    tokensLimit: number,
  ): { readonly remain: ReadonlyArray<Message>; readonly summarised: ReadonlyArray<Message> } => {
    const { dropped, remain } = ChatContextCutter.splitToCompact(messages, tokensLimit)

    return {
      remain,
      summarised: Arr.match(dropped, { onEmpty: () => remain, onNonEmpty: (nonEmpty) => nonEmpty }),
    }
  }
}
