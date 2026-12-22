import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { recordBilledOwners } from '@app-template/application/usage/testing'

import { ChatContextSummariser } from '#chat/services/chat-context-summariser'
import { recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import {
  answeredBy,
  assistantMessageAt,
  assistantOverloaded,
  chat,
  firstMessage,
  owner,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

const summaryLead = 'Earlier messages of this conversation are not shown to you. A summary of them:'

const cutBefore = Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id })

// 135 tokens over 500 characters, under a limit of 150: a cut keeps a third, the last message.
const long = userMessageAt(1, 'x'.repeat(300))
const longReply = assistantMessageAt(2, 'x'.repeat(100))
const short = answeredBy(userMessageAt(3, 'x'.repeat(100)))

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

          const cut = yield* summariser.summarise(owner, {
            context: cutBefore,
            messages: [long, longReply, short],
          })

          assert.deepStrictEqual(yield* assistant.summarised, [
            [{ author: 'user', text: `${summaryLead}\n\nA summary.` }, long, longReply],
          ])
          assert.deepStrictEqual(yield* meter.billed, [
            {
              answer: 'A newer summary.',
              owner: { purpose: LlmUsagePurpose.make('summary'), userId: owner },
            },
          ])
          assert.deepStrictEqual(
            cut,
            Option.some({ compacted: 'A newer summary.', headMessageId: short.id }),
          )
        }).pipe(
          Effect.provide(
            layerChatTest(
              {},
              { assistant: assistant.layer, chatContextTokensLimit: 150, meter: meter.layer },
            ),
          ),
        )
      },
    )

    it.effect('whose summary fails fails as the assistant did', () => {
      const assistant = recordChatAssistant({
        summary: Effect.fail(assistantOverloaded),
      })
      return Effect.gen(function* () {
        const summariser = yield* ChatContextSummariser

        const error = yield* summariser
          .summarise(owner, { context: chat.context, messages: [long, longReply, short] })
          .pipe(Effect.flip)

        assert.strictEqual(error, assistantOverloaded)
      }).pipe(
        Effect.provide(
          layerChatTest(
            {},
            {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            },
          ),
        ),
      )
    })

    it.effect('of a context with no message asks for no summary and returns none', () => {
      const assistant = recordChatAssistant()
      return Effect.gen(function* () {
        const summariser = yield* ChatContextSummariser

        const cut = yield* summariser.summarise(owner, { context: chat.context, messages: [] })

        assert.deepStrictEqual(yield* assistant.summarised, [])
        assert.deepStrictEqual(cut, Option.none())
      }).pipe(
        Effect.provide(
          layerChatTest({}, { assistant: assistant.layer, chatContextTokensLimit: 150 }),
        ),
      )
    })
  })
})
