import { describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'

import { IdentityUnknownError, RequestInvalidError } from '@app-template/ui-kernel/api-client'
import { unreachedError } from '@app-template/ui-kernel/api-client/testing'
import {
  ChatNotFoundError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunActiveError,
  RunLimitReachedError,
} from '@app-template/ui/chat/domain'
import { AskMessage, CreateChat } from '@app-template/ui/chat/logic'
import { chatId, firstMessage, firstQuestion } from '@app-template/ui/chat/testing'

import { AskFormNoDeps } from '#chat/ask-form.component'

const field = HtmlLocator.role('textbox', { name: 'Message' })
const notice = HtmlLocator.role('status')
const send = HtmlLocator.role('button', { name: 'Send' })

const text = firstQuestion
const inChat = { chatId: Option.some(chatId), takesAsk: true }
const inNone = { chatId: Option.none(), takesAsk: true }

describe('AskForm', () => {
  it.effect('sends by Enter, but neither with Shift nor while a word is composed', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .keydown(field, 'Enter', { shift: true })
        .expectIgnored()
        .keydown(field, 'Enter', { composing: true })
        .expectIgnored()
        .expectNone()
        .keydown(field, 'Enter')
        .expectExact(AskMessage.make({ chatId, text }))
        .resolve(AskMessage, [firstMessage])
        .expect(field)
        .toHaveValue('')
    }),
  )

  it.effect.each([
    {
      error: new LlmUsageLimitReachedError(),
      notice: 'Your message was not sent. Your limit is reached.',
    },
    {
      error: new LlmUsageGlobalBudgetReachedError(),
      notice: 'Your message was not sent. The budget all users share is spent.',
    },
    {
      error: new RunLimitReachedError(),
      notice: 'Your message was not sent. Too many of your messages wait for a reply.',
    },
    {
      error: new RunActiveError({ chatId }),
      notice: 'Your message was not sent. The assistant is still replying.',
    },
    {
      error: new ChatNotFoundError({ id: chatId }),
      notice: 'Your message was not sent. The chat does not exist.',
    },
    { error: new RequestInvalidError({ issues: [] }), notice: 'Your message was not sent.' },
    { error: new IdentityUnknownError(), notice: 'Your message was not sent.' },
    { error: unreachedError, notice: 'Your message may have been sent.' },
  ])('says "$notice" at $error._tag', ({ error, notice: said }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .submit(field)
        .fail(AskMessage, error)
        .expect(notice)
        .toHaveText(said)
        .expect(field)
        .toHaveValue(text)
    }),
  )

  it.effect('has Send off, and still in reach of the keyboard, with nothing to send', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .expect(send)
        .toHaveAttribute('aria-disabled', 'true')
        .expect(send)
        .toHaveAttribute('disabled', false)
        .type(field, text)
        .expect(send)
        .toHaveAttribute('aria-disabled', false)
    }),
  )

  it.effect('says that a text is too long, and has Send off', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, 'a'.repeat(20_001))
        .expect(notice)
        .toHaveText('The message is too long.')
        .expect(send)
        .toHaveAttribute('aria-disabled', 'true')
    }),
  )

  it.effect(
    'only reads while a first question makes its chat, and takes words again if that fails',
    () =>
      Effect.gen(function* () {
        const scene = yield* HtmlScene.make(AskFormNoDeps, inNone)

        scene
          .type(field, text)
          .expect(field)
          .toHaveAttribute('readonly', false)
          .submit(field)
          .keepPending(CreateChat)
          .expect(field)
          .toHaveAttribute('readonly')
          .fail(CreateChat, unreachedError)
          .expect(field)
          .toHaveAttribute('readonly', false)
      }),
  )

  it.effect('takes words on while a question is asked in its chat', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .submit(field)
        .keepPending(AskMessage)
        .expect(field)
        .toHaveAttribute('readonly', false)
        .resolve(AskMessage, [firstMessage])
    }),
  )
})
