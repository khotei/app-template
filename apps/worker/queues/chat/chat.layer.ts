import { Layer } from 'effect'

import {
  ChatService,
  ContextChatService,
  MessageService,
  ReplyChatService,
  RunService,
  TitleChatService,
} from '@app-template/application/chat'

/**
 * The chat's services its queues' handlers read, each by its `layerNoDeps`, built once for every
 * handler, leaving open the leaves they reach outside through: the repositories, the transaction
 * and the assistant, which each host provides.
 */
export const ChatServicesLayer = Layer.mergeAll(
  ReplyChatService.layerNoDeps,
  TitleChatService.layerNoDeps,
).pipe(
  Layer.provide(ContextChatService.layerNoDeps),
  Layer.provide([ChatService.layerNoDeps, MessageService.layerNoDeps, RunService.layerNoDeps]),
)
