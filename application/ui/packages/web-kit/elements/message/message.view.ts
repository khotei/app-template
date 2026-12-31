import type { Html } from 'effect/ui/html'

/** Messages one under another. Its caller draws each and sets the space between them. */
export const MessageList = <M>(h: Html.H<M>) =>
  h.ol.attr('role', 'list').class('flex flex-col empty:hidden')

/** One message of a list, with all its caller puts under it: a note, a button, an error. */
export const MessageItem = <M>(h: Html.H<M>) => h.li.class('flex flex-col')

/** A text as it was typed, its line breaks kept. */
export const MessageText = <M>(h: Html.H<M>, text: string) =>
  h.p.class('wrap-anywhere whitespace-pre-wrap').children(text)
