import { Option, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { SideDrawer } from '@app-template/ui/web-kit'

import {
  SidePanel,
  SidePanelDrawer,
  SidePanelDrawerButton,
  sidePanelName,
} from '#pages/layout/side-panel.view'

const PagesLayoutMessage = UiSchema.TaggedEnum({
  ChangedPage: {},
  ClickedSidePanelToggle: {},
  RequestedCloseDrawer: {},
  RequestedOpenDrawer: {},
})

const PagesLayoutModel = Schema.Struct({
  drawerOpen: Schema.Boolean,
  /** What the user last made of the side panel, on whichever page; the page says until then. */
  sidePanelOpen: Schema.Option(Schema.Boolean),
})

const PagesLayoutProps = Schema.Struct({
  light: Schema.Literals(['ground', 'main']),
  /** Never read: its change alone tells one page from the next, and closes the drawer. */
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
 * `page` slot scrolls by itself. It stands before the api knows the user, so nothing in it calls the
 * api but what the slot holds back.
 */
export const PagesLayout = Html.component({
  message: PagesLayoutMessage,
  model: PagesLayoutModel,
  name: 'PagesLayout',
  props: PagesLayoutProps,
  slots: ['page'],
}).make({
  init: () => ({ drawerOpen: false, sidePanelOpen: Option.none() }),
  onPropsChange: () => PagesLayoutMessage.ChangedPage(),
  update: {
    ChangedPage: ($) => $.evolve({ drawerOpen: false }),
    ClickedSidePanelToggle: ($) =>
      $.evolve({ sidePanelOpen: Option.some(!isSidePanelOpen($.model, $.props)) }),
    RequestedCloseDrawer: ($) => $.evolve({ drawerOpen: false }),
    RequestedOpenDrawer: ($) => $.evolve({ drawerOpen: true }),
  },
  view: (h, model) => {
    const { light } = h.props

    return SideDrawer(h, {
      // On the home page itself New chat changes no route, and the drawer would stay over it.
      content: (drawer) => [
        SidePanelDrawer(h, drawer, { onNewChat: PagesLayoutMessage.RequestedCloseDrawer() }),
      ],
      label: sidePanelName,
      onClose: PagesLayoutMessage.RequestedCloseDrawer(),
      onOpen: PagesLayoutMessage.RequestedOpenDrawer(),
      open: model.drawerOpen,
      view: (drawer) =>
        h.div.class('flex h-dvh gap-2 p-2', groundLooks[light]).children(
          SidePanel(h, drawer, {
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
              h.slots.page,
            ),
        ),
    })
  },
})
