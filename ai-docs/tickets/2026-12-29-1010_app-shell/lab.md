# The app's shell and its side panel

Flow: lab · Branch: `feat/app-shell` · Base: 1a542f50 of `feat/chat-window-L1` (PR 257, not merged
yet), into which its pull request goes

## Intent

`[N:ai]` Proposed from roadmap 43 and the owner's words, for the owner to rewrite:

The app has its side panel. On a wide screen it stands beside the page, open or narrowed to a rail of icons. On a phone it is a drawer. It holds the app's name, New chat and the guest's card. Later tickets add the list, the limit and the signed-in user to it.

> write roadmap with care for composable patterns of reusable components ... views -> parts - this is our kit; parts -> components for specific ui case and behaviour; parts -> for specific use case, screen, feature component. ... Like in Chakra UI, where you have base components, then base composed to specific, then base and specific organised to follow specific context, specific context components organised into feature context. And each high level could use any low level.

How the units follow it:
- **Base:** `Icon`, `IconLink`, `RowLink`.
- **Base composed:** `BrandMark`, `Tooltip`, `SideDrawer`.
- **Context:** `SidePanel`, `SidePanelDrawer`, `GuestCard`.
- **The app's frame:** `AppShell`.

No-gos: no chat list, allowance card, menu, dialog, title pill or "Sign in"; no empty place for any of them; no width of the panel kept over a reload; no shortcut key; no call of the api; nothing of `home-look` (footnote, `Orb`, outlined tone, ask form's box, page titles) or `reply-markdown`.

## Context

Roadmap entry 43 (`app-shell`) of `docs/knowledge/roadmap.md` asks for it, and the owner's design
(its Shell, Main, Chat and Phone screens) draws it. `home-look` and `reply-markdown` are built at the
same time: `home-look` makes `Icon`'s new shapes and its thin stroke, which this lab takes.

**What the runs showed**, on the draft as saved, over 1a542f50:
- **Gates:** `effect-tsgo tsc -b` clean, `bun lint` "No problems in 467 files", `bun fmt` unchanged, `vitest --project unit apps/ui` 167 passed.
- **Chromium, api stubbed, home and a chat at 1440, 1024, 768 and 390:** one `main`, no page scroll, the field focused. The only console message was the stubbed 503.
- **Keyboard:** the order is the panel's button, New chat, field, Send. Focus stays on the button after a press.
- **Drawer:** Tab stays inside. Escape, veil and close button each return focus to the header's button; the swipe closes it.
- **Reload:** the panel goes back to the page's default. A press holds over New chat and Back.

**Unverified:**
- The real api, `make app-start`, `make check` and the e2e were not run.
- Only Chromium was used: no Safari or Firefox, no real phone, no on-screen keyboard, no real screen reader (names and roles were read from the accessibility tree).
- The crash of a slot placed twice, and the shared recognition of Q1 with its 52 of 53 tests, are the reviewer's runs, not repeated here.
- The 336 px at `sm` is computed. That the names "Chats" and "Open the chat list" stay right once the list lands is a judgement.
- The docs rows (D) are not in the draft.

## Fit

- `web-kit/icon.view.ts`: shapes with `rect` and `circle`, thin or bold. In the first commit, as `home-look` builds on it.
- `web-kit/button.view.ts`: the `lit` tone; `IconLink`, a link that looks as `IconButton` does.
- `web-kit/{row-link,brand-mark,side-drawer}.view.ts`, `web-kit/tooltip.component.ts`: a row that is a link, the app's sign, the kit's `Drawer` from the left with its look, a tip beside an icon.
- `web-kit/page-frame.view.ts`: keeps the scrolling content and the foot; the surface around them becomes the shell's `main`.
- `web/features/identity/guest-card.view.ts`: the user as the panel shows them.
- `web/pages/side-panel.view.ts`: the side panel's two compositions, beside the page and in a drawer.
- `web/pages/app-shell.component.ts`: the frame around every page; holds whether the panel and the drawer are open.
- `web/pages/pages.component.ts`: `AppShell` around `IdentityGate`.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The side panel: open, a rail, a phone's drawer, New chat, the guest's card · `make app-start MODE=local`: open `/`, press the panel's button, ask, then narrow the window under 768 px | minimal | build | in progress |

Resume: L1, built and reviewed (L1.2 to L1.5); `make check` with the e2e and the panel's
scenario (S17 of `regression.md`) hold on 5f734afe; its pull request is open. Reread `.claude/skills/lab/SKILL.md`, then `step.md`,
`review.md` and `branches.md`.

## L1 — The app has its side panel

### Shape

**Size.** One module (the web and its kit). The draft on 1a542f50 is 18 files: code +469 −44, tests +123 −3. Docs add about 15 lines. One step, not divided. Three commits:
1. `Icon`, with all that keeps today's icons as they are: thin by default, `iconWeights` for the tones that exist (`primary` bold, `quiet` thin), `bold` on "Try again".
2. The kit's pieces and tokens: the `lit` tone, `IconLink`, `RowLink`, `BrandMark`, `Tooltip`, `SideDrawer`.
3. The shell, `PageFrame`, `index.html`, `Pages`, tests and docs.

"Panel" means the side panel alone. The page's surface is `main…`.

**Already there:**
- The kit's `Drawer` (`repos/effect/packages/effect/src/ui/kit/Drawer.ts:1744`; its header, :3, names "a navigation drawer"). It gives the focus trap and return, Escape, press outside, swipe, and the trigger's ARIA.
- The kit's `Tooltip` (`…/kit/Tooltip.ts:818`) and `TooltipEvents` (:392).
- `glass`, `lit` (`styles.css:142`, `:119`), `@property` (`:96`), `IconButton` (`button.view.ts:37`), `CenteredPage`, which does not change.
- The Router focuses the page's `[autofocus]` field after a page change, so New chat needs no focus code.
- `scriptApi` and `layerBrowserTest` in `__tests__/pages/pages.component.test.ts`.

**Decisions:**

*Sizes.* The page's script grows from 180.9 to 211.0 kB gzip (`vite build`, 1a542f50 against the draft), the CSS from 5.7 to 6.7. Of the script, 9.4 kB is `Tooltip` and 10.3 kB is `Drawer` over a plain `Dialog` (each measured by a build of the first draft without it).

*Rules departed from:*
- **`narrow-screen-comes-first` ("the markup is one") pulls against form 3 of `interface-piece-is-the-plainest-that-holds-it`.** The side taken is form 3: `SidePanel` and `SidePanelDrawer` order and nest the same element functions differently, and a prop that names the place is what form 3 forbids. Both are form, and no neighbour has met the choice. Cost: a new row is written in two compositions, and the panel's markup is in the page twice while the drawer is open (the wide one hidden on a phone, so no reader or Tab meets both).

*Departures from the roadmap's wording:*
- **No empty slots** for the list, the limit and the user (`behaviour-only-as-asked`, `minimal-inside-each-unit`). `AppShell` keeps the one slot `page`: a slot placed in both compositions crashes ("places its slot list twice", the reviewer's run). `chat-list` and `usage-limit` draw their component in each composition with its own `key`, as `GuestCard` is drawn. Cost: on a phone two instances of each live while the drawer is open.
- **The phone's header is the shell's, not `PageFrame`'s** (`page-fills-a-shared-frame`: it is the same on every page and state). In `PageFrame` its button would be handed through both pages, three states of the gate and two fallbacks.
- **No "scenario of the panel's calls"** in the tests: the panel calls nothing.
- **Left out of the kit**, as nothing here draws them: a `Button` under 44 px, a `Card` with its own padding, radius and shadow, the "more" icon, the ground's grain. Row D says which ticket takes each. A row of the panel is 40 px from `md`, through `RowLink`.

*First of their kind.* There is no data-model row.
- **D1. `AppShell` stands around `IdentityGate`.** This is `[Q1]`.
- **D2. `main` is the shell's, `#root` a `div`,** so the panel stands beside `main`, not in it. It changes `index.html:10`.
- **D3. A state that is held, not derived:** `{ drawerOpen, sidePanelOpen: Option<boolean> }`. The page decides until the user presses; then the press holds on every page.
- **D4. `HeldTooltip`, private to the kit's file, a headless component over the kit's `Tooltip`,** holds whether the tip is open, so no caller does.
- **D5. `--glass-fill` is registered and not inherited,** so glass inside glass keeps its own fill: in Chromium the panel is 62 % and the tip inside it 76 %.
- **D6. The tables by route are `as const` alone.** `mainLooks[route._tag]` does not compile while a route is missing. The neighbours that add `satisfies` (`messages.view.ts:13`, `:20`) are in another folder.

*Never deferred:*
- **Security.** The shell is in the server's HTML and holds nothing of a user (`server-render-holds-no-user`).
- **Data loss.** New chat on `/` keeps the draft (seen in Chromium and in a Play). From a chat it leaves by a link, and the ask form's own restore covers the draft.
- **Contracts.** None changes.

*Assumed, open:*
- `[N:ai] Assumed:` `open` **What is the panel before a press?** (a) A rail on the home page, open in a chat, as the design draws them; (b) open everywhere (`AppShell`'s table alone). Pick (a). Cost: it widens as the first question opens its chat (68 to 280 px in about 200 ms).
- `[N:ai] Assumed:` `open` **At which width does the drawer become a panel?** (a) `md`, 768 px; (b) `sm`, 640 px, the design's. Pick (a): at 768 an open panel leaves the page 464 px, at 640 it would leave 336.
- `[N:ai] Assumed:` `open` **What are the names?** (a) The landmark and the dialog are "Chats"; the button is "Open the chat list" or "Close the chat list" with `aria-expanded`: the design's names, true once `chat-list` lands; (b) "Side panel" until then (`side-panel.view.ts`). Pick (a).
- `[N:ai] Assumed:` `pull` **`Drawer` or `Dialog` on a phone?** The roadmap names `Drawer`; the owner's "the smallest web that works" asks for `Dialog`. (a) `Drawer`, which adds the swipe for 10.3 kB gzip; (b) `Dialog`, which changes `SideDrawer` alone, its parts being the same. Pick (a), the roadmap's word for this change.

*Assumed, decided:*
- `[N:ai] Assumed:` `decided` **Does the press outlive a reload?** No. A cookie the server reads per request, or `localStorage` with a jump after the first paint, were the other options.
- `[N:ai] Assumed:` `decided` **Where is New chat in the drawer?** Low, above the guest, as the design draws it (`screen-ranks-its-elements`). The list later fills the middle.
- `[N:ai] Assumed:` `decided` **New chat pressed on `/`?** A plain link, which changes nothing there but closes the drawer. Clearing the field would lose a draft.
- `[N:ai] Assumed:` `decided` **Which controls have a tip?** The rail's two, on the right, after the kit's 600 ms and at once by keyboard, never by touch: only the rail hides names the open panel shows. The tip repeats the `aria-label`, so it is not read twice.
- `[N:ai] Assumed:` `decided` **Where do the words live?** "App Template" in `Brand` of `side-panel.view.ts`, "Guest" in `GuestCard`. The name stands a second time as `index.html`'s title, which can import nothing; one assertion holds the two equal (`one-source-per-fact`) until `home-look` takes the titles.
- `[N:ai] Assumed:` `decided` **The window grows wide with the drawer open?** It stays until Escape or a press on the veil. `drawer.finalFocus` on the side panel's own button (`Dialog.ts:1111-1122`) then takes the focus: in Chromium both ways of closing landed there, and at 390 px both still returned to the header's button, as the hidden one cannot take focus. Without it the focus fell to the body.

*Questions:*
- `[Q1:ai]` **Does the shell stand around the gate, or inside its `page` slot?**
  - **Around, recommended:** the server's HTML holds the panel, only `main` shows the spinner, and an api that is down is said inside `main`. Cost, paid by `chat-list`, `usage-limit` and `chat-title`, not by L1: what needs a known user will stand outside the gate's slot. The later form is one recognition: `Pages` provides `IdentityRecognition`, which `shares` its state as `ApiClientListener` is provided (`pages.component.ts:63`), and the gate, the list, the limit and the title read it. Never a second gate, which would send `POST /identity` twice. The reviewer drafted it: 52 of 53 web tests passed. Its open point is how a defect of the recognition is said, as a hosted provider that dies takes the root with it.
  - **Inside:** those tickets need nothing more. Cost: every load is a lone spinner, then the whole frame at once (at about 1 s with a 300 ms api on a dev server), and the panel leaves whenever the api is down.

**Rows:**

| # | Unit | Neighbour |
|---|---|---|
| K1 | `web-kit/icon.view.ts` `Icon` | itself, `icon.view.ts:18` |
| K2 | `web-kit/button.view.ts` tone `lit`, `IconLink` | `button.view.ts:9`, `:37` |
| K3 | `web-kit/row-link.view.ts` `RowLink` | first of its kind, searched: `h\.a\b` in `web-kit` |
| K4 | `web-kit/brand-mark.view.ts` `BrandMark` | `spinner.view.ts:4` |
| K5 | `web-kit/side-drawer.view.ts` `SideDrawer` | `button.view.ts:21`, a view function over a kit part |
| K6 | `web-kit/tooltip.component.ts` `Tooltip`, over a private `HeldTooltip` | first of its kind, searched: `p\.child\|Tooltip` in `apps/ui` |
| K7 | `web-kit/page-frame.view.ts` loses ground, border, `lit`, `h-dvh` | itself, `:11` |
| K8 | `web-kit/styles.css`: `--color-veil`, `--radius-md`, `@property --glass-fill`, `lit-ground`, `glass-resting` | `styles.css:96`, `:119`, `:142` |
| W1 | `features/identity/guest-card.view.ts` `GuestCard`, exported by `#identity` | `features/chat/messages.view.ts:45` |
| W2 | `pages/side-panel.view.ts` `SidePanel`, `SidePanelDrawerButton`, `SidePanelDrawer`, `sidePanelName` | `features/chat/ask-form.view.ts:41` |
| W3 | `pages/app-shell.component.ts` `AppShell` | `pages/identity-gate.component.ts:20` |
| W4 | `pages/pages.component.ts` draws `AppShell`; `index.html` root a `div`; "Try again" keeps its bold icon | themselves |
| D | `apps/ui/web/CLAUDE.md`, `pages/`: the shell around the gate, and `side-panel.view.ts` beside it; `docs/knowledge/architecture.md`, web-kit's row; the roadmap, below | themselves |

The roadmap's entry 43 drops what is not drawn here, and each item goes to the ticket that draws it: the calls' scenario to `chat-list`; the "more" icon to `chat-list` or `chat-actions`, whichever draws it first; the low `Button` to `reply-markdown`; the `Card` for menus to `chat-actions` and for the title to `chat-title`; the grain to `sign-in-page`.

```ts
// K1. A shape is Lucide's own [tag, attributes]; `brand` is the app's.
type Shape = readonly ['circle' | 'path' | 'rect', Readonly<Record<string, string>>]
Icon(h, name, { size?: 'md' | 'lg', weight?: 'thin' | 'bold' })   // thin by default, 1.5

// K2. The tone picks the icon's weight: primary bold, lit and quiet thin.
IconLink(h, { href, icon, label, tone })

// K3, K4
RowLink(h, href)                                  // .children(Icon, text) at the caller
BrandMark(h)

// K5. Form: repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts, `SettingSwitch`
SideDrawer<M, C extends View.Children<M>, V extends View.Content<M>>(h, {
  content: (drawer) => C, label, onClose: M, onOpen: M, open, view: (drawer) => V })
// it sets swipeDirection: 'left', draws the veil and the popup with their look, and `view` beside them

// K6. repos/effect/ai-docs/src/90_ui/03_headless/20_composing-headless-components.ts
const HeldTooltip = Html.component({
  message: TooltipEvents, model: Schema.Struct({ open: Schema.Boolean }), name: 'HeldTooltip',
  props: Schema.Struct({ disabled: Schema.Boolean }), restore: false,
}).make({ init, parts: (p, { open }) => p.child(KitTooltip, { … }), update })
export const Tooltip(h, { control, disabled?, key, label })   // control: a `button` or an `a`

// W1, W2
GuestCard(h, { narrow })
SidePanel(h, drawer, { onToggle, open })          // nav, `hidden md:flex`, w-70 or w-17
SidePanelDrawerButton(h, drawer)                  // drawer.trigger(IconButton)
SidePanelDrawer(h, drawer, { onNewChat })         // the `content` of `SideDrawer`

// W3. Slots: repos/effect/ai-docs/src/90_ui/02_composition/40_slots.ts
const AppShellMessage = UiSchema.TaggedEnum({
  ChangedRoute: {}, ClickedSidePanelToggle: {}, RequestedCloseDrawer: {}, RequestedOpenDrawer: {},
})
const AppShellModel = Schema.Struct({
  drawerOpen: Schema.Boolean, sidePanelOpen: Schema.Option(Schema.Boolean),
})
const sidePanelOpens = { Chat: true, Home: false } as const   // by route, as groundLooks, mainLooks
export const AppShell = Html.component({
  message: AppShellMessage, model: AppShellModel, name: 'AppShell',
  props: Schema.Struct({ route: PagesRoute }), slots: ['page'],
}).make({ init, onPropsChange: () => AppShellMessage.ChangedRoute(), update, view })

// W4
AppShell(h, { props: { route }, slots: {
  page: IdentityGate(h, { slots: { page: [Page, UserUnknownNotifier(h, {})] } }) } })
```

The light: `lit` on the home page's `main` alone; in a chat `main` is flat and `lit-ground` stands behind it.

**What each added behaviour saves:**

| Behaviour | Without it |
|---|---|
| `ChangedRoute` closes the drawer | Back with the drawer open leaves it over the other page (seen in Chromium) |
| New chat in the drawer sends `RequestedCloseDrawer` | on `/` the link changes no route and the drawer stays (seen in Chromium) |
| Tips off while the panel is open | a tip repeats a name that is in sight |
| `motion-safe:` on the slide and the width | reduced motion would slide; now 280 px at once, and the drawer only fades |

`restore: false` on `AppShell` was tried and dropped: four reload cases were the same with it and without it.

**States:**

| State | What stands |
|---|---|
| ideal | the panel beside the page |
| empty | the panel without a list: name, New chat, guest |
| loading | the panel at once, the spinner in `main` |
| partial | none: the panel reads nothing |
| error | the panel stands; the alert and "Try again" in `main`, the notice top right |

**Examples:**

*The panel is as its page has it until the user presses.*
- Given the home page and a chat, When each is first drawn, Then the panel is a rail on the first and open beside the second. Seam: a Scene of `AppShell`.
- Given the home page's rail, When its button is pressed twice, Then the panel opens and narrows. Seam: a Scene of `AppShell`.
- Given `/` or a chat's address, When the server answers, Then its HTML holds the panel "Chats" beside `main` with the spinner, open at the chat's, and the document's title is the panel's name. Seam: `layerHttp(Root)`.

*A name out of sight is in a tip.*
- Given the rail, When the keyboard comes to New chat, Then a tip names it; and Given the open panel, Then none does. Seam: a Play of `Root`.

*On a phone the panel is a drawer that gives way to the page.*
- Given a phone's page, When its button is pressed and then the drawer's own, Then the drawer opens and closes. Seam: a Play of `Root`.
- Given a draft on `/` and the drawer open, When New chat is pressed, Then the drawer closes and the draft stands. Seam: a Play of `Root`.
- Given the drawer open in a chat, When Back is pressed, Then the drawer is closed on the page it opens. Seam: a Play of `Root`.

**Tests.** Controls are found by role and name.
- `__tests__/pages/app-shell.component.test.ts`, new: the two Scenes.
- `pages.component.test.ts` gains `describe('the side panel')` with 4 Plays: the tip, the drawer's two buttons, New chat, Back. One old assertion ("no button at all" under blocked cookies) becomes "no Try again".
- `root.component.test.ts`: the first case names the panel, `main` and the spinner, and holds the title equal to the panel's name; the chat's case also asserts the open panel.
- Escape, veil, focus trap and swipe are the kit's behaviour and are seen in the browser, not tested again. That a press holds over a page change was seen in Chromium and has no test.
- Seen failing against a break, one at a time: the tip always on, the tip always off, another name in the panel, the pages' defaults swapped, the press ignored, no `onPropsChange`, New chat inert.

**Visible check:** `bun --bun vitest run --project unit apps/ui` (167 passed on the draft), then `make app-start MODE=local` and Chrome at 1440 and 390 px:
1. `/` is a rail; its button opens it; hovering an icon shows its tip.
2. Ask: the chat opens with the panel open, and the light is behind it.
3. At 390 px the button slides the drawer in; Escape, the veil, a swipe and New chat close it.

### Notes

- `[N:ai]` Built in L1.2 (the frame, the panel, the tip), L1.3 (the drawer) and L1.4 (the roadmap), with
  no commit of the kit alone, as its pieces would be drawn by nothing.
- `[N:ai]` Reviewed to L1.5 by Intent, Hunt and Rules. Fixed in L1.5: a tip that stood again after the
  panel narrowed (shown in Chromium); a thick icon on New chat in the open panel; a notice over the
  drawer's button on a phone; `main` with no `min-h-0`; three weak or missing cases; what the roadmap
  did not hand on.
- `[N:ai]` On the owner's Mac, 5f734afe: `make check` green, 715 unit and 152 e2e tests; S16 seen whole in
  a headless Chrome with the real api and model, one question asked. The console held one error, a 404
  on `/favicon.ico`, as the web has no icon.
- `[N:ai]` The panel's scenario is S17 since the merge of L1.9: `main` took S16 for a Cancel.
- `[N:ai]` The folders moved under this lab with L1.10 (`folder-structure`): a path above is as it was
  when written, `apps/ui/web` now `apps/web`, `apps/ui/packages` now `application/ui/packages`.
- `[N:ai]` With L1.12 the guest's card stands in `apps/web/features/identity/elements/guest-card/`, by the
  owner's word on the chat window's PR: a folder for each element.
- `[Q:ai]` `.claude/rules/ui/screens.md` loads on web-kit's `.view.ts` alone, and `Tooltip` is its first
  `.component.ts`. Proposed: add `application/ui/packages/web-kit/**/*.component.ts` to its `paths:`.

## Knowledge

- `[D]` 2026-12-29, the owner's "Ок" to the three questions put to him: the shell stands around the gate,
  seen before the api answers (`Q1`); the panel is a rail on the home page and open in a chat until the
  user presses, and a reload forgets the press; on a phone it is the kit's `Drawer`, with its swipe. The
  other `Assumed:` lines were in the `lab.md` shown with them, and none was struck.
- `[N:ai]` `feat/home-look` (1faa2aff) is merged in before the build, as it holds `Icon` in its new form.
  Three rows change by it, and this holds over the Shape:
  - **K1** falls: an icon is a function of `h` in `icons`, its option `stroke: 'regular' | 'thin'`,
    `regular` by default. This lab adds `brand`, `panelLeft`, `squarePen`, and `IconButton` and
    `IconLink` draw thin but on the primary tone. "Try again" needs no change.
  - The app's name is `appName`, one constant that the title and the panel read, so the assertion that
    compares two copies falls. It moves from `pages.component.ts` to `side-panel.view.ts`, which that
    file imports.
  - **K7** keeps the foot as `home-look` has it.

## Later

- In a window as low as 320×256 (a desktop at 400 % zoom) the phone's header leaves one line of a chat in
  sight, though all of it can be scrolled to — `apps/web/pages/app-shell.component.ts`, `header` — open
- New chat pressed in the drawer on `/` itself gives the focus to the drawer's button, not to the field,
  as from a chat — the same file, `onNewChat` — open
