import type { Html } from 'effect/ui/html'

import { CopyButton } from '#web-kit/elements/copy-button/copy-button.component'
import { Overline } from '#web-kit/elements/overline/overline.view'
import { Reveal, RevealOwner } from '#web-kit/elements/reveal/reveal.view'

/**
 * Code as it was written, under its language, where it names one, and a button that copies it.
 * `key` tells it from the other blocks of its component.
 */
export const CodeBlock = <M>(
  h: Html.H<M>,
  {
    code,
    key,
    language,
  }: { readonly code: string; readonly key: string; readonly language?: string | undefined },
) =>
  RevealOwner(h)
    .class('overflow-hidden rounded-sm border border-border bg-well shadow-well')
    .children(
      h.div
        .class('flex items-center justify-between gap-2 border-b border-border p-0.5 pl-4')
        .children(
          Overline(h, { tone: 'quiet' }).children(language),
          Reveal(h).children(CopyButton(h, { key, props: { label: 'Copy', text: code } })),
        ),
      h.pre
        .class('overflow-x-auto p-4 font-mono text-code -outline-offset-2')
        .children(h.code.children(code)),
    )
