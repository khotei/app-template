import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, Effect, Option } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator, Scene } from 'effect/ui/testing'

import { chatId, messageId, sureMessage } from '@app-template/domain/chat/testing'
import { IdentityUnknownError } from '@app-template/ui/api-client'
import { unreachedError } from '@app-template/ui/api-client/testing'
import {
  awaitedMessages,
  chatNotFoundError,
  firstMessageAt,
  firstQuestion,
  messagePage,
  repliedMessages,
} from '@app-template/ui/chat/testing'
import { CopyIconButton } from '@app-template/ui/web-kit'

import { AskForm } from '#chat'
import { ChatNoDeps } from '#features/chat/components/chat/chat.component'
import { OlderMessages } from '#features/chat/components/older-messages/older-messages.component'

/** Markdown with a directive and a tag that a reply has no form for. */
const markdownText = '**Lisbon**\n\n::Note\n\n<b>Porto</b>'
const markdownMessages = [
  { ...firstMessageAt('completed'), text: markdownText },
  { ...sureMessage, text: markdownText },
]

/** The newest page of a chat with older messages, `messageId` the first of them. */
const newestPage = messagePage(repliedMessages, Option.some(messageId))

const openChat = HtmlScene.make(ChatNoDeps, { chatId })

const alert = HtmlLocator.role('alert')
/** The innermost elements that hold a text. */
const anyText = Locator.text(/./)
const caution = Locator.text('The assistant can be wrong. Check what matters.')
const article = HtmlLocator.role('article', { name: 'Reply' })
const message = HtmlLocator.role('listitem')
const loading = HtmlLocator.role('status', { name: 'Loading…' })
const news = HtmlLocator.role('status')
const thinking = Locator.text('Thinking')

describe('Chat', () => {
  it.effect('says that it loads, over the form', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene.keepPending('messages').expect(loading).toHaveCount(1)

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('draws its messages and the reply to come, over the form', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(awaitedMessages))
        .expect(loading)
        .toBeAbsent()
        .expect(alert)
        .toBeAbsent()
        .expect(message)
        .toHaveText(firstQuestion)
        .expect(thinking)
        .toHaveCount(1)
        .expect(news)
        .toHaveText('The assistant is replying')

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('says that a reply came, and draws it over the form', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(awaitedMessages))
        .loaded('messages', messagePage(repliedMessages))
        .expect(news)
        .toHaveText('Reply received')
        .expect(article)
        .toHaveText('Sure.')
        .expect(thinking)
        .toBeAbsent()

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('draws a reply from its Markdown, what that has no form for as text', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(markdownMessages))
        .expect(article)
        .toHaveText('Lisbon::Note<b>Porto</b>')
    }),
  )

  it.effect("draws a user's message as it was typed", () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(markdownMessages))
        .expect(Locator.text(markdownText))
        .toHaveCount(1)
    }),
  )

  it.effect('copies a reply as the assistant wrote it', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene.loaded('messages', messagePage(markdownMessages))

      assert.deepStrictEqual(
        Arr.map(Scene.children(scene.view, CopyIconButton), ({ key, props }) => ({ key, props })),
        [{ key: sureMessage.id, props: { label: 'Copy the reply', text: markdownText } }],
      )
    }),
  )

  it.effect('says that a reply failed, and so under its question', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(awaitedMessages))
        .loaded('messages', messagePage([firstMessageAt('failed')]))
        .expect(news)
        .toHaveText('Reply failed')
        .expect(message)
        .toHaveText(`${firstQuestion}Reply failedAsk again.`)
    }),
  )

  it.effect('says nothing of a reply that was cancelled', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(awaitedMessages))
        .loaded('messages', messagePage([firstMessageAt('cancelled')]))
        .expect(news)
        .toHaveText('')
        .expect(message)
        .toHaveText(firstQuestion)
    }),
  )

  it.effect('says over the form that a first read failed', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loadFailed('messages', unreachedError)
        .expect(alert)
        .toHaveText('The messages could not be read. Checking again.')

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect.each([
    {
      error: unreachedError,
      name: 'that could not be read',
      said: 'The messages could not be read. Checking again.',
    },
    { error: chatNotFoundError, name: 'gone', said: 'Chat not found.' },
  ])('keeps the messages and the form of a chat $name, and says so', ({ error, said }) =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(repliedMessages))
        .loadFailed('messages', error)
        .expect(message)
        .toHaveCount(2)
        .expect(alert)
        .toHaveText(said)

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('never found says so and links to a new one, without a form or a box for one', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loadFailed('messages', chatNotFoundError)
        .expect(alert)
        .toHaveText('Chat not found.')
        .expect(HtmlLocator.role('link', { name: 'Start a new chat' }))
        .toHaveAttribute('href', '/')
        .expect(Locator.tag('div').pipe(Locator.and(Locator.text(/^$/))))
        .toBeAbsent()
        .expect(caution)
        .toBeAbsent()

      assert.lengthOf(Scene.children(scene.view, AskForm), 0)
    }),
  )

  it.effect('keeps the messages and the form of a user unknown, and says nothing of it', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(repliedMessages))
        .loadFailed('messages', new IdentityUnknownError())
        .expect(message)
        .toHaveCount(2)
        .expect(anyText)
        .toHaveCount(3)
        .expect(caution)
        .toHaveCount(1)

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('draws its newest messages alone where it has no older ones', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(repliedMessages))
        .expect(HtmlLocator.role('list', { name: 'Newest messages' }))
        .toHaveCount(1)

      assert.lengthOf(Scene.children(scene.view, OlderMessages), 0)
    }),
  )

  it.effect.each([
    { error: unreachedError, name: 'that could not be read', takesRead: true },
    { error: chatNotFoundError, name: 'gone', takesRead: false },
  ])('keeps the older messages of a chat $name, read on: $takesRead', ({ error, takesRead }) =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene.loaded('messages', newestPage).loadFailed('messages', error)

      assert.deepStrictEqual(
        Arr.map(Scene.children(scene.view, OlderMessages), ({ key, props }) => ({ key, props })),
        [{ key: messageId, props: { chatId, from: messageId, takesRead } }],
      )
    }),
  )

  it.effect('says over its messages that a bug broke the older ones', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', newestPage)
        .childFailure(OlderMessages, messageId, Cause.die('a bug'))
        .expect(alert)
        .toHaveText('Older messages could not be read. Reload the page.')
        .expect(message)
        .toHaveCount(2)
    }),
  )

  it.effect('says in place of a form that broke that nothing can be sent', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', messagePage(repliedMessages))
        .childFailure(AskForm, Cause.die('a bug'))
        .expect(alert)
        .toHaveText('No message can be sent now. Reload the page.')
    }),
  )
})
