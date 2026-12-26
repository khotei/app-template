import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlPlay } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { ChatAppCases } from '#testing/l17-routes/chat-app.test-fixture'

/*
 * A file of its own with this one case: a page's code loads once for all the cases of a file, and
 * only the first of them sees it on its way. `frames()` is the text of every screen drawn so far.
 */
describe('ChatApp', () => {
  it.effect('says that it loads until its code is there', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatAppCases.chat)

      assert.deepStrictEqual(play.root.frames(), [
        'All chatsLoading…',
        'All chatsModelsMessageModelsCommandsLayers',
      ])
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
