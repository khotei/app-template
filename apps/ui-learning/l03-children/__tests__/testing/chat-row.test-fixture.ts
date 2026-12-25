import { Option } from 'effect'
import { Case } from 'effect/ui/testing'

import { ChatRow } from '#ui-learning/l03-children/chat-row'

const title = 'Models'

/**
 * Fixtures: the row alone in its two states, each a page of the workbench,
 * `/__workbench/ChatRow/<key>`.
 *
 * ⚛️ A story of a component with props and no parent. Its events go nowhere here.
 */
export const ChatRowCases = Case.make(ChatRow, {
  renaming: { model: { draft: Option.some('Schemas') }, props: { title } },
  resting: { props: { title } },
})
