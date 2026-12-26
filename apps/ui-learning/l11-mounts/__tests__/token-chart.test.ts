import { afterEach, assert, describe, it, vi } from '@effect/vitest'
import { Effect, Exit, Queue, Scope, Stream } from 'effect'
import { TestClock } from 'effect/testing'
import { Mount } from 'effect/ui'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { TokenChartCases } from '#testing/l11-mounts/token-chart.test-fixture'
import { AttachChart } from '#ui-learning/l11-mounts/token-chart'

const chart = Locator.className('token-chart__bars')

afterEach(() => {
  vi.unstubAllGlobals()
})

/*
 * The body alone, on a node and an observer of the test's own: Bun has no page and no
 * `ResizeObserver`. `Mount.run` runs it as the page does, until `removeNode` closes its Scope.
 * `TestClock.adjust(0)` leaves the clock where it is, and lets all that runs beside the test go as
 * far as it can.
 */
const runAttachChart = Effect.fnUntraced(function* (tokens: ReadonlyArray<number>) {
  const node = { innerHTML: '' }
  const watched = new Set<unknown>()
  let callback = (_entries: ReadonlyArray<unknown>) => {}
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(given: typeof callback) {
        callback = given
      }
      disconnect() {
        watched.clear()
      }
      observe(observed: unknown) {
        watched.add(observed)
      }
    },
  )
  const changes = yield* Queue.unbounded<{ readonly tokens: ReadonlyArray<number> }>()
  const widths = yield* Queue.unbounded<number>()
  const scope = yield* Scope.make()
  yield* Mount.run(AttachChart, {
    args: { tokens },
    changes: Stream.fromQueue(changes),
    node: node as HTMLElement,
    send: (width) => Queue.offer(widths, width),
  }).pipe(Scope.provide(scope), Effect.forkScoped)
  yield* TestClock.adjust(0)
  return {
    changes,
    node,
    removeNode: Scope.close(scope, Exit.void),
    resize: (width: number) => watched.has(node) && callback([{ contentRect: { width } }]),
    watched,
    widths,
  }
})

// In turn, as each case puts its own observer in the one global place.
describe('AttachChart', { concurrent: false }, () => {
  it.effect('draws a bar for each reply it starts with', () =>
    Effect.gen(function* () {
      const { node } = yield* runAttachChart([100, 200])

      assert.strictEqual(
        node.innerHTML,
        '<i style="height:20px;width:24px"></i><i style="height:40px;width:24px"></i>',
      )
    }),
  )

  it.effect('draws again once the view hands it other replies', () =>
    Effect.gen(function* () {
      const { changes, node } = yield* runAttachChart([100, 200])

      yield* Queue.offer(changes, { tokens: [50] })
      yield* TestClock.adjust(0)

      assert.strictEqual(node.innerHTML, '<i style="height:10px;width:24px"></i>')
    }),
  )

  it.effect('reports the width of its element in whole pixels', () =>
    Effect.gen(function* () {
      const { resize, widths } = yield* runAttachChart([])

      resize(480.6)
      yield* TestClock.adjust(0)

      assert.deepStrictEqual(yield* Queue.clear(widths), [480])
    }),
  )

  it.effect('leaves nothing behind once its element goes', () =>
    Effect.gen(function* () {
      const { node, removeNode, watched } = yield* runAttachChart([100, 200])

      yield* removeNode

      assert.deepStrictEqual(
        { drawn: node.innerHTML, watched: watched.size },
        { drawn: '', watched: 0 },
      )
    }),
  )
})

/*
 * A test's page runs no body: `play.mounted(AttachChart, 48)` reports a width in its place, and
 * `play.expectMount` compares the args the view now gives the mount, not the bars.
 */
describe('TokenChart', () => {
  it.effect.each([
    { fitting: [350], width: 47 },
    { fitting: [130, 350], width: 48 },
  ])('hands the chart the last replies that fit in $width pixels', ({ fitting, width }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)

      yield* play.mounted(AttachChart, width)

      yield* play.expectMount(chart, AttachChart({ tokens: fitting }))
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('hands the chart other replies once its width changes', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)
      yield* play.mounted(AttachChart, 48)

      yield* play.mounted(AttachChart, 24)

      yield* play.expectMount(chart, AttachChart({ tokens: [350] }))
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says how wide the chart is and how many replies it shows', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)

      yield* play.mounted(AttachChart, 48)

      yield* play
        .expect(Locator.tag('figcaption'))
        .toHaveText('Width 48 px: the last 2 of 20 replies')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says no width before the first report', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)

      yield* play.expect(Locator.tag('figcaption')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('reads the tokens it shows to a screen reader', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)

      yield* play.mounted(AttachChart, 48)

      yield* play.expect(HtmlLocator.role('img', { name: 'Tokens: 130, 350' })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes the chart off the page once the user clicks Hide, and keeps the title', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)

      yield* play.click(HtmlLocator.role('button', { expanded: true, name: 'Hide' }))

      yield* play.expect(chart).toBeAbsent()
      yield* play.expect(HtmlLocator.role('heading', { name: /^Tokens of each reply/ })).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('puts the chart back once the user clicks Show', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(TokenChartCases.hidden)

      yield* play.click(HtmlLocator.role('button', { expanded: false, name: 'Show' }))

      yield* play.expectMount(chart, AttachChart({ tokens: [] }))
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
