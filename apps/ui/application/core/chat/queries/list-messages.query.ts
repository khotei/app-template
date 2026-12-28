import { Duration, Effect, Layer, Match, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Query } from 'effect/ui'

import { ApiError } from '@app-template/ui-kernel/api-client'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { MessagePolicy } from '#chat/domain/message/message-policy'
import { Message } from '#chat/domain/message/message.model'
import { ChatRepository } from '#chat/infra/chat.repository'

const replyWait = Duration.seconds(2)
/** Longer than `replyWait`, as each failed read raises the notice of a lost api again. */
const failureWait = Duration.seconds(10)

/** What a read of a chat's messages ends in. */
export const ListMessagesError = Schema.Union([ApiError, ChatNotFoundError, IdentityUnknownError])
export type ListMessagesError = typeof ListMessagesError.Type

/** A chat's messages, read again while a reply is to come, and after a failure that may pass. */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/apps/ui/application/core/chat/queries/ListMessages',
  {
    args: { chatId: ChatId },
    error: ListMessagesError,
    refetchInterval: (result) =>
      AsyncResult.matchWithError(result, {
        // Never asked: the cache stores no defect.
        onDefect: () => failureWait,
        onError: (error) =>
          Match.valueTags(error, {
            ChatNotFoundError: () => undefined,
            HttpClientError: () => failureWait,
            IdentityUnknownError: () => undefined,
            RequestInvalidError: () => failureWait,
            SchemaError: () => failureWait,
          }),
        onInitial: () => undefined,
        onSuccess: ({ value }) => (MessagePolicy.hasActiveRun(value) ? replyWait : undefined),
      }),
    // A chat that awaits nothing is read no more; a read that fell due meanwhile still runs.
    refetchOnConnectivity: false,
    refetchOnVisibility: false,
    // A chat opened again is read again.
    staleTime: 0,
    success: Schema.Array(Message),
  },
) {
  static readonly layerNoDeps = ListMessages.toLayer(
    Effect.gen(function* () {
      const { listMessages } = yield* ChatRepository

      return listMessages
    }),
  )
  static readonly layer = ListMessages.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
