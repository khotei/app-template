import { Context, Layer } from 'effect'

import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat/queues'
import { AppEnv } from '@app-template/kernel/config'
import { type ByQueue, Queues } from '@app-template/packages/aws/queue'

/**
 * Every module's queues, each through its module's light `/queues` entry: the one list the
 * stack creates the queues and the workers' Lambdas from, the api sends to and the workers handle.
 * A module's queue joins the app here.
 */
export const AppQueues = Queues.make(
  UserMessageCreatedQueue,
  MessageRetriedQueue,
  ChatInitializedQueue,
)

/** A queue of `AppQueues`. */
export type AppQueue = (typeof AppQueues.queues)[number]

/** The URL of each queue of `AppQueues` in a process, by its name. */
export class AppQueueUrls extends Context.Service<
  AppQueueUrls,
  ByQueue<typeof AppQueues.queues, string>
>()('@app-template/apps/queues/AppQueueUrls') {
  /** The URLs a test holds, the queues it created. */
  static readonly layer = (urls: ByQueue<typeof AppQueues.queues, string>) =>
    Layer.succeed(this, urls)

  /**
   * The URLs the stack writes (`QUEUE_URLS`), decoded by the list's names as they are built: a
   * queue the record lacks fails with a `ConfigError` naming it.
   */
  static readonly layerFromConfig = Layer.effect(this, AppQueues.decodeUrls(AppEnv.QUEUE_URLS))
}
