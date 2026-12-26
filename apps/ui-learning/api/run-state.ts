import type { Run } from '#ui-learning/api/chat.model'

/** What a Run's end says of it at the moment `now`, in ms. */
export class RunState {
  static readonly isActive = (run: Pick<Run, 'endsAt'>, now: number) => now < run.endsAt
}
