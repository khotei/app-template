import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatPinsCases } from '#testing/l05-slots/chat-pins.test-fixture'
import { CollapsiblePanel } from '#ui-learning/l05-slots/chat-pins'

const filesSlots = { slots: () => ({ body: 'The files', title: 'Files (3)' }) }

/*
 * ⚛️ `render(<Panel title="Files (3)">The files</Panel>)`. A `Scene` runs one component's `update`
 *    and view with no page around them, and its `slots` stands in for a caller.
 */
describe('CollapsiblePanel', () => {
  it.effect('takes the body off the page once the user clicks Hide, and keeps the title', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(CollapsiblePanel, {}, filesSlots)

      scene.click(HtmlLocator.role('button', { name: 'Hide' }))

      scene.expect(Locator.text('The files')).toBeAbsent()
      scene.expect(HtmlLocator.role('heading')).toHaveText('Files (3)')
      scene
        .expect(HtmlLocator.role('button', { name: 'Show' }))
        .toHaveAttribute('aria-expanded', 'false')
    }),
  )

  it.effect('puts the body back once the user clicks Show', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(CollapsiblePanel, {}, filesSlots)
      scene.given({ isOpen: false })

      scene.click(HtmlLocator.role('button', { name: 'Show' }))

      scene.expect(Locator.text('The files')).toExist()
      scene
        .expect(HtmlLocator.role('button', { name: 'Hide' }))
        .toHaveAttribute('aria-expanded', 'true')
    }),
  )
})

describe('ChatPins', () => {
  it.effect('unpins the message whose button the user clicks inside the panel', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatPinsCases.two)

      yield* play.click(HtmlLocator.role('button', { name: 'Unpin: Props are data' }))

      assert.deepStrictEqual(play.root.model(), {
        pinned: [{ id: 'm1', text: 'Slots are holes' }],
      })
      yield* play.expect(HtmlLocator.role('heading')).toHaveText('Pinned messages (1)')
      yield* play.expect(Locator.text('Slots are holes')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
