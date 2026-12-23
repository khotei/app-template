import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Fiber, Layer, Struct } from 'effect'

import { ReplyToMessageUseCase } from '@app-template/application/chat'
import {
  MessageNotFoundError,
  RunNotFoundError,
  RunStartedError,
} from '@app-template/application/chat/domain'
import { UserMessageCreated } from '@app-template/application/chat/queues'
import { chatId, holdCall, owner, queuedRun } from '@app-template/application/chat/testing'
import { LlmError } from '@app-template/kernel/llm/model'
import { recordLogs } from '@app-template/packages/testing'

import { ReplyToMessageHandler } from '#queues/chat/reply-to-message.handler'

const reply = ReplyToMessageHandler.handle(
  new UserMessageCreated({
    chatId: queuedRun.chatId,
    messageId: queuedRun.userMessageId,
    userId: queuedRun.userId,
  }),
)

/** The reply use case answering every reply with `answer`. */
const replyingWith = (
  answer: Effect.Effect<void, LlmError | MessageNotFoundError | RunNotFoundError | RunStartedError>,
) => Layer.mock(ReplyToMessageUseCase, { reply: () => answer })

describe('ReplyToMessageHandler.handle', () => {
  it.effect("asks the reply of the event's message, its chat and its user", () => {
    const asked: Array<unknown> = []
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(asked, [
        { chatId: queuedRun.chatId, userId: owner, userMessageId: queuedRun.userMessageId },
      ])
    }).pipe(
      Effect.provide(
        Layer.mock(ReplyToMessageUseCase, {
          reply: (where) => Effect.sync(() => void asked.push(where)),
        }),
      ),
    )
  })

  it.effect('ends on LlmError with a warning', () => {
    const error = new LlmError({ message: '401 invalid x-api-key' })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Warn', message: 'reply failed' }],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([replyingWith(Effect.fail(error)), logger]))
  })

  it.effect("skips a message with no active Run, logged under the event's ids", () => {
    const error = new RunNotFoundError({ where: { userMessageId: queuedRun.userMessageId } })
    const { logs, layer: logger } = recordLogs('messageId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
        [
          {
            annotations: { chatId, messageId: queuedRun.userMessageId, userId: owner },
            level: 'Info',
            message: 'reply skipped',
          },
        ],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([replyingWith(Effect.fail(error)), logger]))
  })

  it.effect("skips a message not found, logged under the event's ids", () => {
    const error = new MessageNotFoundError({ id: queuedRun.userMessageId })
    const { logs, layer: logger } = recordLogs('messageId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
        [
          {
            annotations: { chatId, messageId: queuedRun.userMessageId, userId: owner },
            level: 'Info',
            message: 'reply skipped',
          },
        ],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([replyingWith(Effect.fail(error)), logger]))
  })

  it.effect('ends on a Run a dead worker left started with a warning', () => {
    const error = new RunStartedError({ id: queuedRun.id })
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Warn', message: 'reply failed' }],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([replyingWith(Effect.fail(error)), logger]))
  })

  it.effect('dies on a defect, logging nothing', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const exit = yield* reply.pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(logs, [])
    }).pipe(Effect.provide([replyingWith(Effect.die('no run was updated')), logger]))
  })

  it.effect('interrupted while it replies warns once, with the interrupt', () => {
    const held = holdCall()
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const running = yield* Effect.forkChild(reply)
      yield* held.reached
      yield* Fiber.interrupt(running)

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Warn', message: 'reply interrupted' }],
      )
    }).pipe(Effect.provide([replyingWith(held.hold.pipe(Effect.andThen(Effect.never))), logger]))
  })
})
