import { describe, it } from '@effect/vitest'
import { Cause, Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { unreachedError } from '@app-template/ui-kernel/api-client/testing'
import { ChatNotFoundError } from '@app-template/ui/chat/domain'
import { chatId, firstMessageAt, firstQuestion, sureMessage } from '@app-template/ui/chat/testing'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import { AskForm } from '#chat/ask-form.component'
import { ChatNoDeps } from '#chat/chat.component'

const replied = [firstMessageAt('completed'), sureMessage]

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
const article = HtmlLocator.role('article', { name: 'Reply' })
const message = HtmlLocator.role('listitem')
const slot = Locator.text(/^slot/)
const thinking = Locator.text('Thinking')

describe('Chat', () => {
  it.effect('opens with its loading slot, then draws its messages and the reply to come', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .expect(slot)
        .toHaveText('slot loading')
        .loaded('messages', [firstMessageAt('started')])
        .expect(slot)
        .toBeAbsent()
        .expect(message)
        .toHaveText(firstQuestion)
        .expect(thinking)
        .toHaveCount(1)
    }),
  )

  it.effect('says that a reply came, and draws it', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', [firstMessageAt('started')])
        .expect(HtmlLocator.role('status'))
        .toHaveText('The assistant is replying')
        .loaded('messages', replied)
        .expect(HtmlLocator.role('status'))
        .toHaveText('Reply received')
        .expect(article)
        .toHaveText('Sure.')
        .expect(thinking)
        .toBeAbsent()
    }),
  )

  it.effect('says under a question that its reply failed', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', [firstMessageAt('failed')])
        .expect(message)
        .toHaveText(`${firstQuestion}Reply failed. Ask again.`)
    }),
  )

  it.effect.each([
    { error: unreachedError, name: 'that could not be read', said: 'slot unavailable' },
    { error: new ChatNotFoundError({ id: chatId }), name: 'gone', said: 'slot not found' },
  ])('keeps the messages of a chat $name, and says so under them', ({ error, said }) =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', replied)
        .loadFailed('messages', error)
        .expect(message)
        .toHaveCount(2)
        .expect(slot)
        .toHaveText(said)
    }),
  )

  it.effect('keeps the messages of a user unknown, and says nothing of it itself', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', replied)
        .loadFailed('messages', new IdentityUnknownError())
        .expect(message)
        .toHaveCount(2)
        .expect(slot)
        .toBeAbsent()
    }),
  )

  it.effect('says in place of a form that broke that nothing can be sent', () =>
    Effect.gen(function* () {
      const scene = yield* openChat

      scene
        .loaded('messages', replied)
        .childFailure(AskForm, Cause.die('a bug'))
        .expect(alert)
        .toHaveText('No message can be sent now. Reload the page.')
    }),
  )
})
