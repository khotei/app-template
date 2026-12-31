import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Result } from 'effect'
import { Component } from 'effect/ui'
import { HtmlCommand, HtmlMount } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { IdentityUnknownError } from '@app-template/ui/api-client'
import {
  answerDown,
  answerJson,
  scriptApi,
  unreachedError,
} from '@app-template/ui/api-client/testing'
import {
  apiChat,
  chatId,
  olderChat,
  olderChatPage,
  titledChat,
  titledChatAt,
  titledChatPage,
} from '@app-template/ui/chat/testing'

import {
  ChatList,
  ChatListEvent,
  ChatListNoDeps,
  ReadChatsAgain,
} from '#features/chat-list/components/chat-list/chat-list.component'
import { PagesRoute } from '#pages/pages.route'

const chat = PagesRoute.Chat.href({ params: { chatId } })
const startedChat = titledChatAt('started')
const bothChatsPage = { ...olderChatPage, items: [titledChat, olderChat] }

const openList = HtmlScene.make(ChatListNoDeps, { path: chat })

/** The list once the api knows the user. */
const openKnownList = Effect.map(openList, (scene) => scene.loaded('recognition', undefined))

const row = HtmlLocator.role('listitem')
const link = HtmlLocator.role('link')
const currentLink = link.pipe(Locator.and(Locator.attr('aria-current', 'page')))
const mark = HtmlLocator.role('img')
const loading = HtmlLocator.role('status', { name: 'Loading your chats…' })
const tryAgain = HtmlLocator.role('button', { name: 'Try again' })

/** The two regions that say how the reads go, which stand before they have a text. */
const region = HtmlLocator.role('status').pipe(Locator.and(Locator.not(Locator.attr('aria-label'))))
const said = region.pipe(Locator.and(Locator.text(/./)))

/** The list over an api that knows the user, and gives `pages` in their order. */
const playList = (pages: NonNullable<Parameters<typeof scriptApi>[0][string]>) => {
  const { userId } = apiChat
  const { layer } = scriptApi({
    'GET /chats': pages,
    'GET /identity': [answerJson({ userId })],
    'POST /identity': [answerJson({ userId }, 201)],
  })
  return HtmlPlay.make(Component.provide(ChatList, layer), { path: chat })
}

const apiAt = (id: string, title: string) => ({
  ...apiChat,
  id,
  run: { ...apiChat.run, assistantMessageId: apiChat.run.userMessageId, status: 'completed' },
  title,
})
const apiPortoChat = apiAt('0192d4e0-7b3a-7c00-8000-000000000021', 'A day in Porto')
const apiLisbonChat = apiAt(chatId, 'Weekend in Lisbon')
const apiQueueChat = apiAt(olderChat.id, 'A queue on SQS or in Postgres')

describe('ChatList', () => {
  it.effect('loads, the chats not asked for, until the api knows the user', () =>
    Effect.gen(function* () {
      const scene = yield* openList

      scene.keepPending('recognition').expect(loading).toHaveCount(1)

      assert.deepStrictEqual(
        Arr.filterMap(scene.current.queryInfo(), ({ args, name }) =>
          args === undefined ? Result.succeed(name) : Result.failVoid,
        ),
        ['chats'],
      )
    }),
  )

  it.effect('says nothing where the user is not recognised, which the page says', () =>
    Effect.gen(function* () {
      const scene = yield* openList

      scene
        .loadFailed('recognition', unreachedError)
        .expect(Locator.text(/./))
        .toBeAbsent()
        .expect(HtmlLocator.role('status'))
        .toBeAbsent()
    }),
  )

  it.effect('loads again while the user not recognised is asked for by another try', () =>
    Effect.gen(function* () {
      const scene = yield* openList

      scene
        .loadFailed('recognition', unreachedError, { waiting: true })
        .expect(loading)
        .toHaveCount(1)
    }),
  )

  it.effect('has the regions of what fails before there is a text or a chat', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene.keepPending('chats').expect(region).toHaveCount(2).expect(said).toBeAbsent()
    }),
  )

  it.effect('says that the user has no chats yet', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [{ ...olderChatPage, items: [] }])
        .expect(Locator.text('No chats yet'))
        .toHaveCount(1)
        .expect(loading)
        .toBeAbsent()
    }),
  )

  it.effect('links to each chat, to the open one as the current page', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [bothChatsPage])
        .expect(link)
        .toHaveCount(2)
        .expect(currentLink)
        .toHaveText('Weekend in Lisbon')
        .expect(currentLink)
        .toHaveAttribute('href', chat)
    }),
  )

  it.effect('marks a chat whose reply is to come until its own read says it came', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [{ ...olderChatPage, items: [startedChat, olderChat] }])
        .keepPending('own')
        .expect(mark)
        .toHaveAttribute('aria-label', 'The assistant is replying')
        .loaded('own', { after: startedChat.readAt, chatId }, titledChat)
        .expect(mark)
        .toBeAbsent()
    }),
  )

  it.effect('marks a chat whose reply failed', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [{ ...olderChatPage, items: [titledChatAt('failed'), olderChat] }])
        .expect(mark)
        .toHaveAttribute('aria-label', 'Reply failed')
    }),
  )

  it.effect('marks a chat again once a later read of the list says a reply is to come', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList
      const laterChat = { ...startedChat, readAt: DateTime.add(startedChat.readAt, { minutes: 1 }) }

      scene
        .loaded('chats', [{ ...olderChatPage, items: [startedChat] }])
        .loaded('own', { after: startedChat.readAt, chatId }, titledChat)
        .loaded('chats', [{ ...olderChatPage, items: [laterChat] }])
        .keepPending('own')
        .expect(mark)
        .toHaveAttribute('aria-label', 'The assistant is replying')
    }),
  )

  it.effect('reads older chats once the end comes near, and not before', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [titledChatPage])
        .mounted(HtmlMount.OnScreen, false)
        .expect(loading)
        .toBeAbsent()
        .mounted(HtmlMount.OnScreen, true)
        .expect(loading)
        .toHaveCount(1)
        .loadedMore('chats', olderChatPage)
        .expect(loading)
        .toBeAbsent()
        .expect(row)
        .toHaveCount(2)
    }),
  )

  it.effect('offers under the last chat the older ones that were not read', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [titledChatPage])
        .mounted(HtmlMount.OnScreen, true)
        .loadMoreFailed('chats', unreachedError)
        .expect(said)
        .toHaveText('Older chats could not be read.')
        .expect(Locator.text(/Weekend in Lisbon.*Older chats could not be read\./))
        .toHaveCount(1)
        .click(tryAgain)
        .resolve(HtmlCommand.Focus, { found: true })
        .loadedMore('chats', olderChatPage)
        .expect(tryAgain)
        .toBeAbsent()
        .expect(row)
        .toHaveCount(2)
    }),
  )

  it.effect('keeps the chats read before a read that failed, which it offers over them', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [bothChatsPage])
        .loadFailed('chats', unreachedError)
        .expect(said)
        .toHaveText('Your chats could not be read.')
        .expect(Locator.text(/Your chats could not be read\..*Weekend in Lisbon/))
        .toHaveCount(1)
        .expect(row)
        .toHaveCount(2)
        .click(tryAgain)
        .resolve(ReadChatsAgain, undefined)
        .resolve(HtmlCommand.Focus, { found: true })
        .loadFailed('chats', unreachedError, { waiting: true })
        .expect(tryAgain)
        .toBeAbsent()
        .expect(loading)
        .toHaveCount(1)
        .expect(row)
        .toHaveCount(2)
    }),
  )

  it.effect('keeps the chats read before the api knew the user no more, which a notice says', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [bothChatsPage])
        .loadFailed('chats', new IdentityUnknownError())
        .expect(row)
        .toHaveCount(2)
        .expect(said)
        .toBeAbsent()
        .expect(tryAgain)
        .toBeAbsent()
    }),
  )

  it.effect('has the focus on the last chat read as the older ones are asked for again', () =>
    Effect.gen(function* () {
      const play = yield* playList([
        answerJson({ items: [apiPortoChat, apiLisbonChat], nextCursor: olderChat.id }),
        answerDown,
        answerJson({ items: [apiQueueChat], nextCursor: null }),
      ])
      yield* play.mounted(HtmlMount.OnScreen, true)
      yield* play.focus(tryAgain)

      yield* play.click(tryAgain)

      yield* play.expect(row).toHaveCount(3)
      yield* play.expect(currentLink).toHaveText('Weekend in Lisbon')
      yield* play.expect(currentLink).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('has the focus on itself as the whole of it is asked for again', () =>
    Effect.gen(function* () {
      const play = yield* playList([
        answerDown,
        answerJson({ items: [apiLisbonChat], nextCursor: null }),
      ])
      yield* play.focus(tryAgain)

      yield* play.click(tryAgain)

      yield* play.expect(row).toHaveCount(1)
      yield* play.expect(Locator.attr('tabindex', '-1')).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('tells who draws it that a chat was picked, the open one too', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene.loaded('chats', [bothChatsPage]).click(currentLink).emitted(ChatListEvent.PickedChat())
    }),
  )
})
