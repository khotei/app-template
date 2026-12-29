import type { Html } from 'effect/ui/html'

import { BrandMark } from '@app-template/ui-packages/web-kit/brand-mark.view'
import { IconButton, IconLink } from '@app-template/ui-packages/web-kit/button.view'
import { Icon } from '@app-template/ui-packages/web-kit/icon.view'
import { RowLink } from '@app-template/ui-packages/web-kit/row-link.view'
import { Tooltip } from '@app-template/ui-packages/web-kit/tooltip.component'

import { GuestCard } from '#identity'
import { PagesRoute } from '#pages/pages.route'

export const appName = 'App Template'

const sidePanelName = 'Chats'
const newChatName = 'New chat'
const closeName = 'Close the chat list'
const openName = 'Open the chat list'

const Brand = <M>(h: Html.H<M>, { narrow }: { readonly narrow: boolean }) =>
  h.span
    .class('flex items-center gap-3 text-label font-semibold')
    .children(BrandMark(h), h.span.class(narrow && 'sr-only').children(appName))

const NewChatRow = <M>(h: Html.H<M>) =>
  RowLink(h, PagesRoute.Home.href()).children(Icon(h, 'squarePen'), newChatName)

/**
 * The panel beside the page on a wide screen: `open`, or a rail of its icons, each with its name in a
 * tip.
 */
export const SidePanel = <M>(
  h: Html.H<M>,
  { onToggle, open }: { readonly onToggle: NoInfer<M>; readonly open: boolean },
) => {
  const toggleName = open ? closeName : openName

  return h.nav
    .attr('aria-label', sidePanelName)
    .class(
      'hidden shrink-0 overflow-hidden glass glass-resting shadow-rim motion-safe:transition-[width,border-radius] motion-safe:duration-200 md:flex',
      open ? 'w-70 rounded-xl' : 'w-17 rounded-2xl',
    )
    .children(
      h.div
        .class('flex shrink-0 flex-col', open ? 'w-70 gap-4 p-1.5' : 'w-17 gap-2 px-1.5 py-4')
        .children(
          h.div
            .class('flex items-center', open ? 'justify-between pt-1.5 pl-3' : 'flex-col gap-4')
            .children(
              Brand(h, { narrow: !open }),
              Tooltip(h, {
                control: IconButton(h, {
                  icon: 'panelLeft',
                  label: toggleName,
                  onPress: onToggle,
                  tone: 'quiet',
                }).attr('aria-expanded', open ? 'true' : 'false'),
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
          h.div.class('mt-auto').children(GuestCard(h, { narrow: !open })),
        ),
    )
}
