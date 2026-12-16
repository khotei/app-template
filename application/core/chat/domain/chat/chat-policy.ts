import { Effect, Option, type Types } from 'effect'

import { type Run, RunActiveError } from '#chat/domain/run/run.model'
import { RunState } from '#chat/domain/run/run-state'

/** The checks a chat passes before an ask. */
export class ChatPolicy {
  /**
   * An ask takes a chat whose newest Run is not active; an active one is `RunActiveError`, naming
   * that Run.
   */
  static readonly ensureNoActiveRun = Effect.fnUntraced(function* <
    R extends Types.Simplify<Pick<Run, 'id' | 'status'>>,
  >(newestRun: Option.Option<R>) {
    const active = Option.filter(newestRun, (run) => RunState.isActive(run))
    if (Option.isSome(active)) {
      return yield* new RunActiveError({ id: active.value.id })
    }
  })
}
