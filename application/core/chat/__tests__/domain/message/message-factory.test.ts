import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { epoch } from '@app-template/packages/testing'

import { MessageFactory } from '#chat/domain/message/message-factory'
import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import { CompletedRun, QueuedRun } from '#chat/domain/run/run.model'
import { completedRun, firstMessage, queuedRun, sureMessage } from '#testing/chat/chat.test-fixture'

/** Neither the clock's time nor a Run's, so a message that took either differs. */
const saidAt = DateTime.makeUnsafe(1000)

/** Before the clock's time, so a message that took its Run's time differs. */
const earlier = { createdAt: DateTime.makeUnsafe(-1000), updatedAt: DateTime.makeUnsafe(-1000) }

describe('MessageFactory.buildUserMessage', () => {
  it.effect("makes the message the Run answers, in that Run's chat, for its owner, said now", () =>
    Effect.gen(function* () {
      const run = new QueuedRun({ ...queuedRun, ...earlier })

      const message = yield* MessageFactory.buildUserMessage(run, { text: firstMessage.text })

      assert.deepStrictEqual(message, new UserMessage({ ...firstMessage, createdAt: epoch, run }))
    }),
  )

  it.effect('gives a message handed whole another Run, its id, text and time kept', () =>
    Effect.gen(function* () {
      const asked = new UserMessage({ ...firstMessage, createdAt: saidAt })

      const message = yield* MessageFactory.buildUserMessage(completedRun, asked)

      assert.deepStrictEqual(message, new UserMessage({ ...asked, run: completedRun }))
    }),
  )
})

describe('MessageFactory.buildAssistantMessage', () => {
  it.effect("makes the message the completed Run names, in that Run's chat, said now", () =>
    Effect.gen(function* () {
      const run = new CompletedRun({ ...completedRun, ...earlier })

      const message = yield* MessageFactory.buildAssistantMessage(run, { text: 'Sure.' })

      assert.deepStrictEqual(
        message,
        new AssistantMessage({ ...sureMessage, createdAt: epoch, run }),
      )
    }),
  )

  it.effect('keeps the time it is given', () =>
    Effect.gen(function* () {
      const message = yield* MessageFactory.buildAssistantMessage(completedRun, {
        createdAt: saidAt,
        text: 'Sure.',
      })

      assert.deepStrictEqual(message, new AssistantMessage({ ...sureMessage, createdAt: saidAt }))
    }),
  )
})
