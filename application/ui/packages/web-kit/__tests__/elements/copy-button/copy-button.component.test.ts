import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'

import { CopyButton, CopyIconButton } from '#web-kit/elements/copy-button/copy-button.component'
import {
  ClearOutcome,
  CopyButtonMessage,
  CopyText,
} from '#web-kit/elements/copy-button/copy-button.logic'

const label = 'Copy'
const text = 'const a = 1'

const button = HtmlLocator.role('button', { name: label })
const outcome = HtmlLocator.role('status')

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
