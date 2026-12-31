import { Option } from 'effect'
import { type Html, Markdown } from 'effect/ui/html'

import { CodeBlock } from '#web-kit/elements/code-block/code-block.view'

const headingLooks = {
  1: 'text-title',
  2: 'text-title',
  3: 'text-lead font-semibold',
  4: 'text-lead font-semibold',
  5: 'font-semibold',
  6: 'font-semibold',
} as const satisfies Record<Markdown.HeadingLevel, string>

const alignLooks = {
  Center: 'text-center',
  Left: 'text-left',
  None: 'text-left',
  Right: 'text-right',
} as const satisfies Record<Markdown.Alignment, string>

const listLook = 'flex flex-col gap-2 pl-6 marker:text-subtle-foreground'
const cellLook = 'border-b border-border px-3 py-2 align-top'

/**
 * A Markdown document in the look of the page. A link opens in a tab of its own; one whose address
 * is not absolute is its text alone, as the browser would look for it in the app. An image is not
 * loaded, as that would tell its server who reads the text: its description stands in its place, or
 * its address where it has none. `key` tells the code blocks of this document from those of another
 * in one component.
 */
export const Prose = <M>(
  h: Html.H<M>,
  document: Markdown.Document,
  { key }: { readonly key: string },
) =>
  Markdown.view(h, document, {
    views: {
      Blockquote: (_h, _quote, blocks) =>
        h.blockquote
          .class('flex flex-col gap-4 border-l-2 border-border-strong pl-4 text-muted-foreground')
          .children(blocks),
      CodeBlock: (_h, { language, value }, index) =>
        CodeBlock(h, {
          code: value,
          key: `${key}:${index}`,
          language: Option.getOrUndefined(language),
        }),
      Heading: (_h, { level }, content) =>
        // One builder type, as the library's own view casts it: of a union none takes `children`.
        (h[`h${level}`] as typeof h.h1).class(headingLooks[level]).children(content),
      Image: (_h, { alt, url }) => h.text(alt === '' ? url : alt),
      InlineCode: (_h, { value }) =>
        h.code.class('rounded-sm bg-card px-1.5 py-0.5 font-mono text-code').children(value),
      Link: (_h, { title, url }, content) =>
        URL.canParse(url)
          ? h.a
              .attrs({
                href: url,
                rel: 'noreferrer',
                target: '_blank',
                title: Option.getOrUndefined(title),
              })
              .class(
                'underline underline-offset-4 hover:decoration-2 active:text-subtle-foreground active:decoration-2',
              )
              .children(content)
          : h.span.children(content),
      List: (_h, { isOrdered, startNumber }, items) =>
        isOrdered
          ? h.ol
              .attr(
                'start',
                Option.getOrUndefined(Option.map(startNumber, (start) => String(start))),
              )
              .class('list-decimal', listLook)
              .children(items)
          : h.ul.class('list-disc', listLook).children(items),
      ListItem: (_h, { checked }, blocks) =>
        Option.match(checked, {
          onNone: () => h.li.children(h.div.class('flex flex-col gap-2').children(blocks)),
          onSome: (isChecked) =>
            h.li
              .class('flex items-baseline gap-2')
              .children(
                h.input.attr('type', 'checkbox').disabled(true).checked(isChecked),
                h.div.class('flex min-w-0 flex-col gap-2').children(blocks),
              ),
        }),
      Paragraph: (_h, _paragraph, content) => h.p.class('whitespace-pre-line').children(content),
      Table: (_h, table, headerRow, bodyRows) =>
        h.div
          .class('overflow-x-auto wrap-normal -outline-offset-2')
          .children(Markdown.defaultViews.Table(h, table, headerRow, bodyRows)),
      TableCell: (_h, _cell, content, alignment, isHeader) =>
        isHeader
          ? h.th.class('font-semibold', cellLook, alignLooks[alignment]).children(content)
          : h.td.class(cellLook, alignLooks[alignment]).children(content),
      ThematicBreak: () => h.hr.class('border-border'),
    },
  }).class('flex flex-col gap-4 wrap-anywhere')
