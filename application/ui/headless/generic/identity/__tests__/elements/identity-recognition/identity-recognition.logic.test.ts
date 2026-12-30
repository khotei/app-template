import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Story } from 'effect/ui/testing'

import { unreachedError } from '#api-client/testing'
import { RecogniseIdentity } from '#headless/identity/commands/recognise-identity.command'
import {
  IdentityRecognitionLogic,
  IdentityRecognitionState,
} from '#headless/identity/elements/identity-recognition/identity-recognition.logic'

describe('IdentityRecognitionLogic', () => {
  it.effect('holds the page back until the api knows the user', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(IdentityRecognitionLogic, {})
      assert.deepStrictEqual(story.model.state, IdentityRecognitionState.Loading())

      story.resolve(RecogniseIdentity, undefined)

      assert.deepStrictEqual(story.model.state, IdentityRecognitionState.Succeeded())
    }),
  )

  it.effect('keeps the error the recognition ended in', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(IdentityRecognitionLogic, {})

      story.fail(RecogniseIdentity, unreachedError)

      assert.deepStrictEqual(
        story.model.state,
        IdentityRecognitionState.Failed({ error: unreachedError }),
      )
    }),
  )
})
