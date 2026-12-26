import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect } from 'effect'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { MessageHistoryCases, threeMessages } from '#testing/l18-speed/message-history.test-fixture'
import { MessageHistory, type MessageHistoryModel } from '#ui-learning/l18-speed/message-history'

const box = HtmlLocator.label('Message')

const pinTwo = HtmlLocator.role('button', { name: 'Pin Two' })

/**
 * Three messages drawn one way, and the texts of the rows built since: a row built again has a new
 * number. The numbers themselves say nothing here, as one count goes on from test to test.
 */
const openThree = Effect.fnUntraced(function* (drawing: typeof MessageHistoryModel.Type.drawing) {
  const play = yield* HtmlPlay.fromCase(MessageHistoryCases[drawing])
  const read = (part: 'built' | 'text') =>
    Arr.map(play.root.all(Locator.className(`message-history__${part}`)), (node) =>
      Locator.textOf(node),
    )
  const before = read('built')
  const builtSince = () => {
    const now = read('built')
    return Arr.filter(read('text'), (_, index) => now[index] !== before[index])
  }
  return { builtSince, play }
})

// In turn, as all of them count in the one `built` of the lesson's file.
describe('MessageHistory', { concurrent: false }, () => {
  it.effect.each([
    { built: ['Three', 'Two', 'One'], drawing: 'plain' as const },
    { built: [], drawing: 'lazy' as const },
    { built: [], drawing: 'component' as const },
    { built: ['Three', 'Two', 'One'], drawing: 'virtual' as const },
  ])('a key builds $built in a $drawing list', ({ built, drawing }) =>
    Effect.gen(function* () {
      const { builtSince, play } = yield* openThree(drawing)

      yield* play.type(box, 'H')

      yield* play.expect(box).toHaveValue('H')
      assert.deepStrictEqual(builtSince(), built)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([
    { built: ['Three', 'Two', 'One'], drawing: 'plain' as const },
    { built: ['Two'], drawing: 'lazy' as const },
    { built: ['Two'], drawing: 'component' as const },
    { built: ['Three', 'Two', 'One'], drawing: 'virtual' as const },
  ])('a pin builds $built in a $drawing list', ({ built, drawing }) =>
    Effect.gen(function* () {
      const { builtSince, play } = yield* openThree(drawing)

      yield* play.click(pinTwo)

      yield* play.expect(pinTwo).toHaveAttribute('aria-pressed', 'true')
      assert.deepStrictEqual(builtSince(), built)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([
    { built: ['Three, and more', 'Two', 'One'], drawing: 'plain' as const },
    { built: ['Three, and more', 'Two', 'One'], drawing: 'lazy' as const },
    { built: ['Three, and more'], drawing: 'component' as const },
    { built: ['Three, and more', 'Two', 'One'], drawing: 'virtual' as const },
  ])('a refresh builds $built in a $drawing list', ({ built, drawing }) =>
    Effect.gen(function* () {
      const { builtSince, play } = yield* openThree(drawing)

      yield* play.click(HtmlLocator.role('button', { name: 'Refresh' }))

      yield* play.expect(Locator.text('Three, and more')).toExist()
      assert.deepStrictEqual(builtSince(), built)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes a pin back by the button that set it, its word the same', () =>
    Effect.gen(function* () {
      const { play } = yield* openThree('plain')
      yield* play.click(pinTwo)

      yield* play.click(pinTwo)

      yield* play.expect(pinTwo).toHaveAttribute('aria-pressed', 'false')
      yield* play.expect(pinTwo).toHaveText('Pin')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the element of a message that a new one pushes down', () =>
    Effect.gen(function* () {
      const { play } = yield* openThree('plain')
      const before = play.root.get(pinTwo)

      // An `effect/ui` message sent from outside, as if a server had answered.
      play.root.send({
        _tag: 'ReceivedMessages',
        messages: [{ id: 'm4', isPinned: false, text: 'Four' }, ...threeMessages],
      })

      yield* play.expect(Locator.text('Four')).toExist()
      assert.strictEqual(play.root.get(pinTwo), before)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect("shows the Model's draft in the box", () =>
    Effect.gen(function* () {
      const { play } = yield* openThree('plain')

      yield* play.expect(box).toHaveValue('What is a Scope?')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // The library's own check, for a list whose rows have no number.
  it.effect('reuses each lazy row while nothing has changed', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(MessageHistory, {})

      scene.click(HtmlLocator.role('button', { name: 'lazy' }))

      scene.expectLazyReused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('starts plain and with an empty box, every message drawn, and says what it shows', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(MessageHistoryCases.start)

      yield* play.expect(box).toHaveValue('')
      yield* play.expect(HtmlLocator.role('listitem')).toHaveCount(5000)
      yield* play.expect(Locator.attr('aria-pressed', 'true')).toHaveText('plain')
      yield* play.expect(Locator.tag('p')).toHaveText(/^The number/)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // How many is the library's to say, and on the page it follows the height. The place of the
  // rest is their number times `itemSize`, 40.
  it.effect('draws the top of a virtual list, and holds the place of the rest', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(MessageHistoryCases.start)

      yield* play.click(HtmlLocator.role('button', { name: 'virtual' }))

      const drawn = play.root.all(HtmlLocator.role('listitem')).length
      const first = play.expect(Locator.attr('aria-posinset', '1'))
      assert.isBelow(drawn, 50)
      yield* first.toHaveText(/^Message 5000/)
      yield* first.toHaveAttribute('aria-setsize', '5000')
      yield* play
        .expect(HtmlLocator.role('list'))
        .toHaveAttribute('style', new RegExp(`padding-block-end:${(5000 - drawn) * 40}px`))
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
