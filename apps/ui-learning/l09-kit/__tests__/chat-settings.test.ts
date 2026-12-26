import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatSettingsCases } from '#testing/l09-kit/chat-settings.test-fixture'

const card = Locator.className('chat-settings')
const full = HtmlLocator.role('heading', { name: 'Layers, 12 messages' }).pipe(Locator.inside(card))
const emptied = HtmlLocator.role('heading', { name: 'Layers, 0 messages' }).pipe(
  Locator.inside(card),
)
const dialog = HtmlLocator.role('alertdialog', { name: 'Delete every message?' })

// Two buttons have this name, and on the page the dialog shuts the other one off.
const confirm = HtmlLocator.role('button', { name: 'Delete messages' }).pipe(
  Locator.and(Locator.className('confirm-dialog__confirm')),
)

describe('ChatSettings', () => {
  it.effect.each([
    { archived: true, label: 'Archived', notifying: true },
    { archived: false, label: 'Notify me of replies', notifying: false },
  ])('turns "$label" over and leaves the other switch', ({ archived, label, notifying }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)

      yield* play.click(HtmlLocator.role('switch', { name: label }))

      yield* play
        .expect(HtmlLocator.role('switch', { checked: archived, name: 'Archived' }))
        .toExist()
      yield* play
        .expect(HtmlLocator.role('switch', { checked: notifying, name: 'Notify me of replies' }))
        .toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('asks before it deletes', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)

      yield* play.click(HtmlLocator.role('button', { name: 'Delete messages' }))

      yield* play.expect(dialog).toExist()
      yield* play.expect(full).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('deletes the messages once the user confirms', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatSettingsCases.confirming)

      yield* play.click(confirm)

      yield* play.expect(dialog).toBeAbsent()
      yield* play.expect(emptied).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
