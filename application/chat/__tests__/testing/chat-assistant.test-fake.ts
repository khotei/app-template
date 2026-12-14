import { Array as Arr, Effect, Layer, Ref, UndefinedOr } from 'effect'

import type { UserId } from '@app-template/application/user'
import type { LlmError } from '@app-template/kernel/llm/model'

import { type AssistantReply, ChatAssistant } from '#chat/adapters/chat-assistant.llm'
import type { ChatTitle } from '#chat/domain/chat.model'
import type { ContextMessage } from '#chat/domain/message.model'

/**
 * A `ChatAssistant` returning `reply` for every reply, `summary` for every summary and `title` for
 * every title, keeping the messages it took for a reply or a summary and each text it took for a
 * title; a method whose answer the case leaves out dies on its first call.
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
  const layer = Layer.mock(ChatAssistant, {
    ...UndefinedOr.map(reply, (answer) => ({
      reply: (_userId: UserId, context: ReadonlyArray<ContextMessage>) =>
        Ref.update(contexts, (all) => Arr.append(all, context)).pipe(Effect.andThen(answer)),
    })),
    ...UndefinedOr.map(summary, (answer) => ({
      summarise: (_userId: UserId, context: ReadonlyArray<ContextMessage>) =>
        Ref.update(summarised, (all) => Arr.append(all, context)).pipe(Effect.andThen(answer)),
    })),
    ...UndefinedOr.map(title, (answer) => ({
      proposeTitle: (_userId: UserId, text: string) =>
        Ref.update(texts, (all) => Arr.append(all, text)).pipe(Effect.andThen(answer)),
    })),
  })
  return {
    contexts: Ref.get(contexts),
    summarised: Ref.get(summarised),
    texts: Ref.get(texts),
    layer,
  }
}
