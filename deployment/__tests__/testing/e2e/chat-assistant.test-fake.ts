import { Effect, Layer } from 'effect'

import { AssistantReply, ChatAssistant, ChatTitle } from '@app-template/application/chat'

/** What the smoke stack's assistant answers every reply and title. */
export const scriptedAnswers = {
  reply: new AssistantReply({
    text: 'The scripted assistant answering from a deployed worker.',
    usage: {
      model: 'claude-sonnet-5-5',
      promptTokens: 130,
      outputTokens: 5,
      cacheReadTokens: 100,
      cacheWriteTokens: 20,
    },
  }),
  title: ChatTitle.make('Scripted chat title'),
}

/** A `ChatAssistant` that answers with `scriptedAnswers` and asks no model; a summary dies. */
export const ChatAssistantTest = Layer.mock(ChatAssistant, {
  reply: () => Effect.succeed(scriptedAnswers.reply),
  proposeTitle: () => Effect.succeed(scriptedAnswers.title),
})
