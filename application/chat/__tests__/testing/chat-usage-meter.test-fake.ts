import { Array as Arr, Effect, Layer, Ref } from 'effect'

import { type ChatUsageCaller, ChatUsageMeter } from '#chat/domain/chat-usage-meter.port'

/**
 * A `ChatUsageMeter` that keeps each caller a service billed with the answer of the calls it
 * wrapped, so a case sees which call was billed to whom; it records no request.
 */
export function recordBilledCallers() {
  const billed = Ref.makeUnsafe<
    ReadonlyArray<{ readonly caller: ChatUsageCaller; readonly answer: unknown }>
  >([])
  const layer = Layer.succeed(
    ChatUsageMeter,
    ChatUsageMeter.of({
      billTo: (caller) => (calls) =>
        calls.pipe(
          Effect.tap((answer) => Ref.update(billed, (all) => Arr.append(all, { caller, answer }))),
        ),
    }),
  )
  return { billed: Ref.get(billed), layer }
}
