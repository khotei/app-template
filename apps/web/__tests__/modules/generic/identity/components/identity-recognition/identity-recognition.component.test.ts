import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HttpClientError, HttpClientRequest } from 'effect/http'
import { HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { IdentityUnknownError } from '@app-template/ui/api-client'
import { RecogniseIdentity } from '@app-template/ui/identity'

import { IdentityRecognitionNoDeps } from '#identity/components/identity-recognition/identity-recognition.component'

const unreachedError = new HttpClientError.HttpClientError({
  reason: new HttpClientError.TransportError({ request: HttpClientRequest.get('http://api.test') }),
})

/** The recognition, with a word in each slot, which who draws it fills. */
const openRecognition = HtmlScene.make(
  IdentityRecognitionNoDeps,
  {},
  {
    slots: (h) => ({
      apiFailed: h.p.children('slot api failed'),
      loading: h.p.children('slot loading'),
      succeeded: h.p.children('slot succeeded'),
      userUnknown: h.p.children('slot user unknown'),
    }),
  },
)

const slot = Locator.text(/^slot/)

describe('IdentityRecognition', () => {
  it.effect('holds the page back until the api knows the user', () =>
    Effect.gen(function* () {
      const scene = yield* openRecognition

      scene
        .expect(slot)
        .toHaveText('slot loading')
        .resolve(RecogniseIdentity, undefined)
        .expect(slot)
        .toHaveText('slot succeeded')
    }),
  )

  it.effect.each([
    { error: unreachedError, name: 'an api that failed', said: 'slot api failed' },
    {
      error: new IdentityUnknownError(),
      name: 'a browser that keeps no cookie',
      said: 'slot user unknown',
    },
  ])('draws the slot of $name in place of the page', ({ error, said }) =>
    Effect.gen(function* () {
      const scene = yield* openRecognition

      scene.fail(RecogniseIdentity, error).expect(slot).toHaveText(said)
    }),
  )
})
