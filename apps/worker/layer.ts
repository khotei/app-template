import { Effect, flow, Layer, Record } from 'effect'

import { ChatAssistant, ReplyChatService, TitleChatService } from '@app-template/application/chat'
import type { QueueName } from '@app-template/kernel/aws'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import type { SqsBatchResponse, SqsEvent } from '@app-template/packages/aws/queue'

import { ChatHandler } from '#worker/chat/chat.handler'

type JobServices = Effect.Services<ReturnType<(typeof ChatHandler)[keyof typeof ChatHandler]>>

const routes: Record<
  QueueName,
  (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, JobServices>
> = { ...ChatHandler }

/**
 * Each queue's handler by the queue's name, with the services its jobs read, over the
 * repositories, the transaction and the assistant its process provides.
 */
export const WorkerHandlers = Effect.gen(function* () {
  const services = yield* Effect.context<JobServices>()
  return Record.map(routes, (consume) => flow(consume, Effect.provideContext(services)))
}).pipe(Effect.provide(Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer)))

/** The assistant the worker's jobs ask, over Anthropic's client its key builds. */
export const WorkerAssistant = ChatAssistant.layer.pipe(Layer.provide(AnthropicClientFromConfig))
