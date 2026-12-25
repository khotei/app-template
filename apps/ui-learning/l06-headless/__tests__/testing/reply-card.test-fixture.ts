import { Option } from 'effect'
import { Case } from 'effect/ui/testing'

import { ReplyCard } from '#ui-learning/l06-headless/reply-card'

/**
 * Fixtures: the reply with an ask picked and with none, each a page of the workbench,
 * `/__workbench/ReplyCard/<key>`, and a start for a test.
 *
 * ⚠️ `Menu` has no case of its own: it has no view, so only a caller can draw it.
 */
export const ReplyCardCases = Case.make(ReplyCard, {
  asked: { model: { asked: Option.some('Give an example') } },
  empty: {},
})
