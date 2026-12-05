import { Effect, pipe, Record } from 'effect'

import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat'
import { QueueReceiver, QueueWorker } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/chat/handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#worker/chat/handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#worker/chat/handlers/user-message-created.handler'

/** The worker's handlers, one `QueueWorker` per queue it reads, and their poll. */
export class WorkerHandlers {
  /**
   * Each queue's `QueueWorker`, by the queue's name, which its key names: the stack's queues and
   * the worker's Lambdas are checked against these names.
   */
  static readonly queues = {
    [UserMessageCreatedQueue.queue.name]: QueueWorker.make(UserMessageCreatedQueue, {
      replyToMessage: UserMessageCreatedHandler.handle,
    }),
    [MessageRetriedQueue.queue.name]: QueueWorker.make(MessageRetriedQueue, {
      replyToMessage: MessageRetriedHandler.handle,
    }),
    [ChatInitializedQueue.queue.name]: QueueWorker.make(ChatInitializedQueue, {
      titleChat: ChatInitializedHandler.handle,
    }),
  }

  /**
   * Every queue's worker under `QueueReceiver.pollQueueOf`, at once, until a receive fails: the
   * worker run as a process, where no event source invokes it.
   */
  static readonly poll = pipe(
    Record.values(WorkerHandlers.queues),
    Effect.forEach(
      // Annotated: from the union of the workers, `pollQueueOf` would infer one handler's services.
      (worker: QueueWorker<WorkerQueueName, HandlerServices>) => QueueReceiver.pollQueueOf(worker),
      { concurrency: 'unbounded', discard: true },
    ),
  )
}

/** The name of a queue the worker reads, which keys `WorkerHandlers.queues`. */
export type WorkerQueueName = keyof typeof WorkerHandlers.queues

/** The services the worker's handlers read, of every queue. */
type HandlerServices = Effect.Services<
  ReturnType<(typeof WorkerHandlers.queues)[WorkerQueueName]['consume']>
>
