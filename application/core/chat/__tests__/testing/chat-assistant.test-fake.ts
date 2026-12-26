import { Effect, flow, Layer, UndefinedOr } from 'effect'
import { Spy } from 'effect/testing'

import type { LlmError } from '@app-template/kernel/llm/model'
import { ranWith } from '@app-template/packages/testing'

import type { ChatTitle } from '#chat/domain/chat/chat.model'
import type { ContextMessage } from '#chat/domain/message/message.model'
import { ChatAssistant, type ChatAssistantAnswer } from '#chat/infra/adapters/chat-assistant.llm'

/**
 * A recorder standing in for `ChatAssistant`: it returns `reply` for every reply, `summary` for
 * every summary and `title` for every title, and keeps the messages it took for a reply or a
 * summary and each text it took for a title; a method whose answer the case leaves out dies on its
 * first call.
 */
export function recordChatAssistant({
  reply,
  summary,
  title,
}: {
  readonly reply?: Effect.Effect<ChatAssistantAnswer<'reply'>, LlmError>
  readonly summary?: Effect.Effect<string, LlmError>
  readonly title?: Effect.Effect<ChatTitle, LlmError>
} = {}) {
  const contexts = Spy.effect((_context: ReadonlyArray<ContextMessage>) => Effect.void)
  const summarised = Spy.effect((_context: ReadonlyArray<ContextMessage>) => Effect.void)
  const texts = Spy.effect((_text: string) => Effect.void)
  const layer = Layer.mock(ChatAssistant, {
    ...UndefinedOr.map(reply, (answer) => ({ reply: flow(contexts, Effect.andThen(answer)) })),
    ...UndefinedOr.map(summary, (answer) => ({
      summarise: flow(summarised, Effect.andThen(answer)),
    })),
    ...UndefinedOr.map(title, (answer) => ({ proposeTitle: flow(texts, Effect.andThen(answer)) })),
  })
  return {
    contexts: ranWith(contexts),
    layer,
    summarised: ranWith(summarised),
    texts: ranWith(texts),
  }
}
