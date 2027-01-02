import { Cause, Effect, Option } from 'effect'

/**
 * Where the Runs of one kind are kept, as `RunFlow` reads and writes them: each kind hands its own,
 * over a table of its own or a shared one. `Where` names a Run, `Result` is what its work returns.
 */
export interface RunStore<Where, Queued, Started, Result, Run, E> {
  /**
   * The Run `where` names, started. One found started, as its worker died, is failed first, then
   * refused; one that has ended is refused, unwritten.
   */
  readonly start: (where: Where) => Effect.Effect<Started, E>
  /** Whether the Run is still started; one that is gone is not. */
  readonly isStarted: (run: Started) => Effect.Effect<boolean>
  /**
   * Stores `result` and the Run completed in one transaction; a Run that has ended meanwhile is
   * refused, nothing stored.
   */
  readonly complete: (run: Started, result: Result) => Effect.Effect<void, E>
  /** Fails the Run and returns it as stored; one that has ended meanwhile keeps its end. */
  readonly fail: (run: Queued | Started, cause: Cause.Cause<unknown>) => Effect.Effect<Run>
  /** Whether `error` says that the Run has ended or is gone, so no work of it is left. */
  readonly isEndedError: (error: unknown) => boolean
}

/** What moves the Runs of one kind, as `RunFlow.make` builds it over that kind's `RunStore`. */
export interface RunFlowShape<Where, Queued, Started, Result, Run> {
  /**
   * The queued `run` once `send` has announced it; where the send fails or dies, the Run failed
   * with the full text of why, or as stored if it has ended meanwhile. The caller holds the Run's
   * insert and this send uninterruptible as one: an interrupt between or within them leaves the Run
   * queued.
   */
  readonly withSend: (
    run: Queued,
  ) => <E, R>(send: Effect.Effect<void, E, R>) => Effect.Effect<Queued | Run, never, R>
  /**
   * Starts the Run `where` names, hands it to `work` and completes it with what `work` returns. Any
   * other outcome, an interrupt included, fails the Run with its full text. A Run that ends
   * meanwhile, as by its user's Cancel, keeps its end: its work is ended within about 2 seconds and
   * what it returned is dropped. Every typed failure ends here, logged; a defect and an interrupt
   * go on to the caller once the Run is failed.
   */
  readonly withHandle: <E, R>(
    where: Where,
    work: (run: Started) => Effect.Effect<Result, E, R>,
  ) => Effect.Effect<void, never, R>
}

/** Starts, completes and fails a Run of any kind; how each is stored is its `RunStore`'s. */
export class RunFlow {
  static readonly make = <Where, Queued, Started, Result, Run, E>(
    store: RunStore<Where, Queued, Started, Result, Run, E>,
  ): RunFlowShape<Where, Queued, Started, Result, Run> => {
    /**
     * Ends once `run` is found ended or gone. A read that dies is logged and made again, so a
     * moment without the database does not end work already paid for.
     */
    const waitWhileStarted = (run: Started) =>
      store.isStarted(run).pipe(
        Effect.catchDefect((defect) =>
          Effect.logWarning('run not read while it works', Cause.die(defect)).pipe(Effect.as(true)),
        ),
        Effect.delay('2 seconds'),
        Effect.repeat({ while: (isStarted) => isStarted }),
      )

    /**
     * What `work` returns, none where its Run ended first; work that dies as it is ended is logged,
     * as the race drops its exit.
     */
    const runWhileStarted = <E2, R>(run: Started, work: Effect.Effect<Result, E2, R>) =>
      work.pipe(
        Effect.onErrorIf(
          (cause) => Cause.hasInterrupts(cause) && Cause.hasDies(cause),
          (cause) => Effect.logError('work died as its run was ended', cause),
        ),
        Effect.asSome,
        Effect.raceFirst(waitWhileStarted(run).pipe(Effect.as(Option.none<Result>()))),
      )

    return {
      /**
       * Uninterruptible but for the work: an interrupt that lands while the Run starts waits for
       * it, so a started Run is always there to fail, and one that lands while the Run completes
       * waits for the commit, so no `failed` is written beside it.
       */
      withHandle: Effect.fn('RunFlow.withHandle')(
        function* (where, work) {
          const started = yield* store.start(where)
          yield* runWhileStarted(started, work(started)).pipe(
            Effect.interruptible,
            Effect.flatMap((result) =>
              Option.match(result, {
                onNone: () => Effect.logInfo('run skipped'),
                onSome: (returned) => store.complete(started, returned),
              }),
            ),
            Effect.onError((cause) => store.fail(started, cause)),
          )
        },
        Effect.catch((error) =>
          store.isEndedError(error)
            ? Effect.logInfo('run skipped', Cause.fail(error))
            : Effect.logWarning('run failed', Cause.fail(error)),
        ),
        Effect.uninterruptible,
        // An interrupt skips every catch and tap, the queue consumer's log too; this still runs. It
        // stands outside, where an interrupt that waited for a write shows once that is done, so
        // the Run may have ended either way.
        Effect.onErrorIf(
          (cause) => Cause.hasInterrupts(cause),
          (cause) => Effect.logWarning('run interrupted', cause),
        ),
      ),
      // Unheard, the Run would stay queued.
      withSend: (run) => (send) =>
        send.pipe(
          Effect.as(run),
          Effect.catchCause((cause) => store.fail(run, cause)),
        ),
    }
  }
}
