import { describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option, Schema } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand, HtmlMount } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { chatId, firstMessage, sureMessage } from '@app-template/domain/chat/testing'
import { IdentityUnknownError } from '@app-template/ui/api-client'
import {
  answerDown,
  answerJson,
  type ApiAnswer,
  invalidError,
  scriptApi,
  unreachedError,
} from '@app-template/ui/api-client/testing'
import {
  apiFirstMessageAt,
  apiMessagePage,
  apiSureMessage,
  chatNotFoundError,
  firstMessageAt,
  firstQuestion,
  messagePage,
  messagesPath,
} from '@app-template/ui/chat/testing'

import {
  OlderMessages,
  OlderMessagesNoDeps,
  oldestRef,
} from '#features/chat/components/older-messages/older-messages.component'

const props = { chatId, from: sureMessage.id, takesRead: true }
const sureText = 'Sure.'
const surePage = messagePage([sureMessage], Option.some(firstMessage.id))
const firstPage = messagePage([firstMessageAt('completed')])
const answerSure = answerJson(apiMessagePage([apiSureMessage], firstMessage.id))
const answerFirst = answerJson(apiMessagePage([apiFirstMessageAt('completed')]))

const message = HtmlLocator.role('listitem')
/** The message itself, not the innermost element that holds its text. */
const sure = Locator.make('the message "Sure."', (root) =>
  Arr.filter(message.all(root), (node) => Locator.textOf(node) === sureText),
)
const list = HtmlLocator.role('list', { name: 'Older messages' })
const edge = HtmlLocator.role('group', { name: 'Older messages' })
const loading = HtmlLocator.role('status', { name: 'Loading…' })
const region = HtmlLocator.role('status').pipe(Locator.and(Locator.not(Locator.attr('aria-label'))))
const said = region.pipe(Locator.and(Locator.text(/./)))
const alert = HtmlLocator.role('alert')
/** What asks for a page as it comes on the screen. */
const strip = Locator.tag('div').pipe(Locator.and(Locator.attr('aria-hidden', 'true')))
const tryAgain = HtmlLocator.role('button', { name: 'Try again' })

const show = HtmlLocator.role('button', { name: 'Show' })

const ShownOlderMessage = UiSchema.TaggedEnum({ ClickedShow: {} })

/** The older messages under a button that takes them away and draws them anew, as a page left does. */
const ShownOlder = Html.component({
  message: ShownOlderMessage,
  model: Schema.Struct({ shown: Schema.Boolean }),
  name: 'ShownOlder',
}).make({
  init: () => ({ shown: true }),
  update: { ClickedShow: ($) => $.evolve({ shown: !$.model.shown }) },
  view: (h, { shown }) =>
    h.div.children(
      h.button.on('click', ShownOlderMessage.ClickedShow()).children('Show'),
      shown && OlderMessages(h, { props }),
    ),
})

const openOlder = HtmlScene.make(OlderMessagesNoDeps, props)

/** The older messages once the first page of them is read. */
const openReadOlder = Effect.map(openOlder, (scene) =>
  scene.mounted(HtmlMount.OnScreen, true).loaded('older', [surePage]),
)

/** The older messages over an api that gives `pages` in their order, their reader at the edge. */
const playOlder = (...pages: ReadonlyArray<ApiAnswer>) => {
  const { layer } = scriptApi({ [`GET ${messagesPath}`]: pages })
  return Effect.tap(HtmlPlay.make(Component.provide(OlderMessages, layer), props), (play) =>
    play.mounted(HtmlMount.OnScreen, true),
  )
}

describe('OlderMessages', () => {
  it.effect('are not asked for while their reader is far from them', () =>
    Effect.gen(function* () {
      const scene = yield* openOlder

      scene
        .mounted(HtmlMount.OnScreen, false)
        .expect(region)
        .toHaveCount(1)
        .expect(loading)
        .toBeAbsent()
    }),
  )

  it.effect('are read page by page as their reader comes near, the oldest shown first', () =>
    Effect.gen(function* () {
      const scene = yield* openReadOlder

      scene
        .expect(list)
        .toHaveText(sureText)
        .mounted(HtmlMount.OnScreen, true)
        .loadedMore('older', firstPage)
        .expect(list)
        .toHaveText(`${firstQuestion}${sureText}`)
        .expect(loading)
        .toBeAbsent()
    }),
  )

  it.effect('say that a page was not read, over those that were', () =>
    Effect.gen(function* () {
      const scene = yield* openReadOlder

      scene
        .mounted(HtmlMount.OnScreen, true)
        .loadMoreFailed('older', unreachedError)
        .expect(said)
        .toHaveText('Older messages could not be read.')
        .expect(tryAgain)
        .toHaveCount(1)
        .expect(message)
        .toHaveCount(1)
    }),
  )

  it.effect('are asked for again by another try, with no scroll to what takes the focus', () =>
    Effect.gen(function* () {
      const opened = yield* openReadOlder
      const scene = opened.mounted(HtmlMount.OnScreen, true).loadMoreFailed('older', unreachedError)

      scene
        .click(tryAgain)
        .expectExact(HtmlCommand.focus(oldestRef, () => Component.noop, { preventScroll: true }))
        .resolve(HtmlCommand.Focus, { found: true })
        .expect(said)
        .toBeAbsent()
        .expect(loading)
        .toHaveCount(1)
        .loadedMore('older', firstPage)
        .expect(message)
        .toHaveCount(2)
    }),
  )

  it.effect.each([
    { error: invalidError, name: 'refused', text: 'Older messages could not be read.' },
    { error: chatNotFoundError, name: 'of a chat gone', text: 'Chat not found.' },
  ])('says of a page $name what is wrong, and offers no other try', ({ error, text }) =>
    Effect.gen(function* () {
      const scene = yield* openReadOlder

      scene
        .mounted(HtmlMount.OnScreen, true)
        .loadMoreFailed('older', error)
        .expect(alert)
        .toHaveText(text)
        .expect(tryAgain)
        .toBeAbsent()
        .expect(message)
        .toHaveCount(1)
    }),
  )

  it.effect('keep what was read for a user unknown, which a notice says', () =>
    Effect.gen(function* () {
      const scene = yield* openReadOlder

      scene
        .mounted(HtmlMount.OnScreen, true)
        .loadMoreFailed('older', new IdentityUnknownError())
        .expect(alert)
        .toBeAbsent()
        .expect(tryAgain)
        .toBeAbsent()
        .expect(message)
        .toHaveCount(1)
    }),
  )

  it.effect('stay, and no more are asked for, once the chat can be read no more', () =>
    Effect.gen(function* () {
      const scene = yield* openReadOlder

      scene
        .mounted(HtmlMount.OnScreen, false)
        .expect(strip)
        .toHaveCount(1)
        .props({ ...props, takesRead: false })
        .expect(message)
        .toHaveCount(1)
        .expect(strip)
        .toBeAbsent()
    }),
  )

  it.effect.each([
    { error: unreachedError, name: 'not read' },
    { error: chatNotFoundError, name: 'of a chat gone' },
  ])('say no more of a page $name once the chat can be read no more', ({ error }) =>
    Effect.gen(function* () {
      const opened = yield* openReadOlder
      const scene = opened.mounted(HtmlMount.OnScreen, true).loadMoreFailed('older', error)

      scene
        .props({ ...props, takesRead: false })
        .expect(message)
        .toHaveCount(1)
        .expect(said)
        .toBeAbsent()
        .expect(alert)
        .toBeAbsent()
        .expect(tryAgain)
        .toBeAbsent()
    }),
  )

  it.effect('are read on past the pages held from before their reader left', () => {
    const { layer } = scriptApi({ [`GET ${messagesPath}`]: [answerSure, answerFirst] })
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Component.provide(ShownOlder, layer), {})
      yield* play.mounted(HtmlMount.OnScreen, true)
      yield* play.expect(message).toHaveCount(1)
      yield* play.click(show)
      yield* play.click(show)
      yield* play.expect(message).toBeAbsent()

      yield* play.mounted(HtmlMount.OnScreen, true)

      yield* play.expect(message).toHaveCount(2)
    }).pipe(Effect.provide(TestHost.layer()))
  })

  it.effect('has the focus on the oldest message shown as the one before is asked for again', () =>
    Effect.gen(function* () {
      const play = yield* playOlder(answerSure, answerDown, answerFirst)
      yield* play.mounted(HtmlMount.OnScreen, true)
      yield* play.focus(tryAgain)

      yield* play.click(tryAgain)

      yield* play.expect(message).toHaveCount(2)
      yield* play.expect(sure).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('has the focus where they start as the first page is asked for again', () =>
    Effect.gen(function* () {
      const play = yield* playOlder(answerDown, answerSure)
      yield* play.focus(tryAgain)

      yield* play.click(tryAgain)

      yield* play.expect(message).toHaveCount(1)
      yield* play.expect(edge).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
