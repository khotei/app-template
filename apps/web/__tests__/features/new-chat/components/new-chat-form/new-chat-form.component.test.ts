import { describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { HtmlCommand } from 'effect/ui/html'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'

import { unreachedError } from '@app-template/ui/api-client/testing'
import { CreateChat } from '@app-template/ui/chat'
import { firstQuestion } from '@app-template/ui/chat/testing'

import { focusAskField, showAskNotice } from '#chat'
import { NewChatFormNoDeps } from '#features/new-chat/components/new-chat-form/new-chat-form.component'
import { holdForm } from '#testing/ask-form.test-util'

const field = HtmlLocator.role('textbox', { name: 'Message' })
const suggestion = HtmlLocator.role('button', { name: 'Draft an email' })

const text = firstQuestion
const inNone = { chatId: Option.none(), takesAsk: true }

describe('NewChatForm', () => {
  it.effect('fills its field with a suggestion picked, and moves the focus there', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(NewChatFormNoDeps, inNone)

      scene
        .click(suggestion)
        .pipe(holdForm)
        .expectExact(focusAskField)
        .resolve(HtmlCommand.Focus, { found: true })
        .expect(field)
        .toHaveValue('Draft an email that moves a meeting to next week')
    }),
  )

  it.effect('offers no suggestion over a draft', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(NewChatFormNoDeps, inNone)

      scene
        .expect(suggestion)
        .toHaveCount(1)
        .type(field, text)
        .pipe(holdForm)
        .expect(suggestion)
        .toBeAbsent()
    }),
  )

  it.effect('asks no more while Enter is held', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(NewChatFormNoDeps, inNone)

      scene
        .type(field, text)
        .pipe(holdForm)
        .keydown(field, 'Enter', { repeat: true })
        .expectDefaultPrevented()
        .expectNone()
    }),
  )

  it.effect('brings what it says of an ask that failed into sight', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(NewChatFormNoDeps, inNone)

      scene
        .type(field, text)
        .pipe(holdForm)
        .submit(field)
        .pipe(holdForm)
        .fail(CreateChat, unreachedError)
        .pipe(holdForm)
        .expectExact(showAskNotice)
        .resolve(HtmlCommand.ScrollIntoView, { found: true })
    }),
  )
})
