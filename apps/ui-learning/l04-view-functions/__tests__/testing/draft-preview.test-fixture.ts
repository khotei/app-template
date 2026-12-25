import { Case } from 'effect/ui/testing'

import { DraftPreview } from '#ui-learning/l04-view-functions/draft-preview'

/**
 * Fixtures: the preview's three states, each a page of the workbench,
 * `/__workbench/DraftPreview/<key>`, and a start for a test. The pieces have no case of their own,
 * as they are no components.
 */
export const DraftPreviewCases = Case.make(DraftPreview, {
  blank: { model: { text: '   ' } },
  empty: {},
  typed: { model: { text: 'What is a piece?' } },
})
