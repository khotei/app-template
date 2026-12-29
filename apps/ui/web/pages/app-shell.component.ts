import { Option, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { PagesRoute } from '#pages/pages.route'
import { SidePanel } from '#pages/side-panel.view'

const AppShellMessage = UiSchema.TaggedEnum({ ClickedSidePanelToggle: {} })

const AppShellModel = Schema.Struct({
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
 * What every page stands in: the ground, the side panel, and `main`, whose `page` slot scrolls by
 * itself. It stands before the api knows the user, so nothing in it calls the api but what the slot
 * holds back.
 */
export const AppShell = Html.component({
  message: AppShellMessage,
  model: AppShellModel,
  name: 'AppShell',
  props: Schema.Struct({ route: PagesRoute }),
  slots: ['page'],
}).make({
  init: () => ({ sidePanelOpen: Option.none() }),
  update: {
    ClickedSidePanelToggle: ($) =>
      $.evolve({ sidePanelOpen: Option.some(!isSidePanelOpen($.model, $.props.route)) }),
  },
  view: (h, model) => {
    const { route } = h.props

    return h.div.class('flex h-dvh gap-2 p-2', groundLooks[route._tag]).children(
      SidePanel(h, {
        onToggle: AppShellMessage.ClickedSidePanelToggle(),
        open: isSidePanelOpen(model, route),
      }),
      h.main
        .class(
          'flex min-w-0 grow flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-edge',
          mainLooks[route._tag],
        )
        .children(h.slots.page),
    )
  },
})
