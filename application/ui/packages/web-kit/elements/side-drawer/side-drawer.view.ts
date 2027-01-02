import type { Component, View } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import { Drawer } from 'effect/ui/kit'

export type SideDrawerParts = Component.Headless.Parts<typeof Drawer>

/**
 * The kit's `Drawer` that slides in from the left, over a veil, and is swiped back there; `label` is
 * the name a screen reader says. `view` draws the page around it, with the parts that open it, and
 * `content` what it holds, drawn while it is open. Its owner holds `open`.
 */
export const SideDrawer = <M, C extends View.Children<M>, V extends View.Content<M, unknown>>(
  h: Html.H<M>,
  {
    content,
    label,
    onClose,
    onOpen,
    open,
    view,
  }: {
    readonly content: (drawer: SideDrawerParts) => C
    readonly label: string
    readonly onClose: NoInfer<M>
    readonly onOpen: NoInfer<M>
    readonly open: boolean
    readonly view: (drawer: SideDrawerParts) => V
  },
) =>
  Drawer(h, {
    onEmit: {
      RequestedClose: () => onClose,
      RequestedOpen: () => onOpen,
      Settled: () => undefined,
      Snapped: () => undefined,
    },
    props: { open, swipeDirection: 'left' },
    view: (drawer) =>
      h.div
        .class('contents')
        .children(
          view(drawer),
          drawer
            .portal(h.div)
            ?.children(
              drawer.backdrop(
                h.div.class(
                  'fixed inset-0 bg-veil transition-opacity duration-180 data-ending-style:duration-120 data-ending-style:opacity-0 data-starting-style:opacity-0',
                ),
              ),
              drawer
                .popup(
                  h.div
                    .attr('aria-label', label)
                    .class(
                      'fixed inset-y-2 right-14 left-2 flex max-w-78 flex-col overflow-y-auto overscroll-contain rounded-xl p-1.5 glass shadow-raised transition duration-220 ease-out data-ending-style:duration-160 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:translate-x-(--drawer-swipe-movement-x) motion-safe:data-ending-style:-translate-x-full motion-safe:data-ending-style:opacity-100 motion-safe:data-starting-style:-translate-x-full motion-safe:data-starting-style:opacity-100',
                    ),
                )
                .children(...content(drawer)),
            ),
        ),
  })
