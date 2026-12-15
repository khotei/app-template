import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat/queues'
import { Queues } from '@app-template/packages/aws/queue'

/**
 * Every module's queues, each through its module's light `/queues` entry: the one list the
 * stack creates the queues and the worker's Lambdas from, the api sends to and the worker handles.
 * A module's queue joins the app here.
 */
export const AppQueues = Queues.make(
  UserMessageCreatedQueue,
  MessageRetriedQueue,
  ChatInitializedQueue,
)

/** A queue of `AppQueues`. */
export type AppQueue = (typeof AppQueues.queues)[number]
