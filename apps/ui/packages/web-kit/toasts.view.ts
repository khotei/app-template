import type { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import type { ToastProvider } from 'effect/ui/kit'

import { Button } from '#web-kit/button.view'
import { Card } from '#web-kit/card.view'

/**
 * The notices of the page, drawn from the parts of the kit's `ToastProvider`: in its corner, and on a
 * phone under the header, whose button they would cover.
 */
export const Toasts = <M>(
  h: Html.H<M>,
  toastProvider: Component.Headless.Parts<typeof ToastProvider>,
) =>
  toastProvider
    .viewport(
      h.div.class(
        'fixed top-20 right-6 bottom-auto left-6 flex max-w-96 flex-col gap-2 overflow-visible bg-transparent text-foreground sm:left-auto md:top-6',
      ),
    )
    .children(
      toastProvider.toasts.map((toast) =>
        toastProvider
          .root({ element: Card(h, { surface: 'glass' }), toast })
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
