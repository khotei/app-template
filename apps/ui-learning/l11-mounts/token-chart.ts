import { Array as Arr, Effect, Option, Queue, Schema, Stream } from 'effect'
import { Mount, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { BarChart, barWidth } from '#ui-learning/l11-mounts/bar-chart'

/*
 * Elements it does not draw: what do `useRef` and an effect on a node become?
 *
 *   view ─ h.div.onMount(AttachChart({ tokens })) ─▶ an empty div on the page ─▶ the body starts
 *
 *   browser ─ new size ─▶ the body ─ width ─▶ ResizedBars ─▶ update ─▶ Model
 *   chart   ◀─── draw ─── the body ◀─ changes ─ { tokens } ◀─ view ◀─────┘
 *
 *   Hide ─▶ the div goes ─▶ the body's Scope closes: the observer stops, the chart is destroyed
 *
 *   React                                 here
 *   useRef, and `ref.current` in effects  the first argument of the body, `node`
 *   useEffect(() => { … }, [])            Mount.makeStream(name, { args }, body)
 *   the function an effect returns        Effect.acquireRelease, one for each thing made
 *   the list of dependencies              `args`, a Schema, and `changes`
 *   a callback prop kept in a ref         Mount.map, in the view
 *   React 19's ref callback with cleanup  `.onMount(…)`: a mount gets a Stream of the view's args,
 *                                         where an inline ref callback runs again on a render
 *
 * Read `bar-chart.ts` first, the library to be tied in, then this file from STEP 1 to STEP 5, then
 * `token-chart.css`, and make the change at the end. The markers and `ui/` are explained at the top
 * of the first two lessons.
 *
 * ⚠️ A save of either `.ts` file swaps the component in place, and a body that runs keeps its old
 *    code: `ui/internal/mountRun.ts › attach` hands it the new args alone. So after each 🧪 in a
 *    body, and after its undo, click Hide, then Show. A new field of the Model, as in your change,
 *    reloads the page instead, and starts it from `init`.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l11-mounts
 *   make ui-learning-dev, then open `/l11-mounts` at the URL it prints and drag the card's lower
 *   right corner; `/__workbench/` lists the cases
 */

/*
 * STEP 1. The mount: a name for work that needs an element, the args it takes, and its body.
 *
 * ⚛️ `useRef` with `useEffect`. The body gets the node as an argument, so there is no `null` to
 *    check and no `current` to read too early.
 * 🔬 `ui/Mount.ts › makeStream` is for a body that reports many times, and `› make` for one that
 *    ends with one result. `AttachChart({ tokens })` is a value and starts nothing, as a Command
 *    is.
 * ⚠️ The type of `node` is a claim the compiler holds: write `HTMLCanvasElement` here, and
 *    `h.div.onMount(…)` in STEP 4 does not compile.
 */
export const AttachChart = Mount.makeStream(
  'AttachChart',
  { args: { tokens: Schema.Array(Schema.Number) } },
  (node: HTMLElement, _args, changes) =>
    /*
     * STEP 2. The body, one run for each element. An Effect gives one value, and a `Stream` gives
     * many over time. `Stream.callback` makes one out of code that calls back: what the callback
     * puts in the queue `widths`, the stream reports.
     */
    Stream.callback<number>(
      Effect.fnUntraced(function* (widths) {
        /*
         * `acquireRelease(make, undo)` makes a thing now, and undoes it when the element goes.
         * `Effect.sync(() => …)` turns plain code into an Effect: it runs when its turn comes, and
         * not where it is written.
         *
         * ⚛️ The function an effect returns, which has to undo all that the effect did.
         * 🔬 `ui/internal/mountRun.ts › stop` closes the body's `Scope`, the list of what to undo.
         * 🧪 Write `Effect.void` in place of `Effect.sync(() => made.destroy())`, or of the
         *    observer's below: "leaves nothing behind once its element goes" fails. The page shows
         *    nothing: a leak has no look, so a test has to hold it.
         */
        const chart = yield* Effect.acquireRelease(
          Effect.sync(() => new BarChart(node)),
          (made) => Effect.sync(() => made.destroy()),
        )
        /*
         * `changes` gives the args of the view as it is now, and then each new args.
         * `Stream.runForEach` calls its function once for each of them.
         * `Effect.forkScoped` runs this line beside the rest of the body until the element goes: it
         * waits for new args and never ends, so nothing below it would run.
         *
         * ⚛️ The list of dependencies. There a new value runs the cleanup and the effect again, or
         *    you compare by hand. Here the chart lives on and is told what is new.
         * ⚡ `ui/internal/mountRun.ts › update` compares by the Schema, so an equal list made anew
         *    is no change. From 400 pixels to 350 the view runs at each width, and the chart draws
         *    twice.
         * ⚠️ `_args` is what the body started with, and it stays so.
         * 🧪 Write `Stream.take(changes, 1)` in place of `changes`: "draws again once the view hands
         *    it other replies" fails. On the page, after Hide and Show, drag the card: the caption
         *    counts on, and the bars stay as they were. Reload the browser, and there is no bar:
         *    the first list was empty, as nothing had been measured.
         * 🧪 Delete `.pipe(Effect.forkScoped)`: "reports the width of its element in whole pixels"
         *    fails. Reload the browser: a title, "Hide" and an empty frame, as nothing measures.
         */
        yield* Stream.runForEach(changes, ({ tokens }) =>
          Effect.sync(() => chart.draw(tokens)),
        ).pipe(Effect.forkScoped)
        /*
         * The browser calls back once at the start too, and that is the first width.
         * `Queue.offerUnsafe` puts it in `widths` at once, from a plain callback where no `yield*`
         * can stand. `Unsafe` in its name says only that it acts outside any Effect.
         */
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const observer = new ResizeObserver((entries) => {
              for (const { contentRect } of entries) {
                Queue.offerUnsafe(widths, Math.floor(contentRect.width))
              }
            })
            observer.observe(node)
            return observer
          }),
          (observer) => Effect.sync(() => observer.disconnect()),
        )
      }),
    ),
)

// What each reply of a chat cost, the newest last.
const replyTokens = [
  120, 340, 90, 410, 260, 180, 520, 75, 300, 220, 640, 150, 380, 95, 270, 430, 210, 560, 130, 350,
]

/*
 * STEP 3. The Model holds the width, a fact about the node, and never the node or the chart.
 *
 * ⚛️ `const [width, setWidth] = useState<number>()`, set by the effect.
 * ⚠️ Before the first report there is no width, and the view has to draw that too. It is what a
 *    test starts from.
 */
export const TokenChartModel = Schema.Struct({
  isShown: Schema.Boolean,
  width: Schema.Option(Schema.Number),
})

export const TokenChartMessage = UiSchema.TaggedEnum({
  ClickedToggle: {},
  ResizedBars: { width: Schema.Number },
})

export const TokenChart = Html.component({
  message: TokenChartMessage,
  model: TokenChartModel,
  name: 'TokenChart',
}).make({
  init: () => ({ isShown: true, width: Option.none() }),

  update: {
    ClickedToggle: ($) => $.evolve({ isShown: (isShown) => !isShown }),
    ResizedBars: ($, { width }) => $.evolve({ width: Option.some(width) }),
  },

  view: (h, model) => {
    // The node's width comes back to the chart as its next args: as many bars as fit whole, since
    // `takeRight` rounds its count down.
    const tokens = Option.match(model.width, {
      onNone: () => [],
      onSome: (width) => Arr.takeRight(replyTokens, width / barWidth),
    })

    /*
     * STEP 4. The view gives the mount to an element.
     *
     * ⚛️ `<div ref={ref} />`, and an `onResize` prop kept in a ref so the effect sees the newest.
     *    React's own answer to that need is `useEffectEvent`.
     * 🔬 `ui/Mount.ts › map` turns what the body reports into an `effect/ui` message, and the
     *    runtime uses the function of the latest view: `ui/internal/mountRun.ts › send`.
     * ⚠️ The element belongs to both. Its attributes are the view's, as `aria-label` below. Its
     *    inside is the library's: with a child such as "Loading", drawn until there is a width, the
     *    chart wipes the child, and the view then removes it: after a browser reload the whole
     *    component is gone, with `NotFoundError` in the console. No test sees it, as a test runs no
     *    body.
     * ⚠️ An element takes one mount, and a second `onMount` throws. Two jobs on one element are two
     *    lines of one body, as in STEP 2.
     * 🧪 Delete `.onMount(…)`: six tests fail, among them "hands the chart the last replies that
     *    fit in 48 pixels". Reload the browser: a title, "Hide" and an empty frame, with no error.
     * 🧪 Add `.key(`${tokens.length}`)` after `h.div`: no test fails. Drag the card, and read
     *    "Everything" in the devtools: `MountEnded` and `MountStarted` at each new number of bars.
     *    That is an effect whose dependency changes too often.
     */
    return h.section.class('token-chart').children(
      h.header.children(
        h.h2.children('Tokens of each reply'),
        h.button
          .attr('aria-expanded', `${model.isShown}`)
          .on('click', TokenChartMessage.ClickedToggle())
          .children(model.isShown ? 'Hide' : 'Show'),
      ),
      model.isShown
        ? h.figure.children(
            h.div
              .class('token-chart__bars')
              // The library's bars say nothing to a screen reader.
              .attrs({ 'aria-label': `Tokens: ${tokens.join(', ')}`, role: 'img' })
              .onMount(
                AttachChart({ tokens }).pipe(
                  Mount.map((width) => TokenChartMessage.ResizedBars({ width })),
                ),
              ),
            Option.match(model.width, {
              onNone: () => null,
              onSome: (width) =>
                h.figcaption.children(
                  `Width ${width} px: the last ${tokens.length} of ${replyTokens.length} replies`,
                ),
            }),
          )
        : null,
    )
  },
})

/*
 * STEP 5. When is it a mount?
 *
 *   work that lasts as long as an element      a mount
 *   one act on an element, once a user acts    a Command with a ref, as the menu's focus in the
 *                                              sixth lesson
 *   a look that follows a width                CSS alone, `@container`, and no JavaScript
 *   whether an element is on the screen        a mount the library has: `ui/html/HtmlMount.ts ›
 *                                              OnScreen`
 *
 * In the devtools, under "Everything", Hide is the row `ClickedToggle` and after it `MountEnded
 * AttachChart`: the cleanup. Show is `ClickedToggle`, `MountStarted AttachChart` and `ResizedBars`.
 * ⚠️ "Time travel" paints a copy of the page in which no body runs, so the chart is empty there: a
 *    `paint` beside `args` in STEP 1 would draw it. It hides the page meanwhile, so the chart
 *    reports a width of 0. "Resume" brings both back.
 *
 * YOUR CHANGE. "New" beside the title, until the caption under the chart has been on the screen, as
 * a chat marks a reply not read yet. It also stands there while the chart is hidden. Once read, it
 * is read for good, whatever Hide, Show or a new width does. Use `HtmlMount.OnScreen` from
 * `effect/ui/html`. It reports `true` or `false`, and it takes an object of options, `{}` for none.
 *
 * Paste these lines at the end of `describe('TokenChart')` in `__tests__/token-chart.test.ts`,
 * import `HtmlMount` there too, see them fail, and make them pass:
 *
 *   const caption = Locator.tag('figcaption')
 *
 *   it.effect('says "New" until the caption has been on the screen', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)
 *       yield* play.mounted(AttachChart, 480)
 *       yield* play.mounted(caption, HtmlMount.OnScreen, false)
 *       yield* play.expect(Locator.text('New')).toExist()
 *
 *       yield* play.click(HtmlLocator.role('button', { name: 'Hide' }))
 *
 *       yield* play.expect(Locator.text('New')).toExist()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('drops "New" for good once the caption has been on the screen', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(TokenChartCases.shown)
 *       yield* play.mounted(AttachChart, 480)
 *       yield* play.mounted(caption, HtmlMount.OnScreen, true)
 *       yield* play.expect(Locator.text('New')).toBeAbsent()
 *
 *       yield* play.click(HtmlLocator.role('button', { name: 'Hide' }))
 *       yield* play.click(HtmlLocator.role('button', { name: 'Show' }))
 *       yield* play.mounted(AttachChart, 240)
 *       yield* play.mounted(caption, HtmlMount.OnScreen, false)
 *
 *       yield* play.expect(Locator.text('New')).toBeAbsent()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * To see it, make the window lower than the chart, about 200 px, and reload: "New" stays until you
 * scroll down to the caption.
 */
