import { Effect, Layer, Number as Num, pipe, Schema } from 'effect'
import { Atom, AtomRegistry } from 'effect/reactivity'
import { Component, UiAtom, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * State outside the tree: when is a component's state not enough?
 *
 *   MessageFeedLayer ──+1 every 3 s──▶ unreadAtom ──▶ UnreadCount    outside writes, the tree reads
 *                                          ▲               │
 *                                          └──Unread.set───┘         the tree writes, outside reads
 *
 *   MuteButton ──$.send──▶ Mute ──shares──▶ MuteButton, InboxStatus  the tree alone
 *
 * Where does a value live? Take the first that fits:
 *   a component's Model   that component needs it, and its children get it by props
 *   a provider            components far apart need it: in a view for one unit, as the seventh
 *                         lesson's group, or hosted on the root for the whole app, as `Mute` here
 *   an Atom               code outside the tree reads and writes it too, or already keeps it in
 *                         Atoms: the unread count here
 * What a server holds is in none of the three: it is a query's.
 *
 * Read this file from STEP 1 to STEP 6, then `inbox.css`, and make the change at the end. The
 * markers and `ui/` are explained at the top of the first two lessons.
 *
 * A save of this file reloads the page: a muted inbox is still muted, as `Mute` has a Model, and
 * the count starts again from 0, as an Atom is in no Model. The browser's own reload starts both
 * again.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l16-atoms
 *   make ui-learning-dev, then open `/l16-atoms` at the URL it prints; `/__workbench/` lists the
 *   case
 */

export const MuteModel = Schema.Struct({ isMuted: Schema.Boolean })

export const MuteMessage = UiSchema.TaggedEnum({ ToggledMute: {} })

/*
 * STEP 1. Shared by the tree alone: a headless component with `shares`, as the seventh lesson's
 * group. No view draws it. STEP 6 lists it beside the root, and every component below can read it.
 * On a page this small the Model of `Inbox`, two props and an event would do: `Mute` stands for a
 * value that an app's header and its settings both need.
 *
 * ⚛️ A Context provider in the root layout, or a small Zustand store.
 * ⚡ `value` hands out one boolean, so a reader runs again only when that changes: a mute runs the
 *    views of `InboxStatus` and `MuteButton`, never that of `Inbox`.
 */
export const Mute = Html.component({
  message: MuteMessage,
  model: MuteModel,
  name: 'Mute',
  shares: { receives: ['ToggledMute'], value: ({ model }) => model.isMuted },
}).make({
  init: () => ({ isMuted: false }),

  update: { ToggledMute: ($) => $.evolve({ isMuted: (isMuted) => !isMuted }) },
})

/*
 * A reader that also sends: what the user clicked goes on to `Mute` as it is. `update` may be one
 * function over every message of the component, in place of a table: here all go the same way.
 */
export const MuteButton = Html.component({
  message: MuteMessage,
  model: Schema.Struct({}),
  name: 'MuteButton',
  reads: { isMuted: Mute },
}).make({
  init: () => ({}),

  update: ($, message) => $.send(Mute, message),

  view: (h) =>
    h.button.on('click', MuteMessage.ToggledMute()).children(h.reads.isMuted ? 'Unmute' : 'Mute'),
})

/*
 * STEP 2. Shared with code outside the tree: an Atom, and the key by which components reach it.
 *
 * ⚛️ Jotai's `atom(0)`. `useAtom` becomes two things: a line in `reads`, and the Command `set`.
 * 🔬 The Atom holds no value. It names one, which an `AtomRegistry` keeps, as Jotai's store does.
 * ⚠️ A registry forgets an Atom that nothing reads, and its next reader finds the first value
 *    again. `keepAlive` holds it:
 *    `repos/effect/packages/effect/src/reactivity/AtomRegistry.ts › canBeRemoved`.
 * 🧪 Delete `.pipe(Atom.keepAlive)`: "goes on counting while no component shows the count" fails.
 *    On the page wait for a message, mute, and unmute: the count is 0.
 */
const unreadAtom = Atom.make(0).pipe(Atom.keepAlive)

const Unread = UiAtom.share(unreadAtom, { name: 'Unread' })

/*
 * STEP 3. The code outside: it stands for a socket, and one message comes every 3 seconds. It
 * knows no component, and none knows it. All they have in common is the Atom.
 *
 * ⚛️ `store.setState(…)` called from a file that imports no React.
 * `Atom.update` writes nothing yet: it is an `Effect` that asks for the registry to write in.
 * `Effect.delay` waits first, then runs what stands above it. `forever` starts the wait and the
 * write again each time they end. `forkScoped` runs that beside the page, and stops it when the
 * Layer closes, which no test sees. `effectDiscard` makes a Layer of work that offers no service.
 *
 * `provideMerge` gives the registry to the feed, and hands the same one on to whoever takes this
 * Layer: in `main.ts` that is the page.
 * ⚠️ Two registries are two counts, and nothing says so.
 * 🧪 In STEP 6 write `[Mute, AtomRegistry.layerOptions()]`, a second registry nearer to the
 *    components: the three tests in which a message comes fail. On the page the count stays 0.
 *    `AtomRegistry.layer` in its place changes nothing, as Effect builds one Layer value once for
 *    a mount, and it is the value below. Each `layerOptions()` is a new one.
 * ⚠️ Code with no Layer, such as a listener on `window`, needs a registry that it can import:
 *    `repos/effect/ai-docs/src/90_ui/05_state/60_sharing-atoms.ts` makes one for the whole module.
 */
export const MessageFeedLayer = pipe(
  Atom.update(unreadAtom, (count) => Num.increment(count)),
  Effect.delay('3 seconds'),
  Effect.forever,
  Effect.forkScoped,
  Layer.effectDiscard,
  Layer.provideMerge(AtomRegistry.layer),
)

export const UnreadCountMessage = UiSchema.TaggedEnum({ ClickedMarkRead: {} })

/*
 * STEP 4. A component reads the Atom as it reads a provider, and writes it by a Command.
 *
 * ⚛️ `const [unread, setUnread] = useAtom(unreadAtom)`.
 * 🔬 `ui/UiAtom.ts › providerIn` stands in for a provider: it subscribes to the registry while the
 *    Atom has a reader.
 * ⚡ A message that comes runs this view, and no other.
 *
 * In the devtools a click on "Mark all read" is three rows of `UnreadCount[]`: `ClickedMarkRead`,
 * then `Unread.set` started and ended.
 * ⚠️ What the feed writes is no row at all: the count on the page changes, and the list does not
 *    say why. That is the price of a value that code outside may write. "Time travel" does not
 *    take the count back either: beside an older row the page shows the count of now.
 */
export const UnreadCount = Html.component({
  message: UnreadCountMessage,
  model: Schema.Struct({}),
  name: 'UnreadCount',
  reads: { unread: Unread },
}).make({
  init: () => ({}),

  update: {
    /*
     * The feed goes on from the 0, as it adds to what the registry holds.
     * 🧪 Write `$.model` in place of `$.run(…)`: "writes the count that the feed goes on from"
     *    fails. On the page the button does nothing.
     */
    ClickedMarkRead: ($) => $.run(Unread.set(0)),
  },

  view: (h) =>
    h.div.children(
      h.h2.children(`Unread messages: ${h.reads.unread}`),
      h.button.on('click', UnreadCountMessage.ClickedMarkRead()).children('Mark all read'),
    ),
})

/*
 * STEP 5. While the inbox is muted no component reads the count, and it goes on. With the count and
 * the feed inside `UnreadCount`, muting would stop the feed and lose the count.
 */
export const InboxStatus = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'InboxStatus',
  reads: { isMuted: Mute },
}).make({
  init: () => ({}),

  update: ($) => $.model,

  view: (h) => (h.reads.isMuted ? h.h2.children('Muted') : UnreadCount(h, {})),
})

export const InboxNoDeps = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'Inbox',
}).make({
  init: () => ({}),

  update: ($) => $.model,

  /*
   * Neither the count nor the mute is here, nor in a prop: each reader finds its own.
   * ⚠️ No test sees the CSS: without `.class('inbox')` they all pass, and on the page the frame is
   *    gone.
   */
  view: (h) => h.section.class('inbox').children(InboxStatus(h, {}), MuteButton(h, {})),
})

/*
 * STEP 6. The root hosts `Mute`: `provide`, which gave the second lesson its Layer, takes a list
 * that holds providers too.
 *
 * ⚛️ `<MuteProvider><Inbox /></MuteProvider>`, with no element around the root.
 * 🔬 `ui/internal/hostedRun.ts › start` starts it before the root's view, and it lives as long as
 *    the root, read or not. In the devtools it is `Mute[%provider]`, below `Inbox`.
 * The feed could stand in this list too. It is given in `main.ts`, as it is no part of the inbox.
 * ⚠️ `Inbox` still asks for a registry, and never for the feed. Leave `MessageFeedLayer` out of
 *    `main.ts`, and `make typecheck` stops at the last line there with `AtomRegistry` missing. Give
 *    `AtomRegistry.layer` in its place, and it passes, and the count stays 0.
 */
export const Inbox = Component.provide(InboxNoDeps, [Mute])

/*
 * Could the feed be the fifteenth lesson's Subscription, in a provider beside `Mute`? Here, yes.
 * The count would then be in a Model, which the devtools list and a save keeps. Take an Atom when
 * the code outside is not yours to move into the tree, or already keeps its state in Atoms.
 *
 * YOUR CHANGE. A "Go offline" button: while the user is offline no message comes, and "Go online"
 * lets them come again. A component writes this one, and the feed reads it. Where does it live?
 *
 * Paste these tests at the end of `describe('Inbox')` in `__tests__/inbox.test.ts`, see them fail,
 * and make them pass:
 *
 *   it.effect('counts no message while the user is offline', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(InboxCases.live)
 *       yield* TestClock.adjust('3 seconds')
 *       yield* play.click(HtmlLocator.role('button', { name: 'Go offline' }))
 *       yield* play.click(muteButton)
 *
 *       yield* TestClock.adjust('6 seconds')
 *
 *       yield* play.click(unmuteButton)
 *       yield* play.expect(heading).toHaveText('Unread messages: 1')
 *       yield* play.expect(HtmlLocator.role('button', { name: 'Go online' })).toExist()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('counts again once the user is back online', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(InboxCases.live)
 *       yield* play.click(HtmlLocator.role('button', { name: 'Go offline' }))
 *       yield* TestClock.adjust('6 seconds')
 *
 *       yield* play.click(HtmlLocator.role('button', { name: 'Go online' }))
 *
 *       yield* TestClock.adjust('3 seconds')
 *       yield* play.expect(heading).toHaveText('Unread messages: 1')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * In the feed `Atom.get(…)` reads an Atom as an `Effect`, and `Effect.when(…)` runs what stands
 * above it in the `pipe` only if an `Effect` of a boolean says so. Put it above `Effect.delay`.
 * ⚠️ Below, it skips the wait too: while the user is offline `forever` turns with no pause, and
 *    keeps the browser's processor busy.
 * Put the button after "Mark all read": the first test mutes the inbox for a reason. The two then
 * touch, so the gap between them is a rule for the end of the CSS.
 */
