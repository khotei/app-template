import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'

import type { ChatCompaction } from '#chat/domain/chat-llm/chat-compaction-builder'
import { ChatMessagePromptBuilder } from '#chat/domain/chat-llm/chat-message-prompt-builder'
import { ChatPromptBuilder } from '#chat/domain/chat-llm/chat-prompt-builder'
import { ChatCompactor } from '#chat/services/chat-compactor'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  assistantMessageAt,
  assistantOverloaded,
  owner,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const asked = userMessageAt(1, 'x'.repeat(300))
const lastKept = userMessageAt(3, 'x'.repeat(100))

/**
 * A compaction that keeps the last message and summarises the two before it, after the old summary.
 */
const compaction: ChatCompaction = {
  compacted: Option.some({ headMessageId: asked.id, summary: 'A summary.' }),
  remain: [lastKept],
  toSummarise: [asked, assistantMessageAt(2, 'x'.repeat(100))],
}

// No repository is mocked: a read or a write the summary makes dies, failing the case.
describe('ChatCompactor', () => {
  describe('compact', () => {
    it.effect(
      "summarises the messages a compaction leaves out, with the summary the context had, billed to the chat's user, and returns the summary with the first message kept, reading and writing nothing",
      () => {
        const assistant = recordChatAssistant({
          summary: Effect.succeed('A newer summary.'),
        })
        const meter = recordBilledOwners()
        return Effect.gen(function* () {
          const compactor = yield* ChatCompactor

          const compacted = yield* compactor.compact(owner, compaction)

          assert.deepStrictEqual(yield* assistant.summaryPrompts, [
            ChatPromptBuilder.buildSummaryPrompt(
              ChatMessagePromptBuilder.buildPrompt({
                compacted: compaction.compacted,
                messages: compaction.toSummarise,
              }),
            ),
          ])
          assert.deepStrictEqual(yield* meter.billed, [
            {
              answer: 'A newer summary.',
              owner: { purpose: LlmUsagePurpose.make('summary'), userId: owner },
            },
          ])
          assert.deepStrictEqual(compacted, {
            headMessageId: lastKept.id,
            summary: 'A newer summary.',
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
        const compactor = yield* ChatCompactor

        const error = yield* compactor.compact(owner, compaction).pipe(Effect.flip)

        assert.strictEqual(error, assistantOverloaded)
      }).pipe(
        Effect.provide(
          layerChatTest({}, { assistant: assistant.layer, meter: recordBilledOwners().layer }),
        ),
      )
    })
  })
})
