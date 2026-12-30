import { Array as Arr, Number as Num, Option, pipe } from 'effect'

import type { ChatCompacted } from '#chat/domain/chat-compacted/chat-compacted.model'
import { ChatContextPolicy, type ContextUsage } from '#chat/domain/chat-context/chat-context-policy'
import { Message } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'

/** A compaction a reply calls for: what its summary is asked from, and the messages that remain. */
export interface ChatCompaction {
  /** The context the chat held, whose summary the new one carries over. */
  readonly compacted: Option.Option<ChatCompacted>
  readonly toSummarise: ReadonlyArray<Message>
  /** The first is the context's new head. */
  readonly remain: Arr.NonEmptyReadonlyArray<Message>
}

/** A compaction leaves this share of the limit, so the next one is many replies away. */
const keepShare = 0.3

/**
 * The tokens the next prompt starts from, by the Run read with `message`: its prompt's with its
 * reply's. None for a message no completed Run wrote.
 */
const buildTokensSize = (message: Message): number =>
  Message.match(message, {
    assistant: ({ run }) => ChatContextPolicy.buildSize(run.usage),
    user: ({ run }) =>
      Run.match(run, {
        cancelled: () => 0,
        completed: ({ usage }) => ChatContextPolicy.buildSize(usage),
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
const splitToCompact = (
  messages: ReadonlyArray<Message>,
  tokensLimit: number,
): { readonly dropped: ReadonlyArray<Message>; readonly remain: ReadonlyArray<Message> } => {
  const tokensSize = pipe(
    messages,
    Arr.map((message) => buildTokensSize(message)),
    Arr.findLast((size) => size > 0),
    Option.getOrElse(() => 0),
  )
  if (tokensSize === 0) return { dropped: [], remain: messages }

  const chars = Arr.map(messages, ({ text }) => text.length)
  const keptChars = (Num.sumAll(chars) * keepShare * tokensLimit) / tokensSize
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
 * What a chat's context, what its reply sends the model, is compacted from. It counts no token
 * itself: the usage of the last completed Run that wrote a message is spread over the messages
 * like their characters.
 */
export class ChatCompactionBuilder {
  /**
   * The compaction of `messages`, the chat's from where `compacted` starts, once a reply's `usage`
   * passes its share of `tokensLimit`: it summarises the dropped ones, or those that remain when
   * the split drops none, so a compaction always summarises something. None while the reply is
   * within that share, and for a context with no message.
   */
  static readonly buildCompaction = (
    messages: ReadonlyArray<Message>,
    {
      compacted,
      tokensLimit,
      usage,
    }: {
      readonly compacted: Option.Option<ChatCompacted>
      readonly tokensLimit: number
      readonly usage: ContextUsage
    },
  ): Option.Option<ChatCompaction> => {
    if (!ChatContextPolicy.isCompactionDue(usage, { tokensLimit })) return Option.none()

    const { dropped, remain } = splitToCompact(messages, tokensLimit)
    return Arr.match(remain, {
      onEmpty: () => Option.none(),
      onNonEmpty: (remain) =>
        Option.some({
          compacted,
          remain,
          toSummarise: Arr.match(dropped, {
            onEmpty: () => remain,
            onNonEmpty: (nonEmpty) => nonEmpty,
          }),
        }),
    })
  }
}
