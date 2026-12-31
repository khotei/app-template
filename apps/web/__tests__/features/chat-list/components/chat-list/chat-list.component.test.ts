import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Result, Schema } from 'effect'
import { TestClock } from 'effect/testing'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand, HtmlMount } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { chatId } from '@app-template/domain/chat/testing'
import { IdentityUnknownError } from '@app-template/ui/api-client'
import {
  answerDown,
  answerJson,
  invalidError,
  scriptApi,
  unanswered,
  unreachedError,
} from '@app-template/ui/api-client/testing'
import { ListChats } from '@app-template/ui/chat'
import {
  apiChat,
  apiTitledChatAt,
  olderChat,
  titledChat,
  titledChatAt,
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
const newestPage = { items: [titledChat], nextCursor: Option.some(olderChat.id) }
const oldestPage = { items: [olderChat], nextCursor: Option.none() }
const bothChatsPage = { ...oldestPage, items: [titledChat, olderChat] }

/** What a chat's own read follows: a Scene reads each list at the epoch. */
const after = DateTime.makeUnsafe(0)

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

const Refresh = Command.make('Refresh', {}, () => ListChats.invalidate())
const ListAndRefreshMessage = UiSchema.TaggedEnum({ ClickedRefresh: {} })

/** The list, and beside it what has it read again, as a new question does. */
const ListAndRefresh = Html.component({
  message: ListAndRefreshMessage,
  model: Schema.Struct({}),
  name: 'ListAndRefresh',
}).make({
  init: () => ({}),
  update: { ClickedRefresh: ($) => $.run(Refresh.make().pipe(Command.asNoop)) },
  view: (h) =>
    h.div.children(
      ChatList(h, { props: { path: chat } }),
      h.button.on('click', ListAndRefreshMessage.ClickedRefresh()).children('Refresh'),
    ),
})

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
        .loadFailed('recognition', invalidError)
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
        .loadFailed('recognition', invalidError, { waiting: true })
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
        .loaded('chats', [{ ...oldestPage, items: [] }])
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
        .loaded('chats', [{ ...oldestPage, items: [startedChat, olderChat] }])
        .keepPending('own')
        .expect(mark)
        .toHaveAttribute('aria-label', 'The assistant is replying')
        .loaded('own', { after, chatId }, titledChat)
        .expect(mark)
        .toBeAbsent()
    }),
  )

  it.effect('marks a chat whose reply failed', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [{ ...oldestPage, items: [titledChatAt('failed'), olderChat] }])
        .expect(mark)
        .toHaveAttribute('aria-label', 'Reply failed')
    }),
  )

  it.effect('marks a chat again once a later read of the list says a reply is to come', () => {
    const { userId } = apiChat
    const answerPage = answerJson({ items: [apiTitledChatAt('started')], nextCursor: null })
    const { layer } = scriptApi({
      'GET /chats': [answerPage, answerPage],
      [`GET /chats/${chatId}`]: [answerJson(apiTitledChatAt('completed')), unanswered],
      'GET /identity': [answerJson({ userId })],
      'POST /identity': [answerJson({ userId }, 201)],
    })
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Component.provide(ListAndRefresh, layer), {})
      yield* play.expect(row).toHaveCount(1)
      yield* play.expect(mark).toBeAbsent()
      yield* TestClock.adjust('1 second')

      yield* play.click(HtmlLocator.role('button', { name: 'Refresh' }))

      yield* play.expect(mark).toHaveAttribute('aria-label', 'The assistant is replying')
    }).pipe(Effect.provide(TestHost.layer()))
  })

  it.effect('reads older chats once the end comes near, and not before', () =>
    Effect.gen(function* () {
      const scene = yield* openKnownList

      scene
        .loaded('chats', [newestPage])
        .mounted(HtmlMount.OnScreen, false)
        .expect(loading)
        .toBeAbsent()
        .mounted(HtmlMount.OnScreen, true)
        .expect(loading)
        .toHaveCount(1)
        .loadedMore('chats', oldestPage)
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
        .loaded('chats', [newestPage])
        .mounted(HtmlMount.OnScreen, true)
        .loadMoreFailed('chats', unreachedError)
        .expect(said)
        .toHaveText('Older chats could not be read.')
        .expect(Locator.text(/Weekend in Lisbon.*Older chats could not be read\./))
        .toHaveCount(1)
        .click(tryAgain)
        .resolve(HtmlCommand.Focus, { found: true })
        .loadedMore('chats', oldestPage)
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
