import { Effect, Layer, Option } from 'effect'

import { UserLlmUsageLimiter, UserLlmUsageMeter } from '@app-template/application/usage'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'
import { Transaction } from '@app-template/packages/db'

import { ChatAssistant } from '#chat/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/data/chat.repository'
import { MessageRepository } from '#chat/data/message.repository'
import { RunRepository } from '#chat/data/run.repository'
import type { RunLimit } from '#chat/domain/run-limit.model'
import { ChatAggregator } from '#chat/services/chat/chat-aggregator.service'
import { ChatContextBuilder } from '#chat/services/chat/chat-context-builder/chat-context-builder.service'
import { ChatContextTokensLimit } from '#chat/services/chat/chat-context-builder/chat-context-tokens-limit'
import { ChatStore } from '#chat/services/chat/chat-store.service'
import { ChatMessager } from '#chat/services/facade/chat-messager/chat-messager.service'
import { UserRunLimit } from '#chat/services/facade/chat-messager/user-run-limit'
import { ChatReplier } from '#chat/services/facade/chat-replier.service'
import { ChatTitleGenerator } from '#chat/services/facade/chat-title-generator.service'
import { UserChatController } from '#chat/services/facade/user-chat-controller.service'
import { MessageStore } from '#chat/services/message/message-store.service'
import { RunStore } from '#chat/services/run/run-store.service'
import { type ChatQueueServices, chatQueues } from '#testing/chat/chat-queue.test-fake'

/**
 * For a case that reads what a transaction holds (`Transaction.layerTestAround`): a service's test
 * reaches the package's class through this file.
 */
export { Transaction }

/** What each repository returns in a case, as `Layer.mock` takes it; a method left out dies. */
export interface ChatRepositoryMocks {
  readonly chats?: Layer.PartialEffectful<ChatRepository['Service']>
  readonly messages?: Layer.PartialEffectful<MessageRepository['Service']>
  readonly runs?: Layer.PartialEffectful<RunRepository['Service']>
}

/**
 * The leaves the services take in their `make`, each a case's double: `recordMessages(chatQueues)`,
 * `recordChatAssistant()`, `recordBilledOwners()`, `Layer.mock` of usage's service, which passes
 * every user unless the case sets it; any other a case leaves out dies on its first call.
 */
export interface ChatLeaves {
  readonly queue?: Layer.Layer<ChatQueueServices>
  readonly assistant?: Layer.Layer<ChatAssistant>
  readonly meter?: Layer.Layer<UserLlmUsageMeter>
  readonly usages?: Layer.Layer<UserLlmUsageLimiter>
  readonly transaction?: Layer.Layer<Transaction>
  /** The context's limit: none of a case's contexts reaches it unless the case sets it. */
  readonly chatContextTokensLimit?: number
  /** The user's active Runs' limit: none unless the case sets it. */
  readonly userRunLimit?: Option.Option<RunLimit>
}

/**
 * Chat's services, each by its `layerNoDeps`, the Messager through its wrap of the user's limits,
 * over `mocks` and `leaves`, the transaction the identity one by default, each in context for the
 * case.
 */
export const layerChatTest = (
  { chats = {}, messages = {}, runs = {} }: ChatRepositoryMocks,
  {
    queue = layerMessageQueueTest(chatQueues, () =>
      Effect.die(new Error('the case sends no event')),
    ),
    assistant = Layer.mock(ChatAssistant, {}),
    // `billTo` returns a function, not an effect, so `Layer.mock` asks for it.
    meter = Layer.mock(UserLlmUsageMeter, {
      billTo: () => () => Effect.die(new Error('the case bills no call')),
    }),
    usages = Layer.mock(UserLlmUsageLimiter, { ensureBelowLimit: () => Effect.void }),
    transaction = Transaction.layerTest,
    chatContextTokensLimit = 1_000_000,
    userRunLimit = Option.none(),
  }: ChatLeaves = {},
) =>
  UserChatController.layerNoDeps.pipe(
    Layer.provideMerge(
      Layer.mergeAll(
        ChatMessager.layerWithUserLimitsNoDeps.pipe(Layer.provide(ChatMessager.layerNoDeps)),
        ChatReplier.layerNoDeps,
        ChatTitleGenerator.layerNoDeps,
      ),
    ),
    Layer.provideMerge(Layer.mergeAll(ChatAggregator.layerNoDeps, ChatContextBuilder.layerNoDeps)),
    Layer.provideMerge(
      Layer.mergeAll(ChatStore.layerNoDeps, MessageStore.layerNoDeps, RunStore.layerNoDeps),
    ),
    Layer.provideMerge(
      Layer.mergeAll(
        Layer.mock(ChatRepository, chats),
        Layer.mock(MessageRepository, messages),
        Layer.mock(RunRepository, runs),
        queue,
        assistant,
        meter,
        usages,
        transaction,
      ),
    ),
    Layer.provide([
      Layer.succeed(ChatContextTokensLimit, chatContextTokensLimit),
      Layer.succeed(UserRunLimit, userRunLimit),
    ]),
  )
