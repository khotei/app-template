import type { Run } from '#ui-learning/api/chat.model'

/** What a Run's end says of its chat at the moment `now`, in ms. */
export class ChatPolicy {
  static readonly isActive = (run: Pick<Run, 'endsAt'>, now: number) => now < run.endsAt
}
