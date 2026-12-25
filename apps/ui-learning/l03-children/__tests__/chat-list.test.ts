import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatListCases } from '#testing/l03-children/chat-list.test-fixture'

/** The loaded list once the user has renamed "Models" to `title`. */
const renameModels = Effect.fnUntraced(function* (title: string) {
  const play = yield* HtmlPlay.fromCase(ChatListCases.loaded)
  yield* play.click(HtmlLocator.role('button', { name: 'Rename Models' }))
  yield* play.type(HtmlLocator.label('New title of Models'), title)
  yield* play.click(HtmlLocator.role('button', { name: 'Save Models' }))
  return play
})

/*
 * ⚛️ As in Testing Library, the list runs with its real rows. The row's own rules are tested in
 *    `chat-row.test.ts`, and here only what the list adds to them.
 */
describe('ChatList', () => {
  it.effect('shows the new title once a row is renamed', () =>
    Effect.gen(function* () {
      const play = yield* renameModels('Schemas')

      yield* play.expect(Locator.text('Schemas')).toExist()
      yield* play.expect(Locator.text('Models')).toBeAbsent()
      yield* play.expect(Locator.text('Commands')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps the title when another chat has the new one', () =>
    Effect.gen(function* () {
      const play = yield* renameModels('Layers')

      yield* play.expect(Locator.text('Models')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps a draft with its chat once the row above goes', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatListCases.loaded)
      yield* play.click(HtmlLocator.role('button', { name: 'Rename Commands' }))

      yield* play.click(HtmlLocator.role('button', { name: 'Delete Models' }))

      yield* play.expect(HtmlLocator.role('button', { name: 'Rename Models' })).toBeAbsent()
      yield* play.expect(HtmlLocator.label('New title of Commands')).toExist()
      yield* play.expect(HtmlLocator.role('button', { name: 'Rename Layers' })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('closes every draft once they are discarded', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatListCases.loaded)
      yield* play.click(HtmlLocator.role('button', { name: 'Rename Commands' }))
      yield* play.click(HtmlLocator.role('button', { name: 'Rename Layers' }))

      yield* play.click(HtmlLocator.role('button', { name: 'Discard all drafts' }))

      yield* play.expect(HtmlLocator.role('button', { name: 'Rename Commands' })).toExist()
      yield* play.expect(HtmlLocator.role('button', { name: 'Rename Layers' })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps a deleted chat gone once the drafts are discarded', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatListCases.loaded)
      yield* play.click(HtmlLocator.role('button', { name: 'Delete Models' }))

      yield* play.click(HtmlLocator.role('button', { name: 'Discard all drafts' }))

      yield* play.expect(HtmlLocator.role('button', { name: 'Rename Models' })).toBeAbsent()
      yield* play.expect(HtmlLocator.role('button', { name: 'Rename Commands' })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect("shows a broken row's fallback and keeps the others", () =>
    Effect.gen(function* () {
      const play = yield* renameModels('please fail')

      yield* play.expect(HtmlLocator.role('alert')).toHaveText(/^"Models" broke/)
      yield* play.expect(Locator.text('Commands')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('brings a broken row back once the drafts are discarded', () =>
    Effect.gen(function* () {
      const play = yield* renameModels('please fail')

      yield* play.click(HtmlLocator.role('button', { name: 'Discard all drafts' }))

      yield* play.expect(Locator.text('Models')).toExist()
      yield* play.expect(HtmlLocator.role('alert')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
