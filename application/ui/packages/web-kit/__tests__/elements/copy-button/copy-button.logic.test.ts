import { assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { Spy, TestClock } from 'effect/testing'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { CopyButton } from '#web-kit/elements/copy-button/copy-button.component'
import { CopyButtonMessage, CopyText } from '#web-kit/elements/copy-button/copy-button.logic'

const text = 'const a = 1'

/** A stub of the browser's clipboard, written by `writeText` until the case ends. */
const stubClipboard = (writeText: Clipboard['writeText']) =>
  Effect.acquireRelease(
    Effect.sync(() => vi.stubGlobal('navigator', { clipboard: { writeText } })),
    () => Effect.sync(() => vi.unstubAllGlobals()),
  )

// Both suites in turn, as each case puts a clipboard of its own in the one global.
describe('CopyText', { concurrent: false }, () => {
  it.effect('writes the text to the clipboard', () =>
    Effect.gen(function* () {
      const writeText = Spy.make((_text: string) => Promise.resolve())
      yield* stubClipboard(writeText)

      const message = yield* CopyText.make({ text }).effect

      assert.deepStrictEqual(message, CopyButtonMessage.SucceededCopyText())
      assert.deepStrictEqual(Spy.args(writeText), [[text]])
    }),
  )

  it.effect('says that a refused write failed', () =>
    Effect.gen(function* () {
      yield* stubClipboard(() => Promise.reject(new Error('NotAllowedError')))

      const message = yield* CopyText.make({ text }).effect

      assert.deepStrictEqual(message, CopyButtonMessage.FailedCopyText())
    }),
  )
})

describe('CopyButtonLogic', { concurrent: false }, () => {
  it.effect('keeps the outcome for 1.2 s from the last press', () =>
    Effect.gen(function* () {
      yield* stubClipboard(() => Promise.resolve())
      const play = yield* HtmlPlay.make(CopyButton, { label: 'Copy', text })
      const button = HtmlLocator.role('button', { name: 'Copy' })
      const outcome = HtmlLocator.role('status')

      yield* play.click(button)
      yield* TestClock.adjust('1 second')
      yield* play.click(button)
      yield* TestClock.adjust('1199 millis')
      yield* play.expect(outcome).toHaveText('Copied')
      yield* TestClock.adjust('1 millis')

      yield* play.expect(outcome).toHaveText('')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
