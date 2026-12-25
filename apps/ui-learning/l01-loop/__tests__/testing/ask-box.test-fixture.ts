import { Case } from 'effect/ui/testing'

import { AskBox } from '#ui-learning/l01-loop/ask-box'

const question = 'What is a Model?'

/**
 * Fixtures: the box's three states, each a page of the workbench, `/__workbench/AskBox/<key>`, and
 * a start for a test.
 *
 * ⚛️ A Storybook story, without Storybook: the component, and the state to open it in.
 */
export const AskBoxCases = Case.make(AskBox, {
  asked: { model: { asked: question, text: '' } },
  empty: {},
  typed: { model: { asked: null, text: question } },
})
