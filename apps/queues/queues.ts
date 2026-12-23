import { Context, Layer } from 'effect'

import { ReplyToMessageUseCase, TitleChatUseCase } from '@app-template/application/chat'
import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat/queues'
import { AppEnv } from '@app-template/kernel/config'
import { type ByQueue, Queues } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#queues/chat/reply-to-message.handler'

/**
 * Every module's queues, each through its module's light `/queues` entry, each with its one
 * handler, over the services the handlers read, each by its `layer`, which closes its module's
 * services and repositories and the services of other modules it reads, built once by each
 * queue's poll or Lambda; the host gives the platform: the database's client and the assistant.
 * The stack creates the queues and the workers' Lambdas from it, the api sends to them
 * (`AppQueues.queues`) and the workers handle them. A queue left without a handler, or handled
 * twice, fails typecheck; a module's queue joins the app here.
 */
export const AppQueues = Queues.make(
  UserMessageCreatedQueue,
  MessageRetriedQueue,
  ChatInitializedQueue,
)
  .handle(UserMessageCreatedQueue, (event) => ReplyToMessageHandler.handle(event))
  .handle(MessageRetriedQueue, (event) => ReplyToMessageHandler.handle(event))
  .handle(ChatInitializedQueue, (event) => ChatInitializedHandler.handle(event))
  .provide(Layer.mergeAll(ReplyToMessageUseCase.layer, TitleChatUseCase.layer))

/** A queue of `AppQueues`. */
export type AppQueue = (typeof AppQueues.queues.classes)[number]

/** The URL of each queue of `AppQueues` in a process, by its name. */
export class AppQueueUrls extends Context.Service<
  AppQueueUrls,
  ByQueue<typeof AppQueues.queues.classes, string>
>()('@app-template/apps/queues/AppQueueUrls') {
  /** The URLs a test holds, the queues it created. */
  static readonly layerTest = (urls: ByQueue<typeof AppQueues.queues.classes, string>) =>
    Layer.succeed(AppQueueUrls, urls)

  /**
   * The URLs the stack writes (`QUEUE_URLS`), decoded by the list's names as they are built: a
   * queue the record lacks fails with a `ConfigError` naming it.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    AppQueues.queues.decodeUrls(AppEnv.config.QUEUE_URLS),
  )
}
