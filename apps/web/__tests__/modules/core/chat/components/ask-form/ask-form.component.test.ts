import { describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { Component } from 'effect/ui'
import { HtmlCommand } from 'effect/ui/html'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { chatId, firstMessage } from '@app-template/domain/chat/testing'
import { IdentityUnknownError } from '@app-template/ui/api-client'
import { invalidError, unreachedError } from '@app-template/ui/api-client/testing'
import { AskMessage, CreateChat } from '@app-template/ui/chat'
import {
  chatNotFoundError,
  firstQuestion,
  runActiveError,
  runLimitError,
  usageBudgetError,
  usageLimitError,
} from '@app-template/ui/chat/testing'

import { AskFormNoDeps } from '#chat/components/ask-form/ask-form.component'
import { askNoticeRef } from '#chat/elements/ask-form/ask-form.view'
import { holdForm } from '#testing/ask-form.test-util'

const field = HtmlLocator.role('textbox', { name: 'Message' })
const notice = HtmlLocator.role('status')
const send = HtmlLocator.role('button', { name: 'Send' })

const text = firstQuestion
const inChat = { chatId: Option.some(chatId), takesAsk: true }
const inNone = { chatId: Option.none(), takesAsk: true }

describe('AskForm', () => {
  it.effect('has the cursor in its field as it opens', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inNone)

      scene.expect(field).toHaveAttribute('autofocus')
    }),
  )

  it.effect('asks by Enter', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .pipe(holdForm)
        .keydown(field, 'Enter')
        .expectDefaultPrevented()
        .expectExact(AskMessage.make({ chatId, text }))
        .pipe(holdForm)
        .resolve(AskMessage, [firstMessage])
        .pipe(holdForm)
    }),
  )

  it.effect.each([
    { details: { shift: true }, name: 'Shift and Enter' },
    { details: { composing: true }, name: 'the Enter that ends a composed word' },
  ])('leaves $name to the field', ({ details }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .pipe(holdForm)
        .keydown(field, 'Enter', details)
        .expectIgnored()
        .expectNone()
    }),
  )

  it.effect.each([
    { name: 'the field, and breaks no line', on: field },
    { name: 'Send', on: send },
  ])('asks no more while Enter is held on $name', ({ on }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .pipe(holdForm)
        .keydown(on, 'Enter', { repeat: true })
        .expectDefaultPrevented()
        .expectNone()
    }),
  )

  it.effect.each([
    {
      error: usageLimitError,
      notice: 'Your message was not sent. Your limit is reached.',
    },
    {
      error: usageBudgetError,
      notice: 'Your message was not sent. The budget all users share is spent.',
    },
    {
      error: runLimitError,
      notice: 'Your message was not sent. Too many of your messages wait for a reply.',
    },
    {
      error: runActiveError,
      notice: 'Your message was not sent. The assistant was still replying.',
    },
    {
      error: chatNotFoundError,
      notice: 'Your message was not sent. The chat does not exist.',
    },
    { error: invalidError, notice: 'Your message was not sent.' },
    { error: new IdentityUnknownError(), notice: 'Your message was not sent.' },
    { error: unreachedError, notice: 'Your message may have been sent.' },
  ])('says "$notice" at $error._tag, in sight', ({ error, notice: said }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .pipe(holdForm)
        .submit(field)
        .pipe(holdForm)
        .fail(AskMessage, error)
        .pipe(holdForm)
        .expectExact(
          HtmlCommand.scrollIntoView(askNoticeRef, () => Component.noop, {
            behavior: 'instant',
            block: 'nearest',
          }),
        )
        .resolve(HtmlCommand.ScrollIntoView, { found: true })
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
        .pipe(holdForm)
        .expect(send)
        .toHaveAttribute('aria-disabled', false)
        .expect(field)
        .toHaveAttribute('aria-invalid', false)
        .expect(notice)
        .toHaveText('')
    }),
  )

  it.effect('asks to shorten a text that is too long, says how long it is, and has Send off', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, 'a'.repeat(20_001))
        .pipe(holdForm)
        .expect(notice)
        .toHaveText('Shorten the message to send it.')
        .expect(field)
        .toHaveAttribute('aria-invalid', 'true')
        .expect(Locator.text('20,001 / 20,000'))
        .toHaveCount(1)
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
          .pipe(holdForm)
          .expect(field)
          .toHaveAttribute('readonly', false)
          .submit(field)
          .pipe(holdForm)
          .keepPending(CreateChat)
          .expect(field)
          .toHaveAttribute('readonly')
          .fail(CreateChat, unreachedError)
          .pipe(holdForm)
          .resolve(HtmlCommand.ScrollIntoView, { found: true })
          .expect(field)
          .toHaveAttribute('readonly', false)
      }),
  )

  it.effect('takes words on while a question is asked in its chat', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, text)
        .pipe(holdForm)
        .submit(field)
        .pipe(holdForm)
        .keepPending(AskMessage)
        .expect(notice)
        .toHaveText('')
        .expect(field)
        .toHaveAttribute('readonly', false)
        .type(field, 'a'.repeat(20_001))
        .pipe(holdForm)
        .expect(notice)
        .toHaveText('Shorten the message to send it.')
        .resolve(AskMessage, [firstMessage])
        .pipe(holdForm)
    }),
  )
})
