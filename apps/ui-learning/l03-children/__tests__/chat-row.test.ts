import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Story, TestHost } from 'effect/ui/testing'

import { ChatRowCases } from '#testing/l03-children/chat-row.test-fixture'
import { ChatRow, ChatRowEvents, ChatRowMessage } from '#ui-learning/l03-children/chat-row'

describe('ChatRow', () => {
  it.effect("opens the draft on the chat's title", () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ChatRow, { title: 'Models' })

      story.send(ChatRowMessage.ClickedRename())

      assert.deepStrictEqual(story.model, { draft: Option.some('Models') })
    }),
  )

  /*
   * ⚛️ No `vi.fn()` passed as `onRename`: a `Story` keeps each event the row sent, and `emitted`
   *    takes the next one and compares it.
   * ⚠️ A story may not end with an event nobody took.
   */
  it.effect('closes the draft and asks for its title', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ChatRow, { title: 'Models' })
      story.given({ draft: Option.some('Schemas') })

      story.send(ChatRowMessage.SubmittedDraft())

      assert.deepStrictEqual(story.model, { draft: Option.none() })
      story.emitted(ChatRowEvents.RequestedRename({ title: 'Schemas' }))
    }),
  )

  it.effect('asks for nothing when no draft is open', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ChatRow, { title: 'Models' })
      const before = story.model

      story.send(ChatRowMessage.SubmittedDraft())

      assert.strictEqual(story.model, before)
    }),
  )

  it.effect('shows the draft in the box', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatRowCases.renaming)

      yield* play.expect(HtmlLocator.label('New title of Models')).toHaveValue('Schemas')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
