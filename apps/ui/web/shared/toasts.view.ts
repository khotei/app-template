import type { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import type { ToastProvider } from 'effect/ui/kit'

import { Button } from '#web/shared/button.view'
import { Card } from '#web/shared/card.view'

/** The notices of the page, in its corner, drawn from the parts of the kit's `ToastProvider`. */
export const Toasts = <M>(
  h: Html.H<M>,
  toastProvider: Component.Headless.Parts<typeof ToastProvider>,
) =>
  toastProvider
    .viewport(
      h.div.class(
        'fixed top-6 right-6 bottom-auto left-auto flex max-w-96 flex-col gap-2 overflow-visible bg-transparent text-foreground',
      ),
    )
    .children(
      toastProvider.toasts.map((toast) =>
        toastProvider
          .root({ element: Card(h), toast })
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
