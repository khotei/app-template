import type { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import type { ToastProvider } from 'effect/ui/kit'

import { Button } from '#web-kit/elements/button/button.view'
import { Card } from '#web-kit/elements/card/card.view'

/** The notices of the page, drawn from the parts of `ToastProvider`, where its caller places them. */
export const Toasts = <M>(
  h: Html.H<M>,
  toastProvider: Component.Headless.Parts<typeof ToastProvider>,
) =>
  toastProvider
    .viewport(
      h.div.class('fixed flex flex-col gap-2 overflow-visible bg-transparent text-foreground'),
    )
    .children(
      toastProvider.toasts.map((toast) =>
        toastProvider
          .root({ element: Card(h, { surface: 'glass' }).class('rounded-lg px-4 py-3'), toast })
          .children(
            h.div
              .class('flex items-center gap-4')
              .children(
                toastProvider
                  .title({ element: h.strong.class('text-label'), toast })
                  .children(toast.title),
                toastProvider.close({ element: Button(h), toast }).children('Dismiss'),
              ),
          ),
      ),
    )
