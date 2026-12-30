import { describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { Component } from 'effect/ui'
import { HtmlCommand } from 'effect/ui/html'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { IdentityUnknownError } from '@app-template/ui/api-client'
import { invalidError, unreachedError } from '@app-template/ui/api-client/testing'
import {
  chatId,
  chatNotFoundError,
  firstMessage,
  firstQuestion,
  runActiveError,
  runLimitError,
  usageBudgetError,
  usageLimitError,
} from '@app-template/ui/chat/testing'
import { AskMessage, CreateChat } from '@app-template/ui/headless/chat'

import { AskFormNoDeps } from '#chat/elements/ask-form/ask-form.component'
import { askFieldRef, askNoticeRef } from '#chat/elements/ask-form/ask-form.view'

const field = HtmlLocator.role('textbox', { name: 'Message' })
const notice = HtmlLocator.role('status')
const send = HtmlLocator.role('button', { name: 'Send' })
const suggestion = HtmlLocator.role('button', { name: 'Draft an email' })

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
        .keydown(field, 'Enter')
        .expectDefaultPrevented()
        .expectExact(AskMessage.make({ chatId, text }))
        .resolve(AskMessage, [firstMessage])
    }),
  )

  it.effect.each([
    { details: { shift: true }, name: 'Shift and Enter' },
    { details: { composing: true }, name: 'the Enter that ends a composed word' },
  ])('leaves $name to the field', ({ details }) =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene.type(field, text).keydown(field, 'Enter', details).expectIgnored().expectNone()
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
        .submit(field)
        .fail(AskMessage, error)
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
        .expect(send)
        .toHaveAttribute('aria-disabled', false)
    }),
  )

  it.effect('asks to shorten a text that is too long, says how long it is, and has Send off', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene
        .type(field, 'a'.repeat(20_001))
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

  it.effect('fills its field with a suggestion picked, and moves the focus there', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inNone)

      scene
        .click(suggestion)
        .expectExact(HtmlCommand.focus(askFieldRef, () => Component.noop))
        .resolve(HtmlCommand.Focus, { found: true })
        .expect(field)
        .toHaveValue('Draft an email that moves a meeting to next week')
    }),
  )

  it.effect('offers no suggestion over a draft', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inNone)

      scene.expect(suggestion).toHaveCount(1).type(field, text).expect(suggestion).toBeAbsent()
    }),
  )

  it.effect('offers no suggestion in a chat', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(AskFormNoDeps, inChat)

      scene.expect(suggestion).toBeAbsent()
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
        .submit(field)
        .keepPending(AskMessage)
        .expect(field)
        .toHaveAttribute('readonly', false)
        .resolve(AskMessage, [firstMessage])
    }),
  )
})
