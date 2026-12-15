import { Effect, Layer } from 'effect'

import { UserLlmUsageLimiter, UserLlmUsageMeter } from '@app-template/application/usage'
import { layerMessageQueueTest } from '@app-template/packages/aws/queue/testing'
import { Transaction } from '@app-template/packages/db'

import { ChatAssistant } from '#chat/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/data/chat.repository'
import { MessageRepository } from '#chat/data/message.repository'
import { RunRepository } from '#chat/data/run.repository'
import { ChatAggregator } from '#chat/services/chat-aggregator.service'
import { ChatAskDispatcher } from '#chat/services/chat-ask-dispatcher.service'
import { ChatContextBuilder } from '#chat/services/chat-context-builder.service'
import { ChatContextTokensLimit } from '#chat/services/chat-context-tokens-limit'
import { ChatReplier } from '#chat/services/chat-replier.service'
import { ChatStore } from '#chat/services/chat-store.service'
import { ChatTitleGenerator } from '#chat/services/chat-title-generator.service'
import { MessageStore } from '#chat/services/message-store.service'
import { RunStore } from '#chat/services/run-store.service'
import { UserChatFacade } from '#chat/services/user-chat.facade'
import { UserMessageFacade } from '#chat/services/user-message.facade'
import { UserRunFacade } from '#chat/services/user-run.facade'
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
 * `recordChatAssistant()`, `recordBilledOwners()`, `Layer.mock` of usage's service; one a case
 * leaves out dies on its first call.
 */
export interface ChatLeaves {
  readonly queue?: Layer.Layer<ChatQueueServices>
  readonly assistant?: Layer.Layer<ChatAssistant>
  readonly meter?: Layer.Layer<UserLlmUsageMeter>
  readonly usages?: Layer.Layer<UserLlmUsageLimiter>
  readonly transaction?: Layer.Layer<Transaction>
  /** The context's limit: none of a case's contexts reaches it unless the case sets it. */
  readonly chatContextTokensLimit?: number
}

/**
 * Chat's services, each by its `layerNoDeps`, over `mocks` and `leaves`, the transaction the
 * identity one by default, each in context for the case.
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
    usages = Layer.mock(UserLlmUsageLimiter, {}),
    transaction = Transaction.layerTest,
    chatContextTokensLimit = 1_000_000,
  }: ChatLeaves = {},
) =>
  UserChatFacade.layerNoDeps.pipe(
    Layer.provideMerge(
      Layer.mergeAll(
        ChatAskDispatcher.layerNoDeps,
        ChatReplier.layerNoDeps,
        ChatTitleGenerator.layerNoDeps,
        UserMessageFacade.layerNoDeps,
        UserRunFacade.layerNoDeps,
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
    Layer.provide(Layer.succeed(ChatContextTokensLimit, chatContextTokensLimit)),
  )
