import { Effect, flow, Layer, UndefinedOr } from 'effect'
import type { Prompt } from 'effect/ai'
import { Spy } from 'effect/testing'

import type { LlmError } from '@app-template/kernel/llm/model'
import { ranWith } from '@app-template/packages/testing'

import type { ChatTitle } from '#chat/domain/chat/chat.model'
import { ChatAssistant, type ChatAssistantAnswer } from '#chat/infra/adapters/chat-assistant.llm'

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
