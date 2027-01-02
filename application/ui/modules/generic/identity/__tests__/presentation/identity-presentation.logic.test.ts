import { assert, describe, it } from '@effect/vitest'
import { Exit, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import { IdentityUnknownError } from '#api-client'
import { clientError, invalidError } from '#api-client/testing'
import {
  IdentityPresentation,
  IdentityPresentationPolicy,
} from '#identity/presentation/identity-presentation.logic'

const { ApiFailed, Known, Loading, UserUnknown } = IdentityPresentation

const otherShape = Exit.asVoid(Schema.decodeUnknownExit(Schema.String)(1))

describe('IdentityPresentationPolicy.build', () => {
  it.each([
    { name: 'no answer yet', presentation: Loading(), result: AsyncResult.initial() },
    { name: 'a user recognised', presentation: Known(), result: AsyncResult.success(undefined) },
    {
      name: 'a user recognised, asked for again',
      presentation: Known(),
      result: AsyncResult.success(undefined, { waiting: true }),
    },
    {
      name: 'an api not reached',
      presentation: ApiFailed(),
      result: AsyncResult.fail(clientError),
    },
    {
      name: 'a refused request',
      presentation: ApiFailed(),
      result: AsyncResult.fail(invalidError),
    },
    {
      name: 'an answer of another shape',
      presentation: ApiFailed(),
      result: AsyncResult.fromExit(otherShape),
    },
    {
      name: 'a browser that keeps no cookie',
      presentation: UserUnknown(),
      result: AsyncResult.fail(new IdentityUnknownError()),
    },
    {
      name: 'another try under way after a failure',
      presentation: Loading(),
      result: AsyncResult.fail(clientError, { waiting: true }),
    },
  ])('shows $presentation._tag for $name', ({ presentation, result }) => {
    assert.deepStrictEqual(IdentityPresentationPolicy.build(result), presentation)
  })
})
