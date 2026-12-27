import { assert, describe, it } from '@effect/vitest'

import { apiRoute } from '#ui/ui-api-route'

/** The path a router of `apiRoute` sends the api for `path`, or `path` whole where it takes none. */
const route = (path: string) =>
  new RegExp(apiRoute.match).test(path)
    ? path.replace(new RegExp(apiRoute.rewrite.regex), apiRoute.rewrite.to)
    : path

describe('apiRoute', () => {
  it.each([
    { path: '/api/health', sent: '/health' },
    { path: '/api', sent: '/' },
    { path: '/api?x=1', sent: '/?x=1' },
  ])('sends $path on to the api as $sent', ({ path, sent }) => {
    assert.strictEqual(route(path), sent)
  })

  it.each([{ path: '/apifoo' }, { path: '/api-docs/x' }, { path: '/chats/api' }])(
    'leaves $path to the web',
    ({ path }) => {
      assert.strictEqual(route(path), path)
    },
  )
})
