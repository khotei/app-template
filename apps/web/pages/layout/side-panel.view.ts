import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

import {
  BrandMark,
  Icon,
  IconButton,
  IconLink,
  Overline,
  RowLink,
  type SideDrawerParts,
  Tooltip,
} from '@app-template/ui/web-kit'

import { GuestCard } from '#identity'
import { PagesRoute } from '#pages/pages.route'

export const appName = 'App Template'

/** The name of the panel, and of the drawer it is on a phone. */
export const sidePanelName = 'Chats'
const newChatName = 'New chat'
const closeName = 'Close the chat list'
const openName = 'Open the chat list'

const panelLooks = { open: 'w-70 rounded-xl', rail: 'w-17 rounded-2xl' } as const
const columnLooks = { open: 'w-70 gap-4 p-1.5', rail: 'w-17 gap-2 px-1.5 pt-4 pb-3' } as const
const guestLooks = { open: 'h-14 px-3', rail: 'h-11 px-2.5' } as const
const headLooks = { open: 'justify-between pt-1.5 pl-3', rail: 'flex-col gap-4' } as const

const Brand = <M>(h: Html.H<M>, { narrow }: { readonly narrow: boolean }) =>
  h.span
    .class('flex items-center gap-3 text-label font-semibold')
    .children(BrandMark(h), h.span.class(narrow && 'sr-only').children(appName))

/** An act more than a place: it is not marked on the home page either. */
const NewChatRow = <M>(h: Html.H<M>) =>
  RowLink(h, { current: false, href: PagesRoute.Home.href() }).children(
    Icon(h, 'squarePen', { stroke: 'thin' }),
    newChatName,
  )

/** The user's chats, in the one box of the panel that scrolls, whose sides leave room for a row's mark. */
const Chats = <M, C extends View.Content<M, unknown>>(h: Html.H<M>, chats: C) =>
  h.div
    .class('flex min-h-0 grow flex-col gap-1')
    .children(
      Overline(h, { tone: 'quiet' }).class('shrink-0 px-3').children(sidePanelName),
      h.div.class('-mx-1.5 min-h-0 grow overflow-y-auto overscroll-contain p-1.5').children(chats),
    )

/**
 * The panel beside the page on a wide screen: `open`, with the list of `chats`, or a rail of its
 * icons, each with its name in a tip. Its button takes the focus of a `drawer` that closes over a
 * window grown wide.
 */
export const SidePanel = <M, C extends View.Content<M, unknown>>(
  h: Html.H<M>,
  drawer: SideDrawerParts,
  {
    chats,
    onToggle,
    open,
  }: { readonly chats: C; readonly onToggle: NoInfer<M>; readonly open: boolean },
) => {
  const form = open ? 'open' : 'rail'
  const toggleName = open ? closeName : openName

  return h.nav
    .attr('aria-label', sidePanelName)
    .class(
      'hidden shrink-0 overflow-hidden glass glass-resting shadow-rim motion-safe:transition-[width,border-radius] motion-safe:duration-200 motion-safe:ease-out md:flex',
      panelLooks[form],
    )
    .children(
      h.div.class('flex shrink-0 flex-col', columnLooks[form]).children(
        h.div.class('flex items-center', headLooks[form]).children(
          Brand(h, { narrow: !open }),
          Tooltip(h, {
            control: drawer.finalFocus(
              IconButton(h, {
                icon: 'panelLeft',
                label: toggleName,
                onPress: onToggle,
                tone: 'quiet',
              }).attr('aria-expanded', open ? 'true' : 'false'),
            ),
            disabled: open,
            key: 'toggle',
            label: toggleName,
          }),
        ),
        h.div.class(!open && 'self-center').children(
          Tooltip(h, {
            control: open
              ? NewChatRow(h)
              : IconLink(h, {
                  href: PagesRoute.Home.href(),
                  icon: 'squarePen',
                  label: newChatName,
                  tone: 'lit',
                }),
            disabled: open,
            key: 'new-chat',
            label: newChatName,
          }),
        ),
        open && Chats(h, chats),
        h.div.class('mt-auto').children(GuestCard(h, { narrow: !open }).class(guestLooks[form])),
      ),
    )
}

/** The button of a phone's header that slides the panel in. */
export const SidePanelDrawerButton = <M>(h: Html.H<M>, drawer: SideDrawerParts) =>
  drawer.trigger(IconButton(h, { icon: 'panelLeft', label: openName, tone: 'quiet' }))

/** The panel as a phone's drawer holds it, its acts low, where a thumb is. */
export const SidePanelDrawer = <M, C extends View.Content<M, unknown>>(
  h: Html.H<M>,
  drawer: SideDrawerParts,
  { chats, onNewChat }: { readonly chats: C; readonly onNewChat: NoInfer<M> },
) =>
  h.div
    .class('flex min-h-0 grow flex-col gap-4')
    .children(
      h.div
        .class('flex items-center gap-2 pt-1.75 pl-1.75')
        .children(
          drawer.close(IconButton(h, { icon: 'panelLeft', label: closeName, tone: 'quiet' })),
          Brand(h, { narrow: false }),
        ),
      Chats(h, chats),
      h.div
        .class('flex flex-col gap-4')
        .children(
          NewChatRow(h).on('click', onNewChat),
          GuestCard(h, { narrow: false }).class(guestLooks.open),
        ),
    )
