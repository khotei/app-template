import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { DraftPreviewCases } from '#testing/l04-view-functions/draft-preview.test-fixture'

const userBubble = Locator.attr('data-author', 'user')

/*
 * ⚛️ Testing Library renders a presentational component alone. A piece has no instance to mount, so
 *    each test drives the component that calls it.
 * ⚠️ The host applies no CSS. Where a class lands is all a test can see of a style.
 */
describe('DraftPreview', () => {
  it.effect('shows the message as the user types it', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(DraftPreviewCases.empty)

      yield* play.type(HtmlLocator.label('Message'), 'What is a piece?')

      yield* play.expect(Locator.text('What is a piece?')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect("shows the Model's text in the box", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(DraftPreviewCases.typed)

      yield* play.expect(HtmlLocator.label('Message')).toHaveValue('What is a piece?')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows no message of the user while the box holds only spaces', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(DraftPreviewCases.blank)

      yield* play.expect(userBubble).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('draws one bubble for two authors', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(DraftPreviewCases.typed)

      const assistantBubble = Locator.attr('data-author', 'assistant')
      const name = Locator.className('message-bubble__author')
      yield* play.expect(name.pipe(Locator.inside(assistantBubble))).toHaveText('Assistant')
      yield* play.expect(name.pipe(Locator.inside(userBubble))).toHaveText('You')
      yield* play.expect(Locator.text('Hi! What would you like to know?')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect("keeps the card's class beside the one its caller adds", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(DraftPreviewCases.empty)

      const chat = Locator.and(Locator.className('card'), Locator.className('draft-preview__chat'))
      yield* play.expect(chat).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect("puts the caller's class on the text, inside the frame", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(DraftPreviewCases.typed)

      yield* play.expect(Locator.className('draft-preview__unsent')).toHaveText('What is a piece?')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
