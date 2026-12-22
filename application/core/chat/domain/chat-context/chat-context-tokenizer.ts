import { Array as Arr, Number as Num, Option, pipe, type Types } from 'effect'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { type ContextMessage, Message } from '#chat/domain/message/message.model'
import { Run, type RunUsage } from '#chat/domain/run/run.model'

/**
 * How a chat's context, what its reply sends the model, is counted, cut and sent. It counts no
 * token itself: the usage of the last completed Run that wrote a message is spread over the messages
 * like their characters.
 */
export class ChatContextTokenizer {
  /** A cut leaves this share of the limit, so the next cut is many replies away. */
  static readonly keepShare = 0.3

  // Fixed, as a context's opening is part of the prefix the provider caches.
  static readonly summaryLead =
    'Earlier messages of this conversation are not shown to you. A summary of them:'

  /** The tokens a context held at the reply `usage` counts: its prompt's with its reply's. */
  static readonly buildUsageTokensSize = ({
    promptTokens,
    outputTokens,
  }: Types.Simplify<Pick<RunUsage, 'outputTokens' | 'promptTokens'>>): number =>
    promptTokens + outputTokens

  /**
   * The tokens the next prompt starts from, by the Run read with `message`: its prompt's with its
   * reply's. None for a message no completed Run wrote.
   */
  static readonly buildTokensSize = (message: Message): number =>
    Message.match(message, {
      assistant: ({ run }) => ChatContextTokenizer.buildUsageTokensSize(run.usage),
      user: ({ run }) =>
        Run.match(run, {
          completed: ({ usage }) => ChatContextTokenizer.buildUsageTokensSize(usage),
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
      Arr.map((message) => ChatContextTokenizer.buildTokensSize(message)),
      Arr.findLast((size) => size > 0),
      Option.getOrElse(() => 0),
    )
    if (tokensSize === 0) return { dropped: [], remain: messages }

    const chars = Arr.map(messages, ({ text }) => text.length)
    const keptChars =
      (Num.sumAll(chars) * ChatContextTokenizer.keepShare * tokensLimit) / tokensSize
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
   * The split of `messages` for a summary: `summarised` the dropped ones, or those that remain
   * when the split drops none, so a cut asked for always summarises something.
   */
  static readonly splitToSummarise = (
    messages: ReadonlyArray<Message>,
    tokensLimit: number,
  ): { readonly remain: ReadonlyArray<Message>; readonly summarised: ReadonlyArray<Message> } => {
    const { dropped, remain } = ChatContextTokenizer.splitToCompact(messages, tokensLimit)

    return {
      remain,
      summarised: Arr.match(dropped, { onEmpty: () => remain, onNonEmpty: (nonEmpty) => nonEmpty }),
    }
  }

  /**
   * `messages`, the chat's from where `context` starts, as they are sent: opened by a user's
   * message that holds the context's summary. The messages themselves while the chat holds no
   * context.
   */
  static readonly buildWithContext = <M extends ContextMessage>(
    context: Option.Option<ChatContext>,
    messages: ReadonlyArray<M>,
  ): ReadonlyArray<ContextMessage | M> =>
    Option.match(context, {
      onNone: (): ReadonlyArray<ContextMessage | M> => messages,
      onSome: ({ compacted }) =>
        Arr.prepend(messages, {
          author: 'user',
          text: `${ChatContextTokenizer.summaryLead}\n\n${compacted}`,
        }),
    })
}
