import { Number as Num, Option, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatListText } from '@app-template/ui/chat'
import { InlineAlert, SideDrawer } from '@app-template/ui/web-kit'

import { ChatList } from '#features/chat-list'
import { IdentityGate } from '#features/identity'
import {
  SidePanel,
  SidePanelDrawer,
  SidePanelDrawerButton,
  sidePanelName,
} from '#pages/layout/side-panel.view'

const PagesLayoutMessage = UiSchema.TaggedEnum({
  AskedAgainIdentityGate: {},
  ChangedPage: {},
  ClickedSidePanelToggle: {},
  RequestedCloseDrawer: {},
  RequestedOpenDrawer: {},
})

const PagesLayoutModel = Schema.Struct({
  /** Counts the gate's asks for the user: what the recognition broke is back by a new key alone. */
  attempt: Schema.Int,
  drawerOpen: Schema.Boolean,
  /** What the user last made of the side panel, on whichever page; the page says until then. */
  sidePanelOpen: Schema.Option(Schema.Boolean),
})

const PagesLayoutProps = Schema.Struct({
  light: Schema.Literals(['ground', 'main']),
  /** Of the page that is open, whose row is the current one; its change closes the drawer. */
  path: Schema.String,
  sidePanel: Schema.Literals(['open', 'rail']),
})

const groundLooks = { ground: 'lit-ground', main: '' } as const
const mainLooks = { ground: '', main: 'lit' } as const
const sidePanelOpens = { open: true, rail: false } as const

const isSidePanelOpen = (
  { sidePanelOpen }: typeof PagesLayoutModel.Type,
  { sidePanel }: typeof PagesLayoutProps.Type,
) => Option.getOrElse(sidePanelOpen, () => sidePanelOpens[sidePanel])

/**
 * What every page stands in: the ground, the side panel, a drawer on a phone, and `main`, whose
 * `page` slot scrolls by itself. It stands before the api knows the user, so the gate holds that slot
 * back, and the list of chats waits by itself.
 */
export const PagesLayout = Html.component({
  message: PagesLayoutMessage,
  model: PagesLayoutModel,
  name: 'PagesLayout',
  props: PagesLayoutProps,
  slots: ['page'],
}).make({
  init: () => ({ attempt: 1, drawerOpen: false, sidePanelOpen: Option.none() }),
  onPropsChange: () => PagesLayoutMessage.ChangedPage(),
  update: {
    AskedAgainIdentityGate: ($) => $.evolve({ attempt: Num.increment }),
    ChangedPage: ($) => $.evolve({ drawerOpen: false }),
    ClickedSidePanelToggle: ($) =>
      $.evolve({ sidePanelOpen: Option.some(!isSidePanelOpen($.model, $.props)) }),
    RequestedCloseDrawer: ($) => $.evolve({ drawerOpen: false }),
    RequestedOpenDrawer: ($) => $.evolve({ drawerOpen: true }),
  },
  view: (h, model) => {
    const { light, path } = h.props
    const Chats = (place: 'drawer' | 'panel') =>
      ChatList(h, {
        fallback: () => InlineAlert(h, `${ChatListText.broken} Reload the page.`),
        key: `${place} ${model.attempt}`,
        // The row of the chat that is open changes no route, and the drawer would stay over it.
        onEmit: { PickedChat: () => PagesLayoutMessage.RequestedCloseDrawer() },
        props: { path },
      })

    return SideDrawer(h, {
      // On the home page itself New chat changes no route, and the drawer would stay over it.
      content: (drawer) => [
        SidePanelDrawer(h, drawer, {
          chats: Chats('drawer'),
          onNewChat: PagesLayoutMessage.RequestedCloseDrawer(),
        }),
      ],
      label: sidePanelName,
      onClose: PagesLayoutMessage.RequestedCloseDrawer(),
      onOpen: PagesLayoutMessage.RequestedOpenDrawer(),
      open: model.drawerOpen,
      view: (drawer) =>
        h.div.class('flex h-dvh gap-2 p-2', groundLooks[light]).children(
          SidePanel(h, drawer, {
            chats: Chats('panel'),
            onToggle: PagesLayoutMessage.ClickedSidePanelToggle(),
            open: isSidePanelOpen(model, h.props),
          }),
          h.main
            .class(
              'flex min-h-0 min-w-0 grow flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-edge',
              mainLooks[light],
            )
            .children(
              h.header
                .class('flex shrink-0 p-3 md:hidden')
                .children(SidePanelDrawerButton(h, drawer)),
              IdentityGate(h, {
                key: String(model.attempt),
                onEmit: { AskedAgain: () => PagesLayoutMessage.AskedAgainIdentityGate() },
                slots: { page: h.slots.page },
              }),
            ),
        ),
    })
  },
})
