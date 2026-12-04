import { Effect } from 'effect'

import { QueueReceiver, QueueUrl, type QueueWorker } from '@app-template/packages/aws/queue'

import type { QueueName } from '#kernel/aws/resources/resources'

/** A process's queue workers, each fed by `QueueReceiver.poll` on its queue of the stage. */
export class StageQueueReceiver {
  /**
   * Runs `worker` on each batch of its queue at the URL its setting holds
   * (`QueueUrl.buildConfig`), over the `SQSService` in context, until a receive fails: a process
   * the stack runs outside its Lambdas is given the URL of each queue Alchemy named.
   */
  static readonly pollUrl = <R>(worker: QueueWorker<QueueName, R>) =>
    QueueUrl.buildConfig(worker.queue).pipe(
      Effect.flatMap((url) => QueueReceiver.poll(url, (event) => worker.consume(event))),
    )
}
