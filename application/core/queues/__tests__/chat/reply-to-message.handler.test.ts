import { assert, describe, it } from '@effect/vitest'
import { Effect, Exit, Layer, Option } from 'effect'
import { Spy } from 'effect/testing'

import type { StartedRun } from '@app-template/domain/chat'
import { chatId, owner, queuedRun, runUsage, startedRun } from '@app-template/domain/chat/testing'
import { ranWith, recordLogs } from '@app-template/packages/testing'

import { ReplyRunFlow, ReplyToMessageUseCase } from '#chat'
import { UserMessageCreated } from '#chat/queues'
import { ReplyToMessageHandler } from '#queues/chat/reply-to-message.handler'

const handle = ReplyToMessageHandler.handle(
  new UserMessageCreated({
    chatId: queuedRun.chatId,
    messageId: queuedRun.userMessageId,
    runId: queuedRun.id,
    userId: queuedRun.userId,
  }),
)

/** The flow handling each Run as `withHandle` does; the handler sends nothing through it. */
const layerReplyRunFlowTest = (withHandle: ReplyRunFlow['Service']['withHandle']) =>
  Layer.mock(ReplyRunFlow, {
    withHandle,
    // `withSend` returns a function, not an effect, so `Layer.mock` asks for it.
    withSend: () => () => Effect.die(new Error('the case sends no event')),
  })

describe('ReplyToMessageHandler.handle', () => {
  it.effect("hands the flow the event's Run, its chat and its user, and the reply as work", () => {
    const handled = Spy.effect((_where: unknown) => Effect.void)
    const asked = Spy.effect((_run: StartedRun) =>
      Effect.succeed({ compacted: Option.none(), text: 'Sure.', usage: runUsage }),
    )
    return Effect.gen(function* () {
      yield* handle

      assert.deepStrictEqual(yield* ranWith(handled), [
        { chatId: queuedRun.chatId, id: queuedRun.id, userId: owner },
      ])
      assert.deepStrictEqual(yield* ranWith(asked), [startedRun])
    }).pipe(
      Effect.provide([
        Layer.mock(ReplyToMessageUseCase, { reply: asked }),
        layerReplyRunFlowTest((where, work) =>
          handled(where).pipe(Effect.andThen(work(startedRun)), Effect.asVoid, Effect.orDie),
        ),
      ]),
    )
  })

  it.effect("ends as the flow does, what that logs under the event's ids", () => {
    const { logs, layer: logger } = recordLogs('messageId', 'runId', 'chatId', 'userId')
    return Effect.gen(function* () {
      yield* handle

      assert.deepStrictEqual(logs, [
        {
          annotations: {
            chatId,
            messageId: queuedRun.userMessageId,
            runId: queuedRun.id,
            userId: owner,
          },
          level: 'Info',
          message: 'run skipped',
        },
      ])
    }).pipe(
      Effect.provide([
        Layer.mock(ReplyToMessageUseCase, {}),
        layerReplyRunFlowTest(() => Effect.logInfo('run skipped')),
        logger,
      ]),
    )
  })

  it.effect('dies on a defect, logging nothing', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const exit = yield* handle.pipe(Effect.exit)

      assert.isTrue(Exit.hasDies(exit))
      assert.deepStrictEqual(logs, [])
    }).pipe(
      Effect.provide([
        Layer.mock(ReplyToMessageUseCase, {}),
        layerReplyRunFlowTest(() => Effect.die('no run was updated')),
        logger,
      ]),
    )
  })
})
