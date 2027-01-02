import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, Effect, Exit, Option, pipe, Ref, Schema } from 'effect'

import {
  Chat,
  ChatMessagePromptBuilder,
  ChatNotFoundError,
  ChatPromptBuilder,
  type Message,
} from '@app-template/domain/chat'
import {
  answeredBy,
  assistantMessageAt,
  chat,
  chatId,
  firstMessage,
  owner,
  runUsage,
  startedRun,
  userMessageAt,
} from '@app-template/domain/chat/testing'
import { LlmUsagePurpose } from '@app-template/domain/usage'
import { assertSchemaEquals } from '@app-template/packages/testing'

import type { ChatAssistantAnswer } from '#chat/infra/adapters/chat-assistant.llm'
import type { MessagesWhere } from '#chat/infra/data/message.repository'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { assistantOverloaded, recordChatAssistant } from '#testing/chat/chat-assistant.test-fake'
import { recordChatReads } from '#testing/chat/chat-repository.test-fake'
import { layerChatTest } from '#testing/chat/chat.test-layer'
import { recordBilledOwners } from '#usage/testing'

/** The defect the assistant's double dies with. */
const providerExploded = 'provider exploded'

const whatIsThis = userMessageAt(1, 'What is this?')
const aPhoto = assistantMessageAt(2, 'A photo.')
const andAgain = userMessageAt(3, 'And again?')
const andNow = userMessageAt(4, 'And now?')

// 135 tokens over 500 characters, under a limit of 150: a compaction keeps a third, the last
// message.
const long = userMessageAt(1, 'x'.repeat(300))
const longReply = assistantMessageAt(2, 'x'.repeat(100))
const short = userMessageAt(3, 'x'.repeat(100))

/** The reply a case's assistant returns in place of the language model's. */
const sure = {
  text: 'Sure.',
  usage: runUsage,
} satisfies ChatAssistantAnswer<'generateMessageReply'>

/**
 * The reads of a reply, each chat read kept: `asked`, `chat` unless a case gives one, holding
 * `history`; no write is there, so one a reply made would die.
 */
function replyRepositories({
  asked = chat,
  history = [firstMessage],
}: { readonly asked?: Chat; readonly history?: ReadonlyArray<Message> } = {}) {
  const chats = recordChatReads(asked)
  return {
    chatReads: chats.reads,
    mocks: { chats: chats.mock, messages: { select: () => Effect.succeed(history) } },
  }
}

/** A helper: the defects `exit` died with, in the order its cause holds them. */
const defectsOf = (exit: Exit.Exit<unknown, unknown>) =>
  pipe(
    Exit.getCause(exit),
    Option.match({
      onNone: () => [],
      onSome: (cause) => Arr.filter(cause.reasons, (reason) => Cause.isDieReason(reason)),
    }),
    Arr.map((reason) => reason.defect),
  )

const reply = Effect.gen(function* () {
  const replies = yield* ReplyToMessageUseCase
  return yield* replies.reply(startedRun)
})

describe('ReplyToMessageUseCase', () => {
  describe('reply', () => {
    it.effect(
      "returns the assistant's answer to the chat's messages in order, billed to the Run's user",
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const meter = recordBilledOwners()
        const repositories = replyRepositories({ history: [whatIsThis, aPhoto, andAgain, andNow] })
        return Effect.gen(function* () {
          const replied = yield* reply

          assert.deepStrictEqual(replied, { ...sure, compacted: Option.none() })
          assert.deepStrictEqual(yield* assistant.replyPrompts, [
            ChatPromptBuilder.buildReplyPrompt([whatIsThis, aPhoto, andAgain, andNow]),
          ])
          assert.deepStrictEqual(yield* meter.billed, [
            { answer: sure, owner: { purpose: LlmUsagePurpose.make('reply'), userId: owner } },
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, { assistant: assistant.layer, meter: meter.layer }),
          ),
        )
      },
    )

    it.effect('whose assistant fails fails with its error, billing nothing', () => {
      const meter = recordBilledOwners()
      return Effect.gen(function* () {
        const error = yield* reply.pipe(Effect.flip)

        assert.strictEqual(error, assistantOverloaded)
        assert.deepStrictEqual(yield* meter.billed, [])
      }).pipe(
        Effect.provide(
          layerChatTest(replyRepositories().mocks, {
            assistant: recordChatAssistant({ reply: Effect.fail(assistantOverloaded) }).layer,
            meter: meter.layer,
          }),
        ),
      )
    })

    it.effect('whose chat the database finds none of dies, asking no assistant', () => {
      const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assertSchemaEquals(Schema.Array(ChatNotFoundError), defectsOf(exit), [
          new ChatNotFoundError({ id: chatId }),
        ])
        assert.deepStrictEqual(yield* assistant.replyPrompts, [])
      }).pipe(
        Effect.provide(
          layerChatTest(
            { chats: { getOne: (where) => Effect.fail(new ChatNotFoundError({ id: where.id })) } },
            { assistant: assistant.layer },
          ),
        ),
      )
    })

    it.effect(
      "whose prompt and text pass 0.8 of the assistant's tokens limit returns the compacted context, made from its one read of the chat",
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.succeed('A summary.'),
        })
        const repositories = replyRepositories({ history: [long, longReply, short] })
        return Effect.gen(function* () {
          const replied = yield* reply

          assert.deepStrictEqual(replied, {
            ...sure,
            compacted: Option.some({ headMessageId: short.id, text: 'A summary.' }),
          })
          assert.deepStrictEqual(yield* assistant.summaryPrompts, [
            ChatPromptBuilder.buildSummaryPrompt([long, longReply]),
          ])
          assert.deepStrictEqual(yield* repositories.chatReads, [{ id: chatId, userId: owner }])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: recordBilledOwners().layer,
            }),
          ),
        )
      },
    )

    it.effect(
      'whose summary fails, asked with the summary the context had, fails with its error, the reply billed',
      () => {
        const assistant = recordChatAssistant({
          reply: Effect.succeed(sure),
          summary: Effect.fail(assistantOverloaded),
        })
        const meter = recordBilledOwners()
        const compacted = Option.some({ headMessageId: long.id, text: 'Before.' })
        const repositories = replyRepositories({
          asked: new Chat({ ...chat, compacted }),
          history: [long, longReply, short],
        })
        return Effect.gen(function* () {
          const error = yield* reply.pipe(Effect.flip)

          assert.strictEqual(error, assistantOverloaded)
          assert.deepStrictEqual(yield* assistant.summaryPrompts, [
            ChatPromptBuilder.buildSummaryPrompt(
              ChatMessagePromptBuilder.buildPrompt({ compacted, messages: [long, longReply] }),
            ),
          ])
          assert.deepStrictEqual(yield* meter.billed, [
            { answer: sure, owner: { purpose: LlmUsagePurpose.make('reply'), userId: owner } },
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(repositories.mocks, {
              assistant: assistant.layer,
              chatContextTokensLimit: 150,
              meter: meter.layer,
            }),
          ),
        )
      },
    )

    it.effect('whose summary dies dies with its defect', () => {
      const assistant = recordChatAssistant({
        reply: Effect.succeed(sure),
        summary: Effect.die(providerExploded),
      })
      const repositories = replyRepositories({ history: [long, longReply, short] })
      return Effect.gen(function* () {
        const exit = yield* reply.pipe(Effect.exit)

        assert.deepStrictEqual(defectsOf(exit), [providerExploded])
      }).pipe(
        Effect.provide(
          layerChatTest(repositories.mocks, {
            assistant: assistant.layer,
            chatContextTokensLimit: 150,
            meter: recordBilledOwners().layer,
          }),
        ),
      )
    })

    it.effect(
      "after a compaction prompts with the summary and the chat's messages from the start it stored",
      () => {
        const assistant = recordChatAssistant({ reply: Effect.succeed(sure) })
        const answered = answeredBy(short)
        const compacted = Option.some({ headMessageId: answered.id, text: 'A summary.' })
        const messageWheres = Ref.makeUnsafe<ReadonlyArray<MessagesWhere>>([])
        const { mocks } = replyRepositories({ asked: new Chat({ ...chat, compacted }) })
        const messages = {
          select: (where: MessagesWhere) =>
            Ref.update(messageWheres, (all) => Arr.append(all, where)).pipe(Effect.as([answered])),
        }
        return Effect.gen(function* () {
          yield* reply

          assert.deepStrictEqual(yield* Ref.get(messageWheres), [
            { chatId, id: { from: answered.id }, userId: owner },
          ])
          assert.deepStrictEqual(yield* assistant.replyPrompts, [
            ChatPromptBuilder.buildReplyPrompt(
              ChatMessagePromptBuilder.buildPrompt({ compacted, messages: [answered] }),
            ),
          ])
        }).pipe(
          Effect.provide(
            layerChatTest(
              { ...mocks, messages },
              { assistant: assistant.layer, meter: recordBilledOwners().layer },
            ),
          ),
        )
      },
    )
  })
})
