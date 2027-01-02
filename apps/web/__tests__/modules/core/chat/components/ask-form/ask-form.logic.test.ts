import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { Story } from 'effect/ui/testing'

import type { ChatId } from '@app-template/domain/chat'
import { chatId, firstMessage } from '@app-template/domain/chat/testing'
import { IdentityUnknownError } from '@app-template/ui/api-client'
import { invalidError, unreachedError } from '@app-template/ui/api-client/testing'
import { AskMessage, CreateChat } from '@app-template/ui/chat'
import { firstChat, firstQuestion, runLimitError } from '@app-template/ui/chat/testing'

import {
  AskDelivery,
  AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
  AskFormsMessage,
  AskFormsProvider,
} from '#chat/components/ask-form/ask-form.logic'
import { holdForm } from '#testing/ask-form.test-util'

const text = firstQuestion
const longer = `${text} in May`
const inChat = { chatId: Option.some(chatId), takesAsk: true }
const inNone = { chatId: Option.none(), takesAsk: true }

const request = AskFormMessage.RequestedAsk()
const type = (draft: string) => AskFormMessage.UpdatedDraft({ text: draft })

/** What the form of a chat tells `AskFormsProvider` it became. */
const changed = (
  form: Parameters<typeof AskFormPolicy.buildRestored>[0],
  { chatId }: { readonly chatId: Option.Option<ChatId> } = inChat,
) => AskFormsMessage.ChangedForm({ chatId, form })

const refused = AskDelivery.Refused({ error: runLimitError })

describe('AskFormLogic', () => {
  describe('RequestedAsk', () => {
    it.effect('makes a chat of a question asked in none, and says which', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inNone)

        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .expectExact(CreateChat.make({ text }))
          .pipe(holdForm)
          .resolve(CreateChat, firstChat)
          .sent(AskFormsProvider, changed({ delivery: AskDelivery.Idle(), draft: '' }, inNone))
          .emitted({ _tag: 'CreatedChat', chatId })
      }),
    )

    it.effect('asks in its chat', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .expectExact(AskMessage.make({ chatId, text }))
          .pipe(holdForm)
          .resolve(AskMessage, [firstMessage])
          .pipe(holdForm)
      }),
    )

    it.effect('clears the draft once the api took it', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .pipe(holdForm)
          .resolve(AskMessage, [firstMessage])
          .sent(AskFormsProvider, changed({ delivery: AskDelivery.Idle(), draft: '' }))
      }),
    )

    it.effect('asks once while the question is sent', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .pipe(holdForm)
          .keepPending(AskMessage)
          .send(type(longer))
          .pipe(holdForm)
          .send(request)
          .expectExact(AskMessage.make({ chatId, text }))
          .resolve(AskMessage, [firstMessage])
          .pipe(holdForm)
      }),
    )

    it.effect('keeps what is typed on while the question is sent', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .pipe(holdForm)
          .keepPending(AskMessage)
          .send(type(longer))
          .pipe(holdForm)
          .resolve(AskMessage, [firstMessage])
          .sent(AskFormsProvider, changed({ delivery: AskDelivery.Idle(), draft: longer }))
      }),
    )

    it.effect.each([
      { delivery: refused, error: runLimitError, name: 'refused' },
      {
        delivery: AskDelivery.Invalid(),
        error: invalidError,
        name: 'the api took as invalid',
      },
      {
        delivery: AskDelivery.UserUnknown(),
        error: new IdentityUnknownError(),
        name: 'of a user unknown',
      },
      { delivery: AskDelivery.Lost(), error: unreachedError, name: 'whose answer was lost' },
    ])('keeps the draft of an ask $name', ({ delivery, error }) =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .pipe(holdForm)
          .fail(AskMessage, error)
          .sent(AskFormsProvider, changed({ delivery, draft: text }))
      }),
    )
  })

  describe('PickedSuggestion', () => {
    it.effect('fills an empty draft', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inNone)

        story
          .send(AskFormMessage.PickedSuggestion({ text: longer }))
          .sent(AskFormsProvider, changed({ delivery: AskDelivery.Idle(), draft: longer }, inNone))
      }),
    )

    it.effect("leaves the user's own words", () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inNone)
        story.send(type(text)).pipe(holdForm)

        story.send(AskFormMessage.PickedSuggestion({ text: longer }))

        assert.isEmpty(story.current.sent)
      }),
    )
  })

  describe('UpdatedDraft', () => {
    it.effect.each([
      { delivery: AskDelivery.Idle(), error: runLimitError, name: 'a refusal' },
      {
        delivery: AskDelivery.Idle(),
        error: invalidError,
        name: 'an invalid call',
      },
      { delivery: AskDelivery.Idle(), error: unreachedError, name: 'a lost answer' },
      {
        delivery: AskDelivery.UserUnknown(),
        error: new IdentityUnknownError(),
        name: 'a user unknown',
      },
    ])('leaves $delivery._tag after $name', ({ delivery, error }) =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)
        story
          .send(type(text))
          .pipe(holdForm)
          .send(request)
          .pipe(holdForm)
          .fail(AskMessage, error)
          .pipe(holdForm)

        story.send(type(longer)).sent(AskFormsProvider, changed({ delivery, draft: longer }))
      }),
    )
  })
})

describe('AskFormPolicy.buildAsk', () => {
  it.each([
    { delivery: AskDelivery.Idle(), name: 'a first ask' },
    { delivery: refused, name: 'an ask refused' },
    { delivery: AskDelivery.Invalid(), name: 'an ask taken as invalid' },
    { delivery: AskDelivery.Lost(), name: 'an ask whose answer was lost' },
  ])('asks the draft at $name', ({ delivery }) => {
    const ask = AskFormPolicy.buildAsk({ delivery, draft: text }, inChat)

    assert.deepStrictEqual(ask, Option.some(text))
  })

  it.each([
    { draft: ' \n', name: 'a blank text' },
    { draft: 'a'.repeat(20_001), name: 'a text too long' },
    { name: 'a chat that takes none', takesAsk: false },
    { delivery: AskDelivery.Asking(), name: 'an ask still out' },
    { delivery: AskDelivery.UserUnknown(), name: 'a user unknown' },
  ])(
    'asks nothing for $name',
    ({ delivery = AskDelivery.Idle(), draft = text, takesAsk = true }) => {
      const ask = AskFormPolicy.buildAsk({ delivery, draft }, { ...inChat, takesAsk })

      assert.deepStrictEqual(ask, Option.none())
    },
  )
})

describe('AskFormPolicy.buildRestored', () => {
  it.each([
    { delivery: AskDelivery.Asking(), restored: AskDelivery.Lost() },
    { delivery: AskDelivery.Idle(), restored: AskDelivery.Idle() },
    { delivery: AskDelivery.Invalid(), restored: AskDelivery.Idle() },
    { delivery: AskDelivery.Lost(), restored: AskDelivery.Lost() },
    { delivery: refused, restored: AskDelivery.Idle() },
    { delivery: AskDelivery.UserUnknown(), restored: AskDelivery.Idle() },
  ])('brings $delivery._tag back as $restored._tag, with the draft', ({ delivery, restored }) => {
    const model = AskFormPolicy.buildRestored({ delivery, draft: text })

    assert.deepStrictEqual(model, { delivery: restored, draft: text })
  })
})
