import { Case } from 'effect/ui/testing'

import { TokenChart } from '#ui-learning/l11-mounts/token-chart'

/**
 * Fixtures: the chart hidden and shown, each a page of the workbench,
 * `/__workbench/TokenChart/<key>`, and a start for a test.
 *
 * ⚠️ On the workbench the mount runs, as on the page. In a test it does not, so there `shown` has
 *    no width until the test reports one.
 * ⚠️ Only the component is imported, and the `effect/ui` message is written out. The devtools swap
 *    a saved file in place only while no other file on the dev server imports more of it than its
 *    component: with `TokenChartMessage` here, each save after a visit to the workbench reloads
 *    the page.
 */
export const TokenChartCases = Case.make(TokenChart, {
  hidden: { messages: [{ _tag: 'ClickedToggle' } as const] },
  shown: {},
})
