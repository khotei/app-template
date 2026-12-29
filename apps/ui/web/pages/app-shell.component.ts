import { Option, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { SideDrawer } from '@app-template/ui-packages/web-kit/side-drawer.view'

import { PagesRoute } from '#pages/pages.route'
import {
  SidePanel,
  SidePanelDrawer,
  SidePanelDrawerButton,
  sidePanelName,
} from '#pages/side-panel.view'

const AppShellMessage = UiSchema.TaggedEnum({
  ChangedRoute: {},
  ClickedSidePanelToggle: {},
  RequestedCloseDrawer: {},
  RequestedOpenDrawer: {},
})

const AppShellModel = Schema.Struct({
  drawerOpen: Schema.Boolean,
  /** What the user last made of the side panel, on whichever page; the page says until then. */
  sidePanelOpen: Schema.Option(Schema.Boolean),
})

const groundLooks = { Chat: 'lit-ground', Home: '' } as const
const mainLooks = { Chat: '', Home: 'lit' } as const
const sidePanelOpens = { Chat: true, Home: false } as const

const isSidePanelOpen = (
  { sidePanelOpen }: typeof AppShellModel.Type,
  route: typeof PagesRoute.Type,
) => Option.getOrElse(sidePanelOpen, () => sidePanelOpens[route._tag])

/**
 * What every page stands in: the ground, the side panel, a drawer on a phone, and `main`, whose
 * `page` slot scrolls by itself. It stands before the api knows the user, so nothing in it calls the
 * api but what the slot holds back.
 */
export const AppShell = Html.component({
  message: AppShellMessage,
  model: AppShellModel,
  name: 'AppShell',
  props: Schema.Struct({ route: PagesRoute }),
  slots: ['page'],
}).make({
  init: () => ({ drawerOpen: false, sidePanelOpen: Option.none() }),
  onPropsChange: () => AppShellMessage.ChangedRoute(),
  update: {
    ChangedRoute: ($) => $.evolve({ drawerOpen: false }),
    ClickedSidePanelToggle: ($) =>
      $.evolve({ sidePanelOpen: Option.some(!isSidePanelOpen($.model, $.props.route)) }),
    RequestedCloseDrawer: ($) => $.evolve({ drawerOpen: false }),
    RequestedOpenDrawer: ($) => $.evolve({ drawerOpen: true }),
  },
  view: (h, model) => {
    const { route } = h.props

    return SideDrawer(h, {
      // On the home page itself New chat changes no route, and the drawer would stay over it.
      content: (drawer) =>
        SidePanelDrawer(h, drawer, { onNewChat: AppShellMessage.RequestedCloseDrawer() }),
      label: sidePanelName,
      onClose: AppShellMessage.RequestedCloseDrawer(),
      onOpen: AppShellMessage.RequestedOpenDrawer(),
      open: model.drawerOpen,
      view: (drawer) =>
        h.div.class('flex h-dvh gap-2 p-2', groundLooks[route._tag]).children(
          SidePanel(h, drawer, {
            onToggle: AppShellMessage.ClickedSidePanelToggle(),
            open: isSidePanelOpen(model, route),
          }),
          h.main
            .class(
              'flex min-h-0 min-w-0 grow flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-edge',
              mainLooks[route._tag],
            )
            .children(
              h.header
                .class('flex shrink-0 p-3 md:hidden')
                .children(SidePanelDrawerButton(h, drawer)),
              h.slots.page,
            ),
        ),
    })
  },
})
