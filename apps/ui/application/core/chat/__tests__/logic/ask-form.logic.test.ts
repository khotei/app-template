import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { Story } from 'effect/ui/testing'

import { IdentityUnknownError } from '@app-template/ui-kernel/api-client'
import {
  invalidError,
  otherShapeError,
  unreachedError,
} from '@app-template/ui-kernel/api-client/testing'

import { AskMessage } from '#chat/commands/ask-message.command'
import { CreateChat } from '#chat/commands/create-chat.command'
import {
  AskDelivery,
  AskFormLogic,
  AskFormMessage,
  AskFormPolicy,
} from '#chat/logic/ask-form.logic'
import { runLimitError } from '#testing/chat/chat-api.test-fixture'
import { chatId, firstMessage, firstQuestion } from '#testing/chat/chat.test-fixture'

const text = firstQuestion
const longer = `${text} in May`
const inChat = { chatId: Option.some(chatId), takesAsk: true }
const inNone = { chatId: Option.none(), takesAsk: true }

const request = AskFormMessage.RequestedAsk()
const type = (draft: string) => AskFormMessage.UpdatedDraft({ text: draft })

const refused = AskDelivery.Refused({ error: runLimitError })

describe('AskFormLogic', () => {
  describe('RequestedAsk', () => {
    it.effect('makes a chat of a question asked in none, and says which', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inNone)

        story
          .send(type(text))
          .send(request)
          .expectExact(CreateChat.make({ text }))
          .resolve(CreateChat, chatId)
          .emitted({ _tag: 'CreatedChat', chatId })

        assert.deepStrictEqual(story.model, { delivery: AskDelivery.Idle(), draft: '' })
      }),
    )

    it.effect('asks in its chat', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .send(request)
          .expectExact(AskMessage.make({ chatId, text }))
          .resolve(AskMessage, [firstMessage])
      }),
    )

    it.effect('clears the draft once the api took it', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story.send(type(text)).send(request).resolve(AskMessage, [firstMessage])

        assert.deepStrictEqual(story.model, { delivery: AskDelivery.Idle(), draft: '' })
      }),
    )

    it.effect('asks once while the question is sent', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .send(request)
          .keepPending(AskMessage)
          .send(type(longer))
          .send(request)
          .expectExact(AskMessage.make({ chatId, text }))
          .resolve(AskMessage, [firstMessage])
      }),
    )

    it.effect('keeps what is typed on while the question is sent', () =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story
          .send(type(text))
          .send(request)
          .keepPending(AskMessage)
          .send(type(longer))
          .resolve(AskMessage, [firstMessage])

        assert.deepStrictEqual(story.model, { delivery: AskDelivery.Idle(), draft: longer })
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
      { delivery: AskDelivery.Lost(), error: otherShapeError, name: 'answered in another shape' },
    ])('keeps the draft of an ask $name', ({ delivery, error }) =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inChat)

        story.send(type(text)).send(request).fail(AskMessage, error)

        assert.deepStrictEqual(story.model, { delivery, draft: text })
      }),
    )
  })

  describe('PickedSuggestion', () => {
    it.effect.each([
      { draft: '', name: 'fills an empty draft', wanted: longer },
      { draft: text, name: "leaves the user's own words", wanted: text },
    ])('$name', ({ draft, wanted }) =>
      Effect.gen(function* () {
        const story = yield* Story.make(AskFormLogic, inNone)
        story.send(type(draft))

        story.send(AskFormMessage.PickedSuggestion({ text: longer }))

        assert.deepStrictEqual(story.model, { delivery: AskDelivery.Idle(), draft: wanted })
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
        story.send(type(text)).send(request).fail(AskMessage, error)

        story.send(type(longer))

        assert.deepStrictEqual(story.model, { delivery, draft: longer })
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
