import { assert, describe, it } from '@effect/vitest'
import { Cause, Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator, Scene } from 'effect/ui/testing'

import { IdentityUnknownError } from '@app-template/ui/api-client'
import { unreachedError } from '@app-template/ui/api-client/testing'
import {
  awaitedMessages,
  chatId,
  chatNotFoundError,
  firstMessageAt,
  firstQuestion,
  repliedMessages,
} from '@app-template/ui/chat/testing'

import { ChatNoDeps } from '#chat/chat.component'
import { AskForm } from '#chat/elements/ask-form/ask-form.component'

/** The chat, with a word in each slot, which its page fills. */
const openChat = HtmlScene.make(
  ChatNoDeps,
  { chatId },
  {
    slots: (h) => ({
      loading: h.p.children('slot loading'),
      notFound: h.p.children('slot not found'),
      unavailable: h.p.children('slot unavailable'),
    }),
  },
)

const alert = HtmlLocator.role('alert')
/** The innermost elements that hold a text. */
const anyText = Locator.text(/./)
const caution = Locator.text('The assistant can be wrong. Check what matters.')
const article = HtmlLocator.role('article', { name: 'Reply' })
const message = HtmlLocator.role('listitem')
const news = HtmlLocator.role('status')
const slot = Locator.text(/^slot/)
const thinking = Locator.text('Thinking')

describe('Chat', () => {
  it.effect('opens with its loading slot, over the form', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene.keepPending('messages').expect(slot).toHaveText('slot loading')

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('draws its messages and the reply to come, over the form', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', awaitedMessages)
        .expect(slot)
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
        .loaded('messages', awaitedMessages)
        .loaded('messages', repliedMessages)
        .expect(news)
        .toHaveText('Reply received')
        .expect(article)
        .toHaveText('Sure.')
        .expect(thinking)
        .toBeAbsent()

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('says that a reply failed, and so under its question', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', awaitedMessages)
        .loaded('messages', [firstMessageAt('failed')])
        .expect(news)
        .toHaveText('Reply failed.')
        .expect(message)
        .toHaveText(`${firstQuestion}Reply failed. Ask again.`)
    }),
  )

  it.effect('says nothing of a reply that was cancelled', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', awaitedMessages)
        .loaded('messages', [firstMessageAt('cancelled')])
        .expect(news)
        .toHaveText('')
        .expect(message)
        .toHaveText(firstQuestion)
    }),
  )

  it.effect('says over the form that a first read failed', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene.loadFailed('messages', unreachedError).expect(slot).toHaveText('slot unavailable')

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect.each([
    { error: unreachedError, name: 'that could not be read', said: 'slot unavailable' },
    { error: chatNotFoundError, name: 'gone', said: 'slot not found' },
  ])('keeps the messages and the form of a chat $name, and says so', ({ error, said }) =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', repliedMessages)
        .loadFailed('messages', error)
        .expect(message)
        .toHaveCount(2)
        .expect(slot)
        .toHaveText(said)

      assert.lengthOf(Scene.children(scene.view, AskForm), 1)
    }),
  )

  it.effect('never found is its slot alone, without a form or a box for one', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loadFailed('messages', chatNotFoundError)
        .expect(slot)
        .toHaveText('slot not found')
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
        .loaded('messages', repliedMessages)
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

  it.effect('says in place of a form that broke that nothing can be sent', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', repliedMessages)
        .childFailure(AskForm, Cause.die('a bug'))
        .expect(alert)
        .toHaveText('No message can be sent now. Reload the page.')
    }),
  )
})
