import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { encodeRow } from '@app-template/packages/testing'

import type { RunEntitySelectWhere } from '#chat/data/run.entity'
import { Run } from '#chat/domain/run.model'
import { UserRunService } from '#chat/services/user-run.service'
import { chat, owner, queuedRun } from '#testing/chat/chat.test-fixture'
import { layerChatTest } from '#testing/chat/chat.test-layer'

describe('UserRunService', () => {
  it.effect('getOne with a whole Run as its where reads it by its id, chat and owner alone', () => {
    const wheres: Array<RunEntitySelectWhere> = []
    return Effect.gen(function* () {
      const userRuns = yield* UserRunService

      yield* userRuns.getOne(queuedRun)

      assert.deepStrictEqual(wheres, [{ id: queuedRun.id, chatId: chat.id, userId: owner }])
    }).pipe(
      Effect.provide(
        layerChatTest({
          runs: {
            selectOne: (where) =>
              Effect.sync(() => void wheres.push(where)).pipe(
                Effect.andThen(encodeRow(Run)(queuedRun)),
              ),
          },
        }),
      ),
    )
  })
})
