import { Effect, Layer, Option } from 'effect'
import { Case } from 'effect/ui/testing'

import {
  AskPanelLayer,
  AskPanelMessage,
  AskPanelNoDeps,
  AskStatus,
  SendAsk,
  SuggestAsk,
} from '#ui-learning/l02-command/ask-panel'

const question = 'What is a Command?'

/** The question typed and sent: what becomes of it is the case's own Layer. */
const asked = {
  messages: [AskPanelMessage.SubmittedAsk()],
  model: { status: AskStatus.Idle(), suggestion: Option.none(), text: question },
}

/**
 * Fixtures: the panel's four states, each a page of the workbench, `/__workbench/AskPanel/<key>`,
 * and a start for a test.
 *
 * ⚛️ No mocked `fetch` and no fake server: a case gives `SendAsk` other work to do. Only `empty`
 *    sends a real ask; the suggestions are real in all four.
 */
export const AskPanelCases = Case.make(AskPanelNoDeps, {
  empty: { layer: AskPanelLayer },
  failed: {
    ...asked,
    layer: Layer.merge(
      SuggestAsk.layer,
      SendAsk.toLayer(({ ask }) => Effect.succeed(AskPanelMessage.FailedSendAsk({ ask }))),
    ),
  },
  replied: {
    ...asked,
    layer: Layer.merge(
      SuggestAsk.layer,
      SendAsk.toLayer(({ ask }) =>
        Effect.succeed(
          AskPanelMessage.SucceededSendAsk({ ask, reply: 'A description of work, as a value.' }),
        ),
      ),
    ),
  },
  // Work that never ends keeps the panel waiting for as long as the page is open.
  waiting: {
    ...asked,
    layer: Layer.merge(
      SuggestAsk.layer,
      SendAsk.toLayer(() => Effect.never),
    ),
  },
})
