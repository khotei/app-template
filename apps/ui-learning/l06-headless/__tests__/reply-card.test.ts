import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Html, HtmlCommand } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ReplyCardCases } from '#testing/l06-headless/reply-card.test-fixture'
import { Menu } from '#ui-learning/l06-headless/reply-card'

const trigger = HtmlLocator.role('button', { name: 'Ask again' })

// By the start of the name: the hint, which the caller draws in the item, is part of it.
const items = {
  example: HtmlLocator.role('menuitem', { name: /^Give an example/ }),
  shorter: HtmlLocator.role('menuitem', { name: /^Make it shorter/ }),
  simpler: HtmlLocator.role('menuitem', { name: /^Explain it simpler/ }),
}

/*
 * A second caller, with markup of its own: `view` stands in for `ReplyCard`, so a case sees the
 * menu alone. `fire` sends an event as the browser would, and `scene.defaultPrevented` says whether
 * the browser's own answer to it was cancelled.
 */
const drawMenu = HtmlScene.make(
  Menu,
  { items: ['a', 'b'] },
  {
    elements: Html,
    view: (menu, h) =>
      h.nav.children(
        menu.trigger(h.button).children(menu.open ? 'Close' : 'Open'),
        menu
          .popup(h.div)
          .children(menu.item(h.button, 'a').children('A'), menu.item(h.button, 'b').children('B')),
      ),
  },
)

describe('Menu', () => {
  it.effect('follows the browser when it closes the popup', () =>
    Effect.gen(function* () {
      const scene = yield* drawMenu
      scene.given({ open: true })

      scene.fire(HtmlLocator.role('menu'), 'toggle', {
        newState: 'closed',
        oldState: 'open',
        open: false,
      })

      scene.expect(Locator.text('Open')).toHaveAttribute('aria-expanded', 'false')
    }),
  )

  it.effect('stops the page from scrolling under an arrow', () =>
    Effect.gen(function* () {
      const scene = yield* drawMenu
      scene.given({ open: true })

      scene.fire(Locator.text('A'), 'keydown', { key: 'ArrowDown' })

      assert.isTrue(scene.defaultPrevented)
      // The focus it asked for, or the case ends with work pending.
      scene.resolve(HtmlCommand.Focus, { found: true })
    }),
  )

  it.effect.each([
    { name: 'Tab', pressed: { key: 'Tab' } },
    { name: 'Cmd with an arrow', pressed: { key: 'ArrowDown', meta: true } },
  ])('leaves $name to the browser', ({ pressed }) =>
    Effect.gen(function* () {
      const scene = yield* drawMenu
      scene.given({ open: true })

      scene.fire(Locator.text('A'), 'keydown', pressed).expectIgnored()

      assert.isFalse(scene.defaultPrevented)
    }),
  )

  // By the attribute alone: the test host has no Escape and no click outside.
  it.effect('lets the browser close the popup', () =>
    Effect.gen(function* () {
      const scene = yield* drawMenu

      scene.given({ open: true })

      scene.expect(HtmlLocator.role('menu')).toHaveAttribute('popover', 'auto')
    }),
  )

  it.effect('says that its trigger opens a menu', () =>
    Effect.gen(function* () {
      const scene = yield* drawMenu

      scene.given({ open: false })

      scene.expect(Locator.text('Open')).toHaveAttribute('aria-haspopup', 'menu')
    }),
  )

  // A button with no type submits the form it stands in.
  it.effect.each([
    { part: 'trigger', text: 'Close' },
    { part: 'item', text: 'A' },
  ])('makes its $part a button that submits no form', ({ text }) =>
    Effect.gen(function* () {
      const scene = yield* drawMenu

      scene.given({ open: true })

      scene.expect(Locator.text(text)).toHaveAttribute('type', 'button')
    }),
  )

  /*
   * From here on through `ReplyCard`, the menu's caller on the page: a focus and the browser's own
   * toggle need a whole page, which a `Play` has and a `Scene` has not.
   */
  it.effect('opens once the user clicks the trigger', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)

      yield* play.click(trigger)

      yield* play
        .expect(HtmlLocator.role('button', { expanded: true, name: 'Ask again' }))
        .toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('names the open menu by its trigger', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)

      yield* play.click(trigger)

      yield* play.expect(HtmlLocator.role('menu', { name: /^Ask again/ })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('puts the focus on the first item once the menu opens', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)

      yield* play.click(trigger)

      yield* play.expect(items.simpler).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // One case for each row, `play.focus` its start and `play.press` a key sent where the focus is.
  it.effect.each([
    { from: 'simpler', key: 'ArrowDown', to: 'example' },
    { from: 'shorter', key: 'ArrowDown', to: 'simpler' },
    { from: 'simpler', key: 'ArrowUp', to: 'shorter' },
    { from: 'example', key: 'Home', to: 'simpler' },
    { from: 'example', key: 'End', to: 'shorter' },
  ] as const)('moves the focus from "$from" to "$to" by $key', ({ from, key, to }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
      yield* play.click(trigger)
      yield* play.focus(items[from])

      yield* play.press(key)

      yield* play.expect(items[to]).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('closes on a pick', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
      yield* play.click(trigger)

      yield* play.click(items.example)

      yield* play
        .expect(HtmlLocator.role('button', { expanded: false, name: 'Ask again' }))
        .toExist()
      yield* play.expect(HtmlLocator.role('menu')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('gives the focus back to the trigger after a pick', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
      yield* play.click(trigger)

      yield* play.click(items.example)

      yield* play.expect(trigger).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})

describe('ReplyCard', () => {
  it.effect('draws a hint in an item', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)

      yield* play.click(trigger)

      yield* play.expect(HtmlLocator.role('menuitem', { name: /from real code$/ })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('turns the arrow of the button once the menu opens', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)

      yield* play.click(trigger)

      yield* play.expect(Locator.text('▴')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the ask the user picks', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
      yield* play.click(trigger)

      yield* play.click(items.example)

      yield* play.expect(Locator.text('You asked: Give an example')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
