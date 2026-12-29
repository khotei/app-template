import { Array as Arr, Number as Num, Option, pipe } from 'effect'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import { ChatContextPolicy, type ContextUsage } from '#chat/domain/chat-context/chat-context-policy'
import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import { type ContextMessage, Message } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'

/** A cut a reply calls for: what its summary is asked from, and the messages that remain. */
export interface ChatContextCut {
  /** Opened by the summary the context held, so the new summary carries it over. */
  readonly toSummarise: ReadonlyArray<ContextMessage>
  /** The first is the context's new head. */
  readonly remain: Arr.NonEmptyReadonlyArray<Message>
}

/** A cut leaves this share of the limit, so the next cut is many replies away. */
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
 * Where a chat's context, what its reply sends the model, is cut for its summary. It counts no
 * token itself: the usage of the last completed Run that wrote a message is spread over the messages
 * like their characters.
 */
export class ChatContextCutter {
  /**
   * The cut of `messages`, the chat's from where `context` starts, once a reply's `usage` passes
   * its share of `tokensLimit`: it summarises the dropped ones, or those that remain when the
   * split drops none, so a cut always summarises something. None while the reply is within that
   * share, and for a context with no message.
   */
  static readonly cutIfDue = (
    messages: ReadonlyArray<Message>,
    {
      context,
      tokensLimit,
      usage,
    }: {
      readonly context: Option.Option<ChatContext>
      readonly tokensLimit: number
      readonly usage: ContextUsage
    },
  ): Option.Option<ChatContextCut> => {
    if (!ChatContextPolicy.isCutDue(usage, { tokensLimit })) return Option.none()

    const { dropped, remain } = splitToCompact(messages, tokensLimit)
    return Arr.match(remain, {
      onEmpty: () => Option.none(),
      onNonEmpty: (remain) =>
        Option.some({
          remain,
          toSummarise: ChatContextBuilder.build(
            context,
            Arr.match(dropped, { onEmpty: () => remain, onNonEmpty: (nonEmpty) => nonEmpty }),
          ),
        }),
    })
  }
}
