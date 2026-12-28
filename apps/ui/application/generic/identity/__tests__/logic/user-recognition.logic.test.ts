import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Story } from 'effect/ui/testing'

import { IdentityUnknownError, RequestInvalidError } from '@app-template/ui-kernel/api-client'
import { otherShapeError, unreachedError } from '@app-template/ui-kernel/api-client/testing'

import { AuthenticateUser } from '#identity/commands/authenticate-user.command'
import { UserRecognitionLogic } from '#identity/logic/user-recognition.logic'

describe('UserRecognitionLogic', () => {
  it.effect('holds the page back until the api knows the user', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(UserRecognitionLogic, {})
      assert.strictEqual(story.model.state, 'recognising')

      story.resolve(AuthenticateUser, undefined)

      assert.strictEqual(story.model.state, 'recognised')
    }),
  )

  it.effect.each([
    { error: new IdentityUnknownError(), name: 'a user unknown', state: 'cookieNotKept' },
    { error: unreachedError, name: 'a lost api', state: 'notRecognised' },
    {
      error: new RequestInvalidError({ issues: [] }),
      name: 'a refused call',
      state: 'notRecognised',
    },
    { error: otherShapeError, name: 'an answer of another shape', state: 'notRecognised' },
  ])('ends as $state at $name', ({ error, state }) =>
    Effect.gen(function* () {
      const story = yield* Story.make(UserRecognitionLogic, {})

      story.fail(AuthenticateUser, error)

      assert.strictEqual(story.model.state, state)
    }),
  )
})
