import { DevTools } from '@effect/ui-devtools'
import { Effect, Layer, Option } from 'effect'
import { BrowserHost } from 'effect/ui/html'

import { AskBox } from '#ui-learning/l01-loop/ask-box'
import { AskPanel } from '#ui-learning/l02-command/ask-panel'
import { ChatList } from '#ui-learning/l03-children/chat-list'
import { DraftPreview } from '#ui-learning/l04-view-functions/draft-preview'
import { ChatPins } from '#ui-learning/l05-slots/chat-pins'
import { ReplyCard } from '#ui-learning/l06-headless/reply-card'
import { ChatDetails } from '#ui-learning/l07-compound/chat-details'
import { ChatActions } from '#ui-learning/l08-context/chat-actions'
import { ChatSettings } from '#ui-learning/l09-kit/chat-settings'
import { ChatSwitcher } from '#ui-learning/l10-big-component/chat-switcher'
import { TokenChart } from '#ui-learning/l11-mounts/token-chart'
import { ChatFinder } from '#ui-learning/l12-query/chat-finder'
import { ChatAsks } from '#ui-learning/l13-write/chat-asks'
import { ShareForm } from '#ui-learning/l14-form/share-form'
import { AutosavedDraft } from '#ui-learning/l15-subscription/autosaved-draft'
import { Inbox, MessageFeedLayer } from '#ui-learning/l16-atoms/inbox'
import { LessonTable } from '#ui-learning/lesson-table.util'
import type { PageFolder } from '#ui-learning/site/course'
import { getLessonFolder } from '#ui-learning/site/lesson-address'
import { SiteRoute } from '#ui-learning/site/site-route'

const root = document.getElementById('root')
if (root === null) throw new Error('#root is missing from index.html')

/*
 * Each lesson alone at `/<folder>`. Every other path is the site's, `site/main.ts`, which lists the
 * lessons in `site/course.ts`. One that stands only there, or only here, does not compile.
 *
 * ⚛️ `createRoot(root).render(…)`.
 * 🔬 A mount is a Layer: the lesson is on the page while the Layer is up, and `launch` keeps it up:
 *    `ui/html/BrowserHost.ts:519`, `ui/` as in the first lesson's header.
 * ⚠️ No `import(…)` here: Vite then reloads the page on a save of a lesson, in place of the
 *    devtools' swap of its component.
 */
const lessons = {
  'l01-loop': BrowserHost.mount(AskBox, {}, root),
  'l02-command': BrowserHost.mount(AskPanel, {}, root),
  'l03-children': BrowserHost.mount(ChatList, {}, root),
  'l04-view-functions': BrowserHost.mount(DraftPreview, {}, root),
  'l05-slots': BrowserHost.mount(ChatPins, {}, root),
  'l06-headless': BrowserHost.mount(ReplyCard, {}, root),
  'l07-compound': BrowserHost.mount(ChatDetails, {}, root),
  'l08-context': BrowserHost.mount(ChatActions, {}, root),
  'l09-kit': BrowserHost.mount(ChatSettings, {}, root),
  'l10-big-component': BrowserHost.mount(ChatSwitcher, {}, root),
  'l11-mounts': BrowserHost.mount(TokenChart, {}, root),
  'l12-query': BrowserHost.mount(ChatFinder, {}, root),
  'l13-write': BrowserHost.mount(ChatAsks, {}, root),
  'l14-form': BrowserHost.mount(ShareForm, {}, root),
  'l15-subscription': BrowserHost.mount(AutosavedDraft, {}, root),
  'l16-atoms': BrowserHost.mount(Inbox, {}, root).pipe(Layer.provide(MessageFeedLayer)),
} satisfies Record<PageFolder, unknown>

// None in the site's frame, where the open panel would cover the whole lesson.
const DevToolsLayer = window.top === window ? DevTools.layer() : Layer.empty

Option.match(LessonTable.pick(lessons, location.pathname), {
  // The site says what an address with no lesson is, and how to run one with a server of its own.
  onNone: () => {
    const folder = getLessonFolder(location.pathname)
    location.replace(SiteRoute.Lesson.href({ params: { folder } }))
  },
  onSome: (lesson) => lesson.pipe(Layer.provide(DevToolsLayer), Layer.launch, Effect.runFork),
})
