import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, Data, Effect, Exit, Fiber, Struct } from 'effect'
import { Spy, TestClock } from 'effect/testing'

import {
  defectsOf,
  holdCall,
  interruptWhileHeld,
  ranWith,
  recordLogs,
} from '@app-template/packages/testing'

import { RunFlow, type RunStore } from '#runs/run-flow'

interface RunOf<Status extends string> {
  readonly id: string
  readonly status: Status
}

type StoredRun = RunOf<'cancelled' | 'failed'>

class RunEndedError extends Data.TaggedError('RunEndedError')<{ readonly id: string }> {}
class RunAbandonedError extends Data.TaggedError('RunAbandonedError')<{ readonly id: string }> {}
class WorkError extends Data.TaggedError('WorkError')<{ readonly id: string }> {}

type Store = RunStore<
  string,
  RunOf<'queued'>,
  RunOf<'started'>,
  string,
  StoredRun,
  RunAbandonedError | RunEndedError
>

const id = 'run-1'
const queued: RunOf<'queued'> = { id, status: 'queued' }
const started: RunOf<'started'> = { id, status: 'started' }
const failed: RunOf<'failed'> = { id, status: 'failed' }

const runEnded = new RunEndedError({ id })
const runAbandoned = new RunAbandonedError({ id })
const workFailed = new WorkError({ id })

/** The defect a case's work or send dies with. */
const exploded = 'exploded'

/** The defect a store dies with while the database is down. */
const databaseDown = 'the database is down'

/**
 * A recorder standing in for one kind's store: it starts the Run, finds it started and stores each
 * end of it, unless a case gives the answer; it keeps what each end that was stored was handed.
 */
function recordStore({
  complete = Effect.void,
  fail = Effect.succeed(failed),
  isStarted = Effect.succeed(true),
  start = Effect.succeed(started),
}: {
  readonly complete?: Effect.Effect<void, RunEndedError>
  readonly fail?: Effect.Effect<StoredRun>
  readonly isStarted?: Effect.Effect<boolean>
  readonly start?: Effect.Effect<RunOf<'started'>, RunAbandonedError | RunEndedError>
} = {}) {
  const completions = Spy.effect(
    (_end: { readonly run: RunOf<'started'>; readonly result: string }) => Effect.void,
  )
  const failures = Spy.effect(
    (_end: {
      readonly run: RunOf<'queued'> | RunOf<'started'>
      readonly cause: Cause.Cause<unknown>
    }) => Effect.void,
  )
  const starts = Spy.effect((_where: string) => start)
  const store: Store = {
    complete: (run, result) => complete.pipe(Effect.andThen(completions({ result, run }))),
    fail: (run, cause) => fail.pipe(Effect.tap(failures({ cause, run }))),
    isEndedError: (error) => error instanceof RunEndedError,
    isStarted: () => isStarted,
    start: starts,
  }
  return {
    completions: ranWith(completions),
    /** Each failed Run with what its cause names first. */
    failures: ranWith(failures).pipe(
      Effect.map((ends) =>
        Arr.map(ends, ({ cause, run }) => ({ reason: Cause.squash(cause), run })),
      ),
    ),
    flow: RunFlow.make(store),
    starts: ranWith(starts),
  }
}

describe('RunFlow.make', () => {
  describe('withHandle', () => {
    it.effect(
      'starts the Run, hands it to the work and completes it with what that returns',
      () => {
        const { logs, layer: logger } = recordLogs()
        const { completions, failures, flow, starts } = recordStore()
        // Past the first read of the Run, which finds it started, so the work goes on.
        const work = Spy.effect((_run: unknown) =>
          Effect.succeed('the answer').pipe(Effect.delay('3 seconds')),
        )
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(flow.withHandle(id, work))
          yield* TestClock.adjust('3 seconds')
          yield* Fiber.join(running)

          assert.deepStrictEqual(yield* starts, [id])
          assert.deepStrictEqual(yield* ranWith(work), [started])
          assert.deepStrictEqual(yield* completions, [{ result: 'the answer', run: started }])
          assert.deepStrictEqual(yield* failures, [])
          assert.deepStrictEqual(logs, [])
        }).pipe(Effect.provide(logger))
      },
    )

    it.effect.each([
      { error: runEnded, level: 'Info', message: 'run skipped', name: 'has ended' },
      { error: runAbandoned, level: 'Warn', message: 'run failed', name: 'a dead worker left' },
    ] as const)(
      'of a Run that $name asks no work and ends nothing, logged as $message',
      ({ error, level, message }) => {
        const { logs, layer: logger } = recordLogs()
        const { completions, failures, flow } = recordStore({ start: Effect.fail(error) })
        const work = Spy.effect((_run: unknown) => Effect.succeed('the answer'))
        return Effect.gen(function* () {
          yield* flow.withHandle(id, work)

          assert.deepStrictEqual(yield* ranWith(work), [])
          assert.deepStrictEqual(yield* completions, [])
          assert.deepStrictEqual(yield* failures, [])
          assert.deepStrictEqual(
            Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
            [{ level, message }],
          )
          assert.strictEqual(logs[0]?.error, error)
        }).pipe(Effect.provide(logger))
      },
    )

    it.effect('fails the Run with the error its work fails with, and ends', () => {
      const { logs, layer: logger } = recordLogs()
      const { completions, failures, flow } = recordStore()
      return Effect.gen(function* () {
        yield* flow.withHandle(id, () => Effect.fail(workFailed))

        const [failure, ...others] = yield* failures
        assert.deepStrictEqual(failure?.run, started)
        assert.strictEqual(failure?.reason, workFailed)
        assert.deepStrictEqual(others, [])
        assert.deepStrictEqual(yield* completions, [])
        assert.deepStrictEqual(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          [{ level: 'Warn', message: 'run failed' }],
        )
        assert.strictEqual(logs[0]?.error, workFailed)
      }).pipe(Effect.provide(logger))
    })

    it.effect('fails the Run its work dies in, then dies with the same defect, unlogged', () => {
      const { logs, layer: logger } = recordLogs()
      const { failures, flow } = recordStore()
      return Effect.gen(function* () {
        const exit = yield* flow.withHandle(id, () => Effect.die(exploded)).pipe(Effect.exit)

        assert.deepStrictEqual(defectsOf(exit), [exploded])
        assert.deepStrictEqual(yield* failures, [{ reason: exploded, run: started }])
        assert.deepStrictEqual(logs, [])
      }).pipe(Effect.provide(logger))
    })

    it.effect('interrupted at its work fails the Run and ends interrupted, logged once', () => {
      const held = holdCall()
      const { logs, layer: logger } = recordLogs()
      const { completions, failures, flow } = recordStore()
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(
          flow.withHandle(id, () => held.hold.pipe(Effect.as('the answer'))),
        )
        yield* held.reached
        yield* Fiber.interrupt(running)
        const exit = yield* Fiber.await(running)

        assert.isTrue(Exit.hasInterrupts(exit))
        assert.deepStrictEqual(
          Arr.map(yield* failures, ({ run }) => run),
          [started],
        )
        assert.deepStrictEqual(yield* completions, [])
        assert.deepStrictEqual(logs, [
          { annotations: {}, level: 'Warn', message: 'run interrupted' },
        ])
      }).pipe(Effect.provide(logger))
    })

    it.effect('interrupted while the Run starts still starts it, then fails it', () => {
      const held = holdCall()
      const { completions, failures, flow } = recordStore({
        start: held.hold.pipe(Effect.as(started)),
      })
      return Effect.gen(function* () {
        yield* interruptWhileHeld(
          held,
          flow.withHandle(id, () => Effect.succeed('the answer')),
        )

        assert.deepStrictEqual(
          Arr.map(yield* failures, ({ run }) => run),
          [started],
        )
        assert.deepStrictEqual(yield* completions, [])
      })
    })

    it.effect(
      'interrupted while the Run completes completes it, failing nothing, logged once',
      () => {
        const held = holdCall()
        const { logs, layer: logger } = recordLogs()
        const { completions, failures, flow } = recordStore({ complete: held.hold })
        return Effect.gen(function* () {
          yield* interruptWhileHeld(
            held,
            flow.withHandle(id, () => Effect.succeed('the answer')),
          )

          assert.deepStrictEqual(yield* completions, [{ result: 'the answer', run: started }])
          assert.deepStrictEqual(yield* failures, [])
          assert.deepStrictEqual(logs, [
            { annotations: {}, level: 'Warn', message: 'run interrupted' },
          ])
        }).pipe(Effect.provide(logger))
      },
    )

    it.effect('interrupted while a completion that dies runs fails the Run, logged once', () => {
      const held = holdCall()
      const { logs, layer: logger } = recordLogs()
      const { failures, flow } = recordStore({
        complete: held.hold.pipe(Effect.andThen(Effect.die(databaseDown))),
      })
      return Effect.gen(function* () {
        yield* interruptWhileHeld(
          held,
          flow.withHandle(id, () => Effect.succeed('the answer')),
        )

        assert.deepStrictEqual(yield* failures, [{ reason: databaseDown, run: started }])
        assert.deepStrictEqual(logs, [
          { annotations: {}, level: 'Warn', message: 'run interrupted' },
        ])
      }).pipe(Effect.provide(logger))
    })

    it.effect('interrupted while the Run its work died in is failed is logged once', () => {
      const held = holdCall()
      const { logs, layer: logger } = recordLogs()
      const { failures, flow } = recordStore({ fail: held.hold.pipe(Effect.as(failed)) })
      return Effect.gen(function* () {
        yield* interruptWhileHeld(
          held,
          flow.withHandle(id, () => Effect.die(exploded)),
        )

        assert.deepStrictEqual(yield* failures, [{ reason: exploded, run: started }])
        assert.deepStrictEqual(logs, [
          { annotations: {}, level: 'Warn', message: 'run interrupted' },
        ])
      }).pipe(Effect.provide(logger))
    })

    it.effect(
      'ends the work of a Run that ended meanwhile after 2 seconds, storing nothing',
      () => {
        const { logs, layer: logger } = recordLogs()
        const { completions, failures, flow } = recordStore({ isStarted: Effect.succeed(false) })
        const stopped = Spy.effect((_work: string) => Effect.void)
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(
            flow.withHandle(id, () => Effect.never.pipe(Effect.onInterrupt(() => stopped('work')))),
          )
          yield* TestClock.adjust('2 seconds')
          yield* Fiber.join(running)

          assert.deepStrictEqual(yield* ranWith(stopped), ['work'])
          assert.deepStrictEqual(yield* completions, [])
          assert.deepStrictEqual(yield* failures, [])
          assert.deepStrictEqual(logs, [{ annotations: {}, level: 'Info', message: 'run skipped' }])
        }).pipe(Effect.provide(logger))
      },
    )

    it.effect('logs that its work died as its ended Run ended it', () => {
      const { logs, layer: logger } = recordLogs()
      const { flow } = recordStore({ isStarted: Effect.succeed(false) })
      return Effect.gen(function* () {
        const running = yield* Effect.forkChild(
          flow.withHandle(id, () =>
            Effect.never.pipe(Effect.onInterrupt(() => Effect.die(databaseDown))),
          ),
        )
        yield* TestClock.adjust('2 seconds')
        yield* Fiber.join(running)

        assert.sameDeepMembers(logs, [
          { annotations: {}, level: 'Error', message: 'work died as its run was ended' },
          { annotations: {}, level: 'Info', message: 'run skipped' },
        ])
      }).pipe(Effect.provide(logger))
    })

    it.effect('whose Run is found ended as it completes skips it, logged with the refusal', () => {
      const { logs, layer: logger } = recordLogs()
      const { completions, flow } = recordStore({
        complete: Effect.fail(runEnded),
        fail: Effect.succeed({ id, status: 'cancelled' }),
      })
      return Effect.gen(function* () {
        yield* flow.withHandle(id, () => Effect.succeed('the answer'))

        assert.deepStrictEqual(yield* completions, [])
        assert.deepStrictEqual(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          [{ level: 'Info', message: 'run skipped' }],
        )
        assert.strictEqual(logs[0]?.error, runEnded)
      }).pipe(Effect.provide(logger))
    })

    it.effect(
      'whose Run cannot be read while it works still completes it, warning each time',
      () => {
        const { logs, layer: logger } = recordLogs()
        const { completions, failures, flow } = recordStore({ isStarted: Effect.die(databaseDown) })
        return Effect.gen(function* () {
          const running = yield* Effect.forkChild(
            flow.withHandle(id, () => Effect.succeed('the answer').pipe(Effect.delay('5 seconds'))),
          )
          yield* TestClock.adjust('5 seconds')
          yield* Fiber.join(running)

          assert.deepStrictEqual(yield* completions, [{ result: 'the answer', run: started }])
          assert.deepStrictEqual(yield* failures, [])
          assert.deepStrictEqual(logs, [
            { annotations: {}, level: 'Warn', message: 'run not read while it works' },
            { annotations: {}, level: 'Warn', message: 'run not read while it works' },
          ])
        }).pipe(Effect.provide(logger))
      },
    )

    it.effect.each<{
      readonly name: string
      readonly reason: unknown
      readonly work: Effect.Effect<string, WorkError>
    }>([
      { name: 'error', reason: workFailed, work: Effect.fail(workFailed) },
      { name: 'defect', reason: exploded, work: Effect.die(exploded) },
    ])(
      "dies with both its work's $name and why its store cannot write it, settling neither",
      ({ reason, work }) => {
        const { logs, layer: logger } = recordLogs()
        const { flow } = recordStore({ fail: Effect.die(databaseDown) })
        return Effect.gen(function* () {
          const exit = yield* flow.withHandle(id, () => work).pipe(Effect.exit)

          const [first, second, ...others] = defectsOf(exit)
          assert.strictEqual(first, reason)
          assert.strictEqual(second, databaseDown)
          assert.deepStrictEqual(others, [])
          // No typed failure is left to end the handling by, so the queue keeps the message.
          assert.isFalse(Exit.hasFails(exit))
          assert.deepStrictEqual(logs, [])
        }).pipe(Effect.provide(logger))
      },
    )
  })

  describe('withSend', () => {
    it.effect('returns the queued Run once its message is sent, failing nothing', () => {
      const { failures, flow } = recordStore()
      const sent = Spy.effect((_message: string) => Effect.void)
      return Effect.gen(function* () {
        const run = yield* sent('the message').pipe(flow.withSend(queued))

        assert.deepStrictEqual(run, queued)
        assert.deepStrictEqual(yield* ranWith(sent), ['the message'])
        assert.deepStrictEqual(yield* failures, [])
      })
    })

    it.effect.each<{
      readonly name: string
      readonly reason: unknown
      readonly send: Effect.Effect<void, WorkError>
    }>([
      { name: 'is refused', reason: workFailed, send: Effect.fail(workFailed) },
      { name: 'dies', reason: exploded, send: Effect.die(exploded) },
    ])('fails the Run whose send $name, returning it as stored', ({ reason, send }) => {
      const { failures, flow } = recordStore()
      return Effect.gen(function* () {
        const run = yield* send.pipe(flow.withSend(queued))

        const [failure, ...others] = yield* failures
        assert.deepStrictEqual(run, failed)
        assert.deepStrictEqual(failure?.run, queued)
        assert.strictEqual(failure?.reason, reason)
        assert.deepStrictEqual(others, [])
      })
    })
  })
})
