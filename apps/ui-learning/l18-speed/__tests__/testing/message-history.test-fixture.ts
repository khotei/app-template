import { Case } from 'effect/ui/testing'

import { MessageHistory, type MessageHistoryModel } from '#ui-learning/l18-speed/message-history'

/** Fixture: the messages of the four small cases, the newest on top. */
export const threeMessages = [
  { id: 'm3', isPinned: false, text: 'Three' },
  { id: 'm2', isPinned: false, text: 'Two' },
  { id: 'm1', isPinned: false, text: 'One' },
]

const drawThree = (drawing: typeof MessageHistoryModel.Type.drawing) => ({
  model: { draft: 'What is a Scope?', drawing, messages: threeMessages },
})

/**
 * Fixtures: the page as it starts, with 5,000 messages, and three messages with a draft, drawn
 * each of the four ways. Each is a page of the workbench, `/__workbench/MessageHistory/<key>`, and
 * a start for a test.
 */
export const MessageHistoryCases = Case.make(MessageHistory, {
  component: drawThree('component'),
  lazy: drawThree('lazy'),
  plain: drawThree('plain'),
  start: {},
  virtual: drawThree('virtual'),
})
