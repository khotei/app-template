import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Query, Renderer } from 'effect/ui'

import { CreateChat } from '#chat/commands/create-chat.command'
import { ChatRepository } from '#chat/infra/chat.repository'
import { chatId, firstQuestion } from '#testing/chat/chat.test-fixture'

const CreateChatTest = CreateChat.layerNoDeps.pipe(
  Layer.provide(Layer.mock(ChatRepository, { create: () => Effect.succeed(chatId) })),
  Layer.merge(Query.layer()),
  Layer.merge(Layer.mock(Renderer.Refs, {})),
)

describe('CreateChat', () => {
  it.effect.fails('answers the id of the chat the question made', () =>
    Effect.gen(function* () {
      const create = yield* CreateChat

      const made = yield* create({ text: firstQuestion })

      assert.strictEqual(made, chatId)
    }).pipe(Effect.provide(CreateChatTest)),
  )
})
