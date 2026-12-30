import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { recordBilledOwners } from '@app-template/application/usage/testing'
import {
  assistantMessageAt,
  owner,
  summaryMessage,
  userMessageAt,
} from '@app-template/domain/chat/testing'
import { LlmUsagePurpose } from '@app-template/domain/usage'

import { ChatContextSummariser } from '#chat/services/chat-context-summariser'
import { assistantOverloaded, recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'

/** A cut that keeps the last message and summarises the two before it, after the old summary. */
const cut = {
  remain: [userMessageAt(3, 'x'.repeat(100))],
  toSummarise: [
    summaryMessage('A summary.'),
    userMessageAt(1, 'x'.repeat(300)),
    assistantMessageAt(2, 'x'.repeat(100)),
  ],
} as const

// No repository is mocked: a read or a write the summary makes dies, failing the case.
describe('ChatContextSummariser', () => {
  describe('summarise', () => {
    it.effect(
      "summarises the messages a cut leaves out, with the summary the context had, billed to the chat's user, and returns the summary with the first message kept, reading and writing nothing",
      () => {
        const assistant = recordChatAssistant({
          summary: Effect.succeed('A newer summary.'),
        })
        const meter = recordBilledOwners()
        return Effect.gen(function* () {
          const summariser = yield* ChatContextSummariser

          const context = yield* summariser.summarise(owner, cut)

          assert.deepStrictEqual(yield* assistant.summarised, [cut.toSummarise])
          assert.deepStrictEqual(yield* meter.billed, [
            {
              answer: 'A newer summary.',
              owner: { purpose: LlmUsagePurpose.make('summary'), userId: owner },
            },
          ])
          assert.deepStrictEqual(context, {
            compacted: 'A newer summary.',
            headMessageId: cut.remain[0].id,
          })
        }).pipe(
          Effect.provide(layerChatTest({}, { assistant: assistant.layer, meter: meter.layer })),
        )
      },
    )

    it.effect('whose summary fails fails as the assistant did', () => {
      const assistant = recordChatAssistant({
        summary: Effect.fail(assistantOverloaded),
      })
      return Effect.gen(function* () {
        const summariser = yield* ChatContextSummariser

        const error = yield* summariser.summarise(owner, cut).pipe(Effect.flip)

        assert.strictEqual(error, assistantOverloaded)
      }).pipe(
        Effect.provide(
          layerChatTest({}, { assistant: assistant.layer, meter: recordBilledOwners().layer }),
        ),
      )
    })
  })
})
