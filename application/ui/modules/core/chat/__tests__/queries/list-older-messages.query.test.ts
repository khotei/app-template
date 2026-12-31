import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Stream } from 'effect'
import { Spy } from 'effect/testing'
import { TestQuery } from 'effect/ui/testing'

import { chatId, firstMessage, sureMessage } from '@app-template/domain/chat/testing'

import { answerDown, answerJson, type ApiAnswer, scriptApi } from '#api-client/testing'
import { ListOlderMessages } from '#chat/queries/list-older-messages.query'
import { apiFirstMessageAt, apiMessagePage, apiSureMessage, messagesPath } from '#chat/testing'

describe('ListOlderMessages', () => {
  it.effect(
    'reads back from the message it is given, each page from where the last one ended',
    () => {
      const readFrom = Spy.make((_cursor: string | null) => {})
      const answerPage =
        (page: ReturnType<typeof apiMessagePage>): ApiAnswer =>
        (request) => {
          readFrom(new URL(request.url).searchParams.get('cursor'))
          return answerJson(page)(request)
        }
      const { layer } = scriptApi({
        [`GET ${messagesPath}`]: [
          answerPage(apiMessagePage([apiSureMessage], firstMessage.id)),
          answerPage(apiMessagePage([apiFirstMessageAt('completed')])),
        ],
      })
      return Effect.gen(function* () {
        const newest = { chatId, from: sureMessage.id }
        yield* ListOlderMessages.get(newest)

        const { hasMore, pages } = yield* ListOlderMessages.loadMore(newest)

        assert.isFalse(hasMore)
        assert.deepStrictEqual(
          Arr.map(ListOlderMessages.items(pages), ({ id }) => id),
          [sureMessage.id, firstMessage.id],
        )
        assert.deepStrictEqual(Spy.args(readFrom), [[sureMessage.id], [firstMessage.id]])
      }).pipe(
        Effect.provide(
          ListOlderMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
        ),
      )
    },
  )

  it.effect.each([
    { name: 'the page is shown again', set: TestQuery.setVisible },
    { name: 'the browser is back online', set: TestQuery.setOnline },
  ])('leaves a first page that failed to another try as $name', ({ set }) => {
    const { layer } = scriptApi({ [`GET ${messagesPath}`]: [answerDown, answerDown] })
    return Effect.gen(function* () {
      const newest = { chatId, from: sureMessage.id }
      yield* Effect.forkScoped(Stream.runDrain(ListOlderMessages.changes(newest)))
      yield* Effect.exit(ListOlderMessages.get(newest))
      yield* set(false)

      yield* set(true)

      assert.lengthOf(yield* TestQuery.fetches, 1)
    }).pipe(
      Effect.provide(
        ListOlderMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
      ),
    )
  })
})
