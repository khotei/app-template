import { Effect, flow, Layer, UndefinedOr } from 'effect'
import type { Prompt } from 'effect/ai'
import { Spy } from 'effect/testing'

import type { ChatTitle } from '@app-template/domain/chat'
import { LlmError } from '@app-template/kernel/llm/model'
import { ranWith } from '@app-template/packages/testing'

import { ChatAssistant, type ChatAssistantAnswer } from '#chat/infra/adapters/chat-assistant.llm'

/**
 * A fixture: the `LlmError` a case's assistant Fake fails with in place of the LLM's, as a call
 * ends once its retries run out.
 */
export const assistantOverloaded = new LlmError({ message: '529 overloaded' })

/**
 * A recorder standing in for `ChatAssistant`: it returns `reply` for every reply, `summary` for
 * every summary and `title` for every title, and keeps the prompts it took for each; a method whose
 * answer the case leaves out dies on its first call.
 */
export function recordChatAssistant({
  reply,
  summary,
  title,
}: {
  readonly reply?: Effect.Effect<ChatAssistantAnswer<'generateMessageReply'>, LlmError>
  readonly summary?: Effect.Effect<string, LlmError>
  readonly title?: Effect.Effect<ChatTitle, LlmError>
} = {}) {
  const replyPrompts = Spy.effect((_prompt: Prompt.Prompt) => Effect.void)
  const summaryPrompts = Spy.effect((_prompt: Prompt.Prompt) => Effect.void)
  const titlePrompts = Spy.effect((_prompt: Prompt.Prompt) => Effect.void)
  const layer = Layer.mock(ChatAssistant, {
    ...UndefinedOr.map(reply, (answer) => ({
      generateMessageReply: flow(replyPrompts, Effect.andThen(answer)),
    })),
    ...UndefinedOr.map(summary, (answer) => ({
      generateChatSummary: flow(summaryPrompts, Effect.andThen(answer)),
    })),
    ...UndefinedOr.map(title, (answer) => ({
      generateChatTitle: flow(titlePrompts, Effect.andThen(answer)),
    })),
  })
  return {
    layer,
    replyPrompts: ranWith(replyPrompts),
    summaryPrompts: ranWith(summaryPrompts),
    titlePrompts: ranWith(titlePrompts),
  }
}
