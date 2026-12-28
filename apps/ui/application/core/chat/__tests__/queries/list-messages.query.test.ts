import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Stream } from 'effect'
import { TestClock } from 'effect/testing'
import { TestQuery } from 'effect/ui/testing'

import { RequestInvalidError } from '@app-template/ui-kernel/api-client'
import { otherShapeError, unreachedError } from '@app-template/ui-kernel/api-client/testing'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { ChatRepository } from '#chat/infra/chat.repository'
import { ListMessages } from '#chat/queries/list-messages.query'
import { chatId, firstMessageAt, sureMessage } from '#testing/chat/chat.test-fixture'

const awaited = Effect.succeed([firstMessageAt('started')])
const replied = Effect.succeed([firstMessageAt('completed'), sureMessage])
const notFound = Effect.fail(new ChatNotFoundError({ id: chatId }))
const userUnknown = Effect.fail(new IdentityUnknownError())

/** `ListMessages` over reads that end in turn as `ends`; one more is a defect. */
const layerReads = (
  ...ends: ReadonlyArray<ReturnType<ChatRepository['Service']['listMessages']>>
) => {
  const rest = [...ends]

  return ListMessages.layerNoDeps.pipe(
    Layer.provide(
      Layer.mock(ChatRepository, {
        listMessages: () =>
          Effect.suspend(() => rest.shift() ?? Effect.die('one read more than the case scripts')),
      }),
    ),
    Layer.provideMerge(TestQuery.layer()),
  )
}

/** Watches the chat's messages, as a component that shows them does. */
const watch = ListMessages.changes({ chatId }).pipe(
  Stream.runDrain,
  Effect.forkScoped({ startImmediately: true }),
)

const countReads = Effect.map(TestQuery.fetches, (fetches) => fetches.length)

describe('ListMessages', () => {
  it.effect.each([
    { end: awaited, name: '2 s after an answer that awaits a reply', wait: 2000 },
    { end: Effect.fail(unreachedError), name: '10 s after an api not reached', wait: 10_000 },
    {
      end: Effect.fail(new RequestInvalidError({ issues: [] })),
      name: '10 s after a refused request',
      wait: 10_000,
    },
    { end: Effect.fail(otherShapeError), name: '10 s after another shape', wait: 10_000 },
    { end: Effect.die('a defect'), name: '10 s after a defect', wait: 10_000 },
  ])(
    'reads again $name, no sooner',
    ({ end, wait }) =>
      Effect.gen(function* () {
        yield* watch

        yield* TestClock.adjust(wait - 1)
        const before = yield* countReads
        yield* TestClock.adjust(1)
        const after = yield* countReads

        assert.deepStrictEqual({ after, before }, { after: 2, before: 1 })
      }).pipe(Effect.provide(layerReads(end, replied))),
    { fails: true },
  )

  it.effect.each([
    { end: replied, name: 'a reply' },
    { end: notFound, name: 'a chat not found' },
    { end: userUnknown, name: 'a user unknown' },
  ])(
    'reads no more after $name',
    ({ end }) =>
      Effect.gen(function* () {
        yield* watch

        yield* TestClock.adjust('10 minutes')

        assert.strictEqual(yield* countReads, 2)
      }).pipe(Effect.provide(layerReads(awaited, end))),
    { fails: true },
  )

  it.effect.each([
    { end: replied, name: 'its tab is shown after a reply', setBack: TestQuery.setVisible },
    {
      end: userUnknown,
      name: 'its tab is shown after a user unknown',
      setBack: TestQuery.setVisible,
    },
    { end: replied, name: 'it is online after a reply', setBack: TestQuery.setOnline },
  ])(
    'reads no more as $name',
    ({ end, setBack }) =>
      Effect.gen(function* () {
        yield* watch
        yield* setBack(false)
        yield* TestClock.adjust('10 minutes')

        yield* setBack(true)
        yield* TestClock.adjust(0)

        assert.strictEqual(yield* countReads, 1)
      }).pipe(Effect.provide(layerReads(end))),
    { fails: true },
  )

  it.effect.fails('reads nothing in a hidden tab, and the read that fell due as it is shown', () =>
    Effect.gen(function* () {
      yield* watch
      yield* TestQuery.setVisible(false)
      yield* TestClock.adjust('10 minutes')
      const hidden = yield* countReads

      yield* TestQuery.setVisible(true)
      yield* TestClock.adjust(0)

      assert.deepStrictEqual({ hidden, shown: yield* countReads }, { hidden: 1, shown: 2 })
    }).pipe(Effect.provide(layerReads(awaited, replied))),
  )
})
