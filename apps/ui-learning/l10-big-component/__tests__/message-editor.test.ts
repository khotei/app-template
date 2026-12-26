import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Story } from 'effect/ui/testing'

import {
  MessageEditor,
  MessageEditorEvents,
  MessageEditorMessage,
} from '#ui-learning/l10-big-component/message-editor'

describe('MessageEditor', () => {
  it.effect('empties the box and asks to send what was in it', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(MessageEditor, {})
      story.given({ draft: 'What is a Layer?' })

      story.send(MessageEditorMessage.SubmittedDraft())

      assert.deepStrictEqual(story.model, { draft: '' })
      story.emitted(MessageEditorEvents.RequestedSend({ text: 'What is a Layer?' }))
    }),
  )

  it.effect('sends nothing for a blank draft', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(MessageEditor, {})
      story.given({ draft: '  ' })
      const before = story.model

      story.send(MessageEditorMessage.SubmittedDraft())

      assert.strictEqual(story.model, before)
    }),
  )
})
