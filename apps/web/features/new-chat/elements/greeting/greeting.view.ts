import type { Html } from 'effect/ui/html'

import { Orb } from '@app-template/ui/web-kit'

/** What the web says of itself to who has no chat open. */
export const Greeting = <M>(h: Html.H<M>) =>
  h.div
    .class('flex flex-col items-center justify-center gap-6 text-center text-muted-foreground')
    .children(
      Orb(h),
      h.div
        .class('flex flex-col gap-3')
        .children(
          h.h1
            .class('text-headline')
            .children('Bring the hard question.', h.br, 'Leave with the answer.'),
          h.p
            .class('text-lead')
            .children('An AI assistant for the questions that take thought. No sign-in needed.'),
        ),
    )
