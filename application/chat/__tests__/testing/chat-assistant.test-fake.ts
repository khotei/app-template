import { Array as Arr, Effect, Layer, type Option, Ref, UndefinedOr } from 'effect'

import { LlmCaller } from '@app-template/application/usage'
import type { LlmError } from '@app-template/kernel/llm/model'

import { type AssistantReply, ChatAssistant } from '#chat/adapters/chat-assistant.llm'
import type { ChatTitle } from '#chat/domain/chat.model'
import type { ContextMessage } from '#chat/domain/message.model'

/**
 * A `ChatAssistant` returning `reply` for every reply, `summary` for every summary and `title` for
 * every title, keeping the messages it took for a reply or a summary, each text it took for a
 * title and the `LlmCaller` each call ran under; a method whose answer the case leaves out dies
 * on its first call.
 */
export function recordChatAssistant({
  reply,
  summary,
  title,
}: {
  readonly reply?: Effect.Effect<AssistantReply, LlmError>
  readonly summary?: Effect.Effect<string, LlmError>
  readonly title?: Effect.Effect<ChatTitle, LlmError>
} = {}) {
  const contexts = Ref.makeUnsafe<ReadonlyArray<ReadonlyArray<ContextMessage>>>([])
  const summarised = Ref.makeUnsafe<ReadonlyArray<ReadonlyArray<ContextMessage>>>([])
  const texts = Ref.makeUnsafe<ReadonlyArray<string>>([])
  const callers = Ref.makeUnsafe<ReadonlyArray<Option.Option<LlmCaller['Service']>>>([])
  const keepCaller = Effect.gen(function* () {
    const caller = yield* Effect.serviceOption(LlmCaller)
    yield* Ref.update(callers, (all) => Arr.append(all, caller))
  })
  const layer = Layer.mock(ChatAssistant, {
    ...UndefinedOr.map(reply, (answer) => ({
      reply: (context: ReadonlyArray<ContextMessage>) =>
        Ref.update(contexts, (all) => Arr.append(all, context)).pipe(
          Effect.andThen(keepCaller),
          Effect.andThen(answer),
        ),
    })),
    ...UndefinedOr.map(summary, (answer) => ({
      summarise: (context: ReadonlyArray<ContextMessage>) =>
        Ref.update(summarised, (all) => Arr.append(all, context)).pipe(
          Effect.andThen(keepCaller),
          Effect.andThen(answer),
        ),
    })),
    ...UndefinedOr.map(title, (answer) => ({
      proposeTitle: (text: string) =>
        Ref.update(texts, (all) => Arr.append(all, text)).pipe(
          Effect.andThen(keepCaller),
          Effect.andThen(answer),
        ),
    })),
  })
  return {
    contexts: Ref.get(contexts),
    summarised: Ref.get(summarised),
    texts: Ref.get(texts),
    callers: Ref.get(callers),
    layer,
  }
}
