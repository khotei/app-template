import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Fiber, Layer, Struct } from 'effect'
import { Spy } from 'effect/testing'

import { ReplyToMessageUseCase } from '@app-template/application/chat'
import { UserMessageCreated } from '@app-template/application/chat/queues'
import { holdCall } from '@app-template/application/chat/testing'
import { RunFinishedError, RunNotFoundError, RunStartedError } from '@app-template/domain/chat'
import { chatId, owner, queuedRun } from '@app-template/domain/chat/testing'
import { LlmError } from '@app-template/kernel/llm/model'
import { ranWith, recordLogs } from '@app-template/packages/testing'

import { ReplyToMessageHandler } from '#queues/chat/reply-to-message.handler'

const reply = ReplyToMessageHandler.handle(
  new UserMessageCreated({
    chatId: queuedRun.chatId,
    messageId: queuedRun.userMessageId,
    runId: queuedRun.id,
    userId: queuedRun.userId,
  }),
)

/** The reply use case answering every reply with `answer`. */
const layerReplyToMessageUseCaseTest = (
  answer: Effect.Effect<void, LlmError | RunFinishedError | RunNotFoundError | RunStartedError>,
) => Layer.mock(ReplyToMessageUseCase, { reply: () => answer })

describe('ReplyToMessageHandler.handle', () => {
  it.effect("asks the reply of the event's Run, its chat and its user", () => {
    const asked = Spy.effect((_where: unknown) => Effect.void)
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(yield* ranWith(asked), [
        { chatId: queuedRun.chatId, id: queuedRun.id, userId: owner },
      ])
    }).pipe(Effect.provide(Layer.mock(ReplyToMessageUseCase, { reply: asked })))
  })

  it.effect.each([
    {
      error: new LlmError({ message: '401 invalid x-api-key' }),
      level: 'Warn',
      message: 'reply failed',
      name: 'an LlmError',
    },
    {
      error: new RunStartedError({ id: queuedRun.id }),
      level: 'Warn',
      message: 'reply failed',
      name: 'a Run a dead worker left started',
    },
    {
      error: new RunFinishedError({ id: queuedRun.id }),
      level: 'Info',
      message: 'reply skipped',
      name: 'a Run that has ended',
    },
    {
      error: new RunNotFoundError({ id: queuedRun.id }),
      level: 'Info',
      message: 'reply skipped',
      name: 'a Run not found',
    },
  ] as const)("ends on $name, logged under the event's ids", ({ error, level, message }) => {
    const { logs, layer: logger } = recordLogs('messageId', 'runId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* reply

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
        [
          {
            annotations: {
              chatId,
              messageId: queuedRun.userMessageId,
              runId: queuedRun.id,
              userId: owner,
            },
            level,
            message,
          },
        ],
      )
      assert.strictEqual(logs[0]?.error, error)
    }).pipe(Effect.provide([layerReplyToMessageUseCaseTest(Effect.fail(error)), logger]))
  })

  it.effect('dies on a defect, logging nothing', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const exit = yield* reply.pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(logs, [])
    }).pipe(
      Effect.provide([layerReplyToMessageUseCaseTest(Effect.die('no run was updated')), logger]),
    )
  })

  it.effect('interrupted while it replies warns once', () => {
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
    }).pipe(
      Effect.provide([
        layerReplyToMessageUseCaseTest(held.hold.pipe(Effect.andThen(Effect.never))),
        logger,
      ]),
    )
  })
})
