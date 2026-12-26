import { Array as Arr, Effect, Option } from 'effect'

import { type ChatId, type Run, RunActiveError } from '#ui-learning/api/chat.model'
import { RunState } from '#ui-learning/api/run-state'

/** The check a chat passes before an ask. */
export class ChatPolicy {
  /** A chat takes one ask at a time, so its last Run alone decides. */
  static readonly ensureNoActiveRun = Effect.fnUntraced(function* (
    chatId: ChatId,
    runs: ReadonlyArray<Pick<Run, 'endsAt'>>,
    now: number,
  ) {
    if (Option.exists(Arr.last(runs), (run) => RunState.isActive(run, now)))
      return yield* new RunActiveError({ chatId })
  })
}
