import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatSettingsCases } from '#testing/l09-kit/chat-settings.test-fixture'

/*
 * The CSS finds each element by its class, and the kit's mark on it says that the part was put
 * around it. The pieces are drawn by `ChatSettings`, whose first switch alone is on. A press
 * outside, Escape, the focus and the fades are the kit's, and the test host has none of them.
 */
describe('AppKit.SettingSwitch', () => {
  it.effect.each(['setting-switch__button', 'setting-switch__thumb'])(
    'marks %s for the CSS while the switch is on',
    (className) =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)

        const marked = Locator.className(className).pipe(
          Locator.and(Locator.attr('data-checked')),
          Locator.inside(Locator.className('setting-switch')),
        )
        yield* play.expect(marked).toHaveCount(1)
      }).pipe(Effect.provide(TestHost.layer())),
  )
})

describe('AppKit.ConfirmDialog', () => {
  it.effect.each([
    { className: 'confirm-dialog__trigger', mark: 'data-popup-open' },
    { className: 'confirm-dialog__backdrop', mark: 'data-open' },
    { className: 'confirm-dialog__viewport', mark: 'data-open' },
    { className: 'confirm-dialog__popup', mark: 'data-open' },
  ])('marks $className while the dialog is open', ({ className, mark }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.confirming)

      yield* play.expect(Locator.className(className)).toHaveAttribute(mark, '')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says what the answer costs', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.confirming)

      yield* play.expect(HtmlLocator.role('alertdialog')).toHaveAttribute('aria-describedby')
      yield* play.expect(HtmlLocator.role('alertdialog')).toHaveText(/You cannot undo this/)
      // The kit gives an id to the text that describes the dialog, and to no other.
      yield* play
        .expect(Locator.text('The chat stays, empty. You cannot undo this.'))
        .toHaveAttribute('id')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // By the attribute the kit reads: on the page it moves the focus, which the test host does not.
  it.effect('asks for the focus on Cancel', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.confirming)

      yield* play.expect(Locator.className('confirm-dialog__cancel')).toHaveAttribute('autofocus')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('closes on Cancel, and confirms nothing', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.confirming)

      yield* play.click(HtmlLocator.role('button', { name: 'Cancel' }))

      yield* play.expect(HtmlLocator.role('alertdialog')).toBeAbsent()
      yield* play.expect(HtmlLocator.role('heading', { name: 'Layers, 12 messages' })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // A button with no type submits the form it stands in.
  it.effect('makes the red answer a button that submits no form', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.confirming)

      yield* play
        .expect(Locator.className('confirm-dialog__confirm'))
        .toHaveAttribute('type', 'button')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
