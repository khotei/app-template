import { Effect, Layer, Number as Num, Option, Ref } from 'effect'
import { HttpApiClientError } from 'effect/http-api'
import { Case } from 'effect/ui/testing'

import { type ChatView, RunActiveError } from '#ui-learning/api/chat.model'
import { ChatAsksLayer, ChatAsksNoDeps, GetChat, SendAsk } from '#ui-learning/l13-write/chat-asks'

const lostCall = Effect.fail(new HttpApiClientError.HttpApiClientError({ kind: 'TransportError' }))

const chat: ChatView = {
  runs: [{ ask: 'What is a Layer?', reply: Option.none() }],
  title: 'Layers',
}

const GetChatTest = GetChat.toLayer(() => Effect.succeed(chat))

// The first read is lost, and each later one is answered.
const GetChatLostOnce = GetChat.toLayer(
  Effect.gen(function* () {
    const reads = yield* Ref.make(0)
    return () =>
      Effect.flatMap(
        Ref.getAndUpdate(reads, (count) => Num.increment(count)),
        (read) => (read === 0 ? lostCall : Effect.succeed(chat)),
      )
  }),
)

const SendAskWaiting = SendAsk.toLayer(() => Effect.never)

/** An ask typed and not sent: click "Ask", and the case's own `SendAsk` says what becomes of it. */
const typed = { failed: Option.none(), text: 'What is a Command?' }

/**
 * Fixtures: what becomes of an ask, each a page of the workbench, `/__workbench/ChatAsks/<key>`,
 * and a start for a test. `live` alone asks the real api, as the page does.
 */
export const ChatAsksCases = Case.make(ChatAsksNoDeps, {
  live: { layer: ChatAsksLayer },
  refused: {
    layer: Layer.merge(
      GetChatTest,
      SendAsk.toLayer(() => Effect.fail(new RunActiveError({ chatId: 'c1' }))),
    ),
    model: typed,
  },
  sending: { layer: Layer.merge(GetChatTest, SendAskWaiting), model: typed },
  unclear: {
    layer: Layer.merge(
      GetChatTest,
      SendAsk.toLayer(() => lostCall),
    ),
    model: typed,
  },
  unloaded: { layer: Layer.merge(GetChatLostOnce, SendAskWaiting) },
})
