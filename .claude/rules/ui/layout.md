---
paths:
  - "apps/web/**/*.ts"
  - "apps/web/**/*.css"
  - "application/ui/packages/web-kit/**/*.ts"
  - "application/ui/packages/web-kit/**/*.css"
  - "apps/web/index.html"
---

# Tailwind in Effect UI: the page's frame, its scroll, space, bare elements

### page-fills-a-shared-frame
- **Subject:** what several pages share: the ground, the panel, the header, the foot, the landmarks.
- **Requirement:** it is written once.
  - What no page fills differently (the ground, a footnote) is drawn by the root component, around
    the match of its routes.
  - What pages fill differently is one view function whose options are its holes, which each page
    calls (`PageFrame(h, { content, foot })`).
  - A page sets neither the screen's height nor a landmark that the frame or the document holds.
- **Applicability:** effect/ui in Effect 4, in a browser.
- **Purpose:** a page that brings its own frame parts from the others at the next change, and two
  heights of a full screen, one in the other, push the foot off it.
- **Tier:** form.

### one-box-scrolls
- **Subject:** a screen whose foot or header stays while its content scrolls.
- **Requirement:** the outer box has the screen's height (`h-dvh`), one box in it scrolls
  (`min-h-0 grow overflow-y-auto`), and every box between the two is itself
  `flex min-h-0 grow flex-col`, a plain one that only wraps included.
- **Applicability:** Tailwind CSS 4. A box that scrolls sideways (code, a table) is apart from it. A
  screen that scrolls as a whole has no such box, and its outer box takes `min-h-dvh`.
- **Purpose:** a box is by default as high as its content: one between them without these grows to the
  whole list, nothing scrolls, and the foot is off the screen.
- **Tier:** strict.

### parent-spaces-its-children
- **Subject:** the space between two elements that stand side by side or one under another.
- **Requirement:** their parent sets it by `gap-*`, on a flex or grid box; no child carries a margin
  for it.
- **Applicability:** Tailwind CSS 4. An auto margin that pushes an element away (`ml-auto`) is a place,
  not a space. A live region that waits empty is out of the flow until it has text
  (`empty:absolute`), as a gap counts it; never `empty:hidden`, which takes it from the screen reader.
- **Purpose:** a child with a margin of its own cannot be moved, and leaves a hole where it is drawn
  last or alone.
- **Tier:** form.

### narrow-screen-comes-first
- **Subject:** what differs by the width of the screen.
- **Requirement:** classes with no prefix draw the narrow screen, and `sm:` and wider change it, never
  `max-sm:`; the markup is one, in the order it is read and tabbed through, and `order-*` moves no
  control past another.
- **Applicability:** Tailwind CSS 4. A piece drawn at several widths on one screen asks its container
  (`@container`, `@sm:`).
- **Purpose:** `sm:` does not mean a phone, so a class written for one there is missing on it; and a
  second copy of the markup, or an order only the eye sees, sends the keyboard back and forth.
- **Tier:** form.

### bare-element-is-given-its-look
- **Subject:** an element that Tailwind's base styles strip: a heading, a list, a link in text, a
  quote, a table, a popover, a `dialog`.
- **Requirement:** whoever draws it gives it its look: a heading its size, a link its line, a popover
  and a `dialog` their place and ground, a list drawn without marks its `role="list"`. Markdown is
  drawn with a view for each of these it can hold, not for code alone (`Markdown.view`'s `views`).
- **Applicability:** Tailwind CSS 4 with its Preflight, effect/ui in Effect 4.
- **Purpose:** stripped, a heading reads as a line of text, a link cannot be seen, a list has no
  numbers, and a popover opens in the corner; nothing fails.
- **Tier:** form.
