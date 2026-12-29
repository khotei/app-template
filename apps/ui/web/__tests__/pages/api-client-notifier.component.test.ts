import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { ToastProvider } from 'effect/ui/kit'
import { Story } from 'effect/ui/testing'

import { ApiClientListener } from '@app-template/ui-headless/api-client/logic'

import { ApiClientNotifier, noticeId } from '#pages/api-client-notifier.component'

const lost = { method: 'GET', url: 'http://api.test/chats' }
const raised = {
  _tag: 'RequestedAdd',
  toast: { id: noticeId, priority: 'high', timeout: 5000, title: 'The server is not answering' },
} as const

describe('ApiClientNotifier', () => {
  it.effect('raises its notice at a loss, takes it away once none is lost, and again', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ApiClientNotifier, {})

      story
        .shared(ApiClientListener, [lost])
        .sent(ToastProvider, raised)
        .shared(ApiClientListener, [])
        .sent(ToastProvider, { _tag: 'RequestedClose', id: noticeId })
        .shared(ApiClientListener, [lost])
        .sent(ToastProvider, raised)
    }),
  )
})
