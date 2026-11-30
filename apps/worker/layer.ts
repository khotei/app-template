import { Context, Effect, flow, Layer, Record } from 'effect'

import { ChatAssistant, ReplyChatService, TitleChatService } from '@app-template/application/chat'
import type { QueueName } from '@app-template/kernel/aws'
import { Db, PostgresRepositories } from '@app-template/kernel/data'
import { AnthropicClientFromConfig } from '@app-template/kernel/llm'
import type { SqsBatchResponse, SqsEvent } from '@app-template/packages/aws/queue'
import { Transaction } from '@app-template/packages/db'

import { ChatHandler } from '#worker/chat/chat.handler'

type JobServices = Effect.Services<ReturnType<(typeof ChatHandler)[keyof typeof ChatHandler]>>

const routes: Record<
  QueueName,
  (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, JobServices>
> = { ...ChatHandler }

/**
 * Each queue's handler by the queue's name, with the services its jobs read, over the
 * repositories, the transaction and the assistant its root provides.
 */
export class WorkerHandlers extends Context.Service<
  WorkerHandlers,
  Record<QueueName, (event: SqsEvent) => Effect.Effect<SqsBatchResponse>>
>()('@app-template/apps/worker/WorkerHandlers', {
  make: Effect.gen(function* () {
    const services = yield* Effect.context<JobServices>()
    return Record.map(routes, (consume) => flow(consume, Effect.provideContext(services)))
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ReplyChatService.layer, TitleChatService.layer]),
  )
}

/**
 * The worker's handlers over Postgres's repositories and the transaction, leaving the leaves to
 * its root: the database's client and the assistant.
 */
export const WorkerApp = WorkerHandlers.layer.pipe(
  Layer.provide([PostgresRepositories, Transaction.layer]),
  Layer.provide(Db.layer),
)

/** The assistant the worker's jobs ask, over Anthropic's client its key builds. */
export const WorkerAssistant = ChatAssistant.layer.pipe(Layer.provide(AnthropicClientFromConfig))
