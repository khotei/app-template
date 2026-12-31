import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Stream } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { TestClock } from 'effect/testing'
import { TestQuery } from 'effect/ui/testing'

import { chatId } from '@app-template/domain/chat/testing'

import { answerJson, type ApiAnswer, scriptApi } from '#api-client/testing'
import { ChatListPresentationPolicy } from '#chat/presentation/chat-list-presentation.logic'
import { ListChats } from '#chat/queries/list-chats.query'
import { apiOlderChat, apiTitledChatAt, olderChat, titledChat } from '#chat/testing'

const newestPage = { items: [apiTitledChatAt('started')], nextCursor: olderChat.id }
const oldestPage = { items: [apiOlderChat], nextCursor: null }

const layerListChatsTest = (api: ReturnType<typeof scriptApi>['layer']) =>
  ListChats.layer.pipe(Layer.provide(api), Layer.provideMerge(TestQuery.layer()))

const OldestPageTest = ListChats.toLayer(
  Effect.succeed(() => Effect.succeed({ items: [olderChat], nextCursor: Option.none() })),
).pipe(Layer.provideMerge(TestQuery.layer()))

/** What each chat of the list kept is read by, where it is read by itself. */
const peekOwnReads = Effect.map(ListChats.peek({}), (read) =>
  Arr.map(
    ChatListPresentationPolicy.findOwnReads(
      AsyncResult.map(read, (pages) => ({
        items: ListChats.items(pages),
        more: { _tag: 'End' as const },
      })),
    ),
    ({ after, chatId }) => ({ after: DateTime.toEpochMillis(after), chatId }),
  ),
)

describe('ListChats', () => {
  it.effect('reads the page after the last by its cursor, until one names none', () => {
    const searches: Array<string> = []
    const answerPage: ApiAnswer = (request) => {
      const { search } = new URL(request.url)
      searches.push(search)
      return answerJson(search === '' ? newestPage : oldestPage)(request)
    }
    const { layer } = scriptApi({ 'GET /chats': [answerPage, answerPage] })
    return Effect.gen(function* () {
      yield* ListChats.get({})

      const { hasMore, pages } = yield* ListChats.loadMore({})

      assert.isFalse(hasMore)
      assert.deepStrictEqual(
        Arr.map(ListChats.items(pages), ({ id }) => id),
        [titledChat.id, olderChat.id],
      )
      assert.deepStrictEqual(searches, ['', `?cursor=${olderChat.id}`])
    }).pipe(Effect.provide(layerListChatsTest(layer)))
  })

  it.effect('has a chat read by itself go on as a page of older chats lands', () => {
    const { layer } = scriptApi({ 'GET /chats': [answerJson(newestPage), answerJson(oldestPage)] })
    return Effect.gen(function* () {
      yield* ListChats.get({})
      const first = yield* peekOwnReads
      yield* TestClock.adjust('1 second')

      yield* ListChats.loadMore({})

      assert.deepStrictEqual(first, [{ after: 0, chatId }])
      assert.deepStrictEqual(yield* peekOwnReads, first)
    }).pipe(Effect.provide(layerListChatsTest(layer)))
  })

  it.effect('has a chat read by itself start anew once the list is read anew', () => {
    const { layer } = scriptApi({ 'GET /chats': [answerJson(newestPage), answerJson(newestPage)] })
    return Effect.gen(function* () {
      yield* ListChats.get({})
      yield* TestClock.adjust('1 second')

      yield* ListChats.invalidate()
      yield* ListChats.get({})

      assert.deepStrictEqual(yield* peekOwnReads, [{ after: 1000, chatId }])
    }).pipe(Effect.provide(layerListChatsTest(layer)))
  })

  it.effect.each([
    { reads: 1, wait: 59_999 },
    { reads: 2, wait: 60_000 },
  ])('is read $reads time(s) by a tab shown again $wait ms after its read', ({ reads, wait }) =>
    Effect.gen(function* () {
      yield* ListChats.changes({}).pipe(Stream.runDrain, Effect.forkScoped)
      yield* TestClock.adjust(0)
      yield* TestQuery.setVisible(false)
      yield* TestClock.adjust(wait)

      yield* TestQuery.setVisible(true)
      yield* TestClock.adjust(0)

      assert.lengthOf(yield* TestQuery.fetches, reads)
    }).pipe(Effect.provide(OldestPageTest)),
  )
})
