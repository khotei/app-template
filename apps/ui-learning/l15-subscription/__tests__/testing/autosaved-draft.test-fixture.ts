import { Case } from 'effect/ui/testing'

import { AutosavedDraftNoDeps, SaveDraft } from '#ui-learning/l15-subscription/autosaved-draft'

/**
 * Fixtures: an empty draft and an unsaved one, each a page of the workbench,
 * `/__workbench/AutosavedDraft/<key>`, and a start for a test.
 *
 * ⚠️ A case runs its Subscriptions too: `unsaved` waits 2 seconds, saves, and ends up saved.
 */
export const AutosavedDraftCases = Case.make(AutosavedDraftNoDeps, {
  empty: { layer: SaveDraft.layer },
  unsaved: { layer: SaveDraft.layer, model: { draft: 'Hi', saved: '' } },
})
