import { Context, type Effect } from 'effect'

import type { QueueError } from '#aws/queue/queue-error'

/**
 * Puts a message's body on a queue by the queue's name, whatever carries it there: every
 * `EventQueue` sends through it, and the host provides it (`runtime/` over Alchemy's
 * `SQS.SendMessage`, a test over its own queue or a fake). A send the queue refuses fails with
 * its `QueueError`.
 */
export class QueueSender extends Context.Service<
  QueueSender,
  {
    readonly send: (queue: string, body: string) => Effect.Effect<void, QueueError>
  }
>()('@app-template/packages/aws/queue/QueueSender') {}
