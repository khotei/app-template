import type { Html } from 'effect/ui/html'

import { CopyButton } from '#web-kit/copy-button.component'
import { Reveal } from '#web-kit/reveal.view'

/**
 * Code as it was written, under its language, empty where none is known, and a button that copies
 * it. `key` tells it from the other blocks of its component.
 */
export const CodeBlock = <M>(
  h: Html.H<M>,
  {
    code,
    key,
    language,
  }: { readonly code: string; readonly key: string; readonly language: string },
) =>
  h.div
    .class('group/owner overflow-hidden rounded-sm border border-border bg-well shadow-well')
    .children(
      h.div
        .class('flex items-center justify-between gap-2 border-b border-border p-1 pl-4')
        .children(
          h.span
            .class('min-w-0 truncate font-mono text-overline text-subtle-foreground uppercase')
            .children(language),
          Reveal(h).children(CopyButton(h, { key, props: { label: 'Copy', text: code } })),
        ),
      h.pre
        .class('overflow-x-auto p-4 font-mono text-code -outline-offset-2')
        .children(h.code.children(code)),
    )
