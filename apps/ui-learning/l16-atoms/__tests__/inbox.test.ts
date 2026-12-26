import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Story, TestHost } from 'effect/ui/testing'

import { InboxCases } from '#testing/l16-atoms/inbox.test-fixture'
import { Mute, MuteMessage } from '#ui-learning/l16-atoms/inbox'

const heading = HtmlLocator.role('heading')
const muteButton = HtmlLocator.role('button', { name: 'Mute' })
const unmuteButton = HtmlLocator.role('button', { name: 'Unmute' })

describe('Mute', () => {
  it.effect.each([
    { from: false, name: 'mutes', to: true },
    { from: true, name: 'unmutes', to: false },
  ])('$name on a toggle', ({ from, to }) =>
    Effect.gen(function* () {
      const story = yield* Story.make(Mute, {})
      story.given({ isMuted: from })

      story.send(MuteMessage.ToggledMute())

      assert.deepStrictEqual(story.model, { isMuted: to })
    }),
  )
})

/*
 * ⚛️ `act(() => store.setState(…))`. Here the real feed runs, on the test's clock, and nothing in a
 *    test touches the Atom.
 */
describe('Inbox', () => {
  it.effect('shows a message that comes from outside the tree', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(InboxCases.live)
      yield* play.expect(heading).toHaveText('Unread messages: 0')

      yield* TestClock.adjust('3 seconds')

      yield* play.expect(heading).toHaveText('Unread messages: 1')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says Muted in place of the count once the user mutes', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(InboxCases.live)

      yield* play.click(muteButton)

      yield* play.expect(heading).toHaveText('Muted')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('goes on counting while no component shows the count', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(InboxCases.live)
      yield* TestClock.adjust('3 seconds')

      yield* play.click(muteButton)
      yield* TestClock.adjust('6 seconds')
      yield* play.click(unmuteButton)

      yield* play.expect(heading).toHaveText('Unread messages: 3')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('writes the count that the feed goes on from', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(InboxCases.live)
      yield* TestClock.adjust('6 seconds')

      yield* play.click(HtmlLocator.role('button', { name: 'Mark all read' }))

      yield* play.expect(heading).toHaveText('Unread messages: 0')
      yield* TestClock.adjust('3 seconds')
      yield* play.expect(heading).toHaveText('Unread messages: 1')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
