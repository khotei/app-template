import { Case } from 'effect/ui/testing'

import { TokenChart, TokenChartMessage } from '#ui-learning/l11-mounts/token-chart'

/**
 * Fixtures: the chart hidden and shown, each a page of the workbench,
 * `/__workbench/TokenChart/<key>`, and a start for a test.
 *
 * ⚠️ On the workbench the mount runs, as on the page. In a test it does not, so there `shown` has
 *    no width until the test reports one.
 */
export const TokenChartCases = Case.make(TokenChart, {
  hidden: { messages: [TokenChartMessage.ClickedToggle()] },
  shown: {},
})
