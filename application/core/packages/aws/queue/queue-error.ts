import { Data } from 'effect'

/** The queue may hold the message all the same, as a send that timed out fails so too. */
export class QueueError extends Data.TaggedError('QueueError')<{
  readonly cause: unknown
  readonly queue: string
}> {
  override get message() {
    return `a send to the queue ${this.queue} failed`
  }
}
