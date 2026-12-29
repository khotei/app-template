import type { Html } from 'effect/ui/html'

import { ChatText } from '@app-template/ui-headless/chat/logic'

/** What a page a user asks on says at its foot of every reply. */
export const AssistantNote = <M>(h: Html.H<M>) =>
  h.p
    // Drawn after the form's box, whose shadow falls here and would dim the words.
    .class('relative text-center text-caption text-subtle-foreground')
    .children(`${ChatText.fallible} Check what matters.`)
