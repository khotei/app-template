import { assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { Spy } from 'effect/testing'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'

import {
  ClearOutcome,
  CopyButton,
  CopyButtonMessage,
  CopyIconButton,
  CopyText,
} from '#web-kit/copy-button.component'

const label = 'Copy'
const text = 'const a = 1'

const button = HtmlLocator.role('button', { name: label })
const outcome = HtmlLocator.role('status')

/** Runs `CopyText` over a clipboard that is written by `writeText`, until the case ends. */
const copyOver = (writeText: Clipboard['writeText']) =>
  Effect.gen(function* () {
    yield* Effect.acquireRelease(
      Effect.sync(() => vi.stubGlobal('navigator', { clipboard: { writeText } })),
      () => Effect.sync(() => vi.unstubAllGlobals()),
    )

    return yield* CopyText.make({ text }).effect
  })

describe('CopyButton', () => {
  it.effect.each([
    { ended: CopyButtonMessage.SucceededCopyText(), said: 'Copied' },
    { ended: CopyButtonMessage.FailedCopyText(), said: 'Not copied' },
  ])('says "$said" for a moment at $ended._tag', ({ ended, said }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(CopyButton, { label, text })

      scene
        .click(button)
        .expectExact(CopyText.make({ text }))
        .resolve(CopyText, ended)
        .expect(outcome)
        .toHaveText(said)
        .resolve(ClearOutcome, CopyButtonMessage.CompletedClearOutcome())
        .expect(outcome)
        .toHaveText('')
    }),
  )
})

describe('CopyIconButton', () => {
  it.effect('is named by its label, and says that it copied', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(CopyIconButton, { label, text })

      scene
        .click(button)
        .resolve(CopyText, CopyButtonMessage.SucceededCopyText())
        .expect(outcome)
        .toHaveText('Copied')
        .resolve(ClearOutcome, CopyButtonMessage.CompletedClearOutcome())
    }),
  )
})

// In turn, as each case puts a clipboard of its own in the one global.
describe('CopyText', { concurrent: false }, () => {
  it.effect('writes the text to the clipboard', () =>
    Effect.gen(function* () {
      const writeText = Spy.make((_text: string) => Promise.resolve())

      const message = yield* copyOver(writeText)

      assert.deepStrictEqual(message, CopyButtonMessage.SucceededCopyText())
      assert.deepStrictEqual(Spy.args(writeText), [[text]])
    }),
  )

  it.effect('says that a refused write failed', () =>
    Effect.gen(function* () {
      const message = yield* copyOver(() => Promise.reject(new Error('NotAllowedError')))

      assert.deepStrictEqual(message, CopyButtonMessage.FailedCopyText())
    }),
  )
})
