import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HttpClientError, HttpClientRequest } from 'effect/http'
import { HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { IdentityUnknownError } from '@app-template/ui/api-client'
import { apiUrl } from '@app-template/ui/api-client/testing'

import { IdentityRecognitionNoDeps } from '#identity/components/identity-recognition/identity-recognition.component'

const clientError = new HttpClientError.HttpClientError({
  reason: new HttpClientError.TransportError({ request: HttpClientRequest.get(apiUrl) }),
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
        .loaded('recognition', undefined)
        .expect(slot)
        .toHaveText('slot succeeded')
    }),
  )

  it.effect(
    'holds the page back again, and says no more that the api failed, while it is asked',
    () =>
      Effect.gen(function* () {
        const scene = yield* openRecognition

        scene
          .loadFailed('recognition', clientError, { waiting: true })
          .expect(slot)
          .toHaveText('slot loading')
      }),
  )

  it.effect.each([
    { error: clientError, name: 'an api that failed', said: 'slot api failed' },
    {
      error: new IdentityUnknownError(),
      name: 'a browser that keeps no cookie',
      said: 'slot user unknown',
    },
  ])('draws the slot of $name in place of the page', ({ error, said }) =>
    Effect.gen(function* () {
      const scene = yield* openRecognition

      scene.loadFailed('recognition', error).expect(slot).toHaveText(said)
    }),
  )
})
