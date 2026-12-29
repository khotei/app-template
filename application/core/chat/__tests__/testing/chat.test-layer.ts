import { Effect, Layer, Option } from 'effect'

import {
  LlmUsageGlobalBudgetLimiter,
  UserLlmUsageLimiter,
  UserLlmUsageMeter,
} from '@app-template/application/usage'
import { layerMessageQueueTest } from '@app-template/core-packages/aws/queue/testing'
import { DbTransaction } from '@app-template/core-packages/db'

import { UserChatController } from '#chat/controllers/user-chat-controller'
import { maxContextTokens } from '#chat/domain/chat-context/chat-context-policy'
import type { RunLimit } from '#chat/domain/run-limit/run-limit.model'
import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatContextTokensLimit } from '#chat/infra/settings/chat-context-tokens-limit'
import { UserRunLimit } from '#chat/infra/settings/user-run-limit'
import { ChatContextReader } from '#chat/services/chat-context-reader'
import { ChatContextSummariser } from '#chat/services/chat-context-summariser'
import { RunLimiter } from '#chat/services/run-limiter'
import { RunMover } from '#chat/services/run-mover'
import { AskMessageUseCase } from '#chat/use-cases/ask-message.use-case'
import { CancelRunUseCase } from '#chat/use-cases/cancel-run.use-case'
import { CreateChatUseCase } from '#chat/use-cases/create-chat.use-case'
import { ReplyToMessageUseCase } from '#chat/use-cases/reply-to-message.use-case'
import { RetryMessageUseCase } from '#chat/use-cases/retry-message.use-case'
import { TitleChatUseCase } from '#chat/use-cases/title-chat.use-case'
import { chatQueues, type ChatQueueServices } from '#testing/chat/chat-queue.test-fake'

/** What each repository returns in a case, as `Layer.mock` takes it; a method left out dies. */
export interface ChatRepositoryMocks {
  readonly chats?: Layer.PartialEffectful<ChatRepository['Service']>
  readonly messages?: Layer.PartialEffectful<MessageRepository['Service']>
  readonly runs?: Layer.PartialEffectful<RunRepository['Service']>
}

/**
 * The leaves the services take in their `make`, each a case's double: `recordMessages(chatQueues)`,
 * `recordChatAssistant()`, `recordBilledOwners()`, `Layer.mock` of usage's services; one a case
 * leaves out dies on its first call.
 */
export interface ChatLeaves {
  readonly queue?: Layer.Layer<ChatQueueServices>
  readonly assistant?: Layer.Layer<ChatAssistant>
  readonly meter?: Layer.Layer<UserLlmUsageMeter>
  readonly usages?: Layer.Layer<UserLlmUsageLimiter>
  readonly budgets?: Layer.Layer<LlmUsageGlobalBudgetLimiter>
  readonly transaction?: Layer.Layer<DbTransaction>
  /** The context's limit: none of a case's contexts reaches it unless the case sets it. */
  readonly chatContextTokensLimit?: number
  /** How many Runs a user may have active: none, so no case counts them unless it sets one. */
  readonly userRunLimit?: Option.Option<RunLimit>
}

/**
 * A helper: chat's controller, use cases and inner services, each by its `layerNoDeps`, over
 * `mocks` and `leaves`, the transaction the identity one by default, each in context for the case.
 * Usage's limiters die by default: a case that reaches the limits on an ask provides its own.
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
    budgets = Layer.mock(LlmUsageGlobalBudgetLimiter, {}),
    transaction = DbTransaction.layerTest,
    chatContextTokensLimit = maxContextTokens,
    userRunLimit = Option.none(),
  }: ChatLeaves = {},
) =>
  UserChatController.layerNoDeps.pipe(
    Layer.provideMerge(
      Layer.mergeAll(
        CreateChatUseCase.layerNoDeps,
        AskMessageUseCase.layerNoDeps,
        RetryMessageUseCase.layerNoDeps,
        ReplyToMessageUseCase.layerNoDeps,
        CancelRunUseCase.layerNoDeps,
        TitleChatUseCase.layerNoDeps,
      ),
    ),
    Layer.provideMerge(
      Layer.mergeAll(
        ChatContextReader.layerNoDeps,
        ChatContextSummariser.layerNoDeps,
        RunLimiter.layerNoDeps,
        RunMover.layerNoDeps,
      ),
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
        budgets,
        transaction,
      ),
    ),
    Layer.provide([
      Layer.succeed(ChatContextTokensLimit, chatContextTokensLimit),
      Layer.succeed(UserRunLimit, userRunLimit),
    ]),
  )
