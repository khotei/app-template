import { Effect, Option } from 'effect'

import type { MessageId } from '#chat/domain/message/message.util'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  type CompletedRun,
  type Run,
  RunFinishedError,
  type RunUsage,
} from '#chat/domain/run/run.model'

/** The moment the assistant's answer arrives for the Run it was asked through. */
export class RunCompletion {
  /**
   * The started `run` completed with `reply`; any other is refused, `RunFinishedError`, as a
   * started Run is left only by a move that ends it.
   */
  static readonly completeRun = (
    run: Run,
    reply: { readonly assistantMessageId: MessageId; readonly usage: RunUsage },
  ): Effect.Effect<CompletedRun, RunFinishedError> =>
    Effect.fromOption(
      Option.liftPredicate(run, (read) => RunPolicy.isStarted(read)),
      () => new RunFinishedError({ id: run.id }),
    ).pipe(Effect.map((started) => RunFactory.moveToCompleted(started, reply)))
}
