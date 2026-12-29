import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Query, Renderer } from 'effect/ui'

import { ChatRepository } from '@app-template/ui/chat'
import { chatId, firstQuestion } from '@app-template/ui/chat/testing'

import { CreateChat } from '#chat/commands/create-chat.command'

const CreateChatTest = CreateChat.layerNoDeps.pipe(
  Layer.provide(Layer.mock(ChatRepository, { create: () => Effect.succeed(chatId) })),
  Layer.merge(Query.layer()),
  Layer.merge(Layer.mock(Renderer.Refs, {})),
)

describe('CreateChat', () => {
  it.effect('answers the id of the chat the question made', () =>
    Effect.gen(function* () {
      const create = yield* CreateChat

      const made = yield* create({ text: firstQuestion })

      assert.strictEqual(made, chatId)
    }).pipe(Effect.provide(CreateChatTest)),
  )
})
