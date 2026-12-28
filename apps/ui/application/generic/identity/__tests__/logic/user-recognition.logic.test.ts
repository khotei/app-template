import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Story } from 'effect/ui/testing'

import { IdentityUnknownError, RequestInvalidError } from '@app-template/ui-kernel/api'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'
import {
  UserRecognitionLogic,
  UserRecognitionMessage,
} from '#identity/logic/user-recognition.logic'

describe('UserRecognitionLogic', () => {
  it.effect('asks again for a user not recognised, once for two requests', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(UserRecognitionLogic, {})
      story.fail(AuthenticateUser, new RequestInvalidError({ issues: [] }))
      assert.strictEqual(story.model.state._tag, 'NotRecognised')

      story.send(UserRecognitionMessage.RequestedRetry())
      story.keepPending(AuthenticateUser)
      story.send(UserRecognitionMessage.RequestedRetry())

      story.expectExact(AuthenticateUser.make())
      assert.strictEqual(story.model.state._tag, 'Recognising')
      story.resolve(AuthenticateUser, undefined)
      assert.strictEqual(story.model.state._tag, 'Recognised')
    }),
  )

  it.effect('does not ask again for the user of a browser that kept no cookie', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(UserRecognitionLogic, {})
      story.fail(AuthenticateUser, new IdentityUnknownError())

      story.send(UserRecognitionMessage.RequestedRetry())

      assert.strictEqual(story.model.state._tag, 'CookieNotKept')
    }),
  )
})
