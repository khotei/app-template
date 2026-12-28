---
paths:
  - "apps/ui/web/**/*.ts"
  - "apps/ui/web/**/*.css"
  - "apps/ui/web/index.html"
---

# Tailwind in Effect UI: classes, looks, variants, states, tokens, focus, motion

### class-is-whole-and-known
- **Subject:** a class name written in the markup.
- **Requirement:** it stands whole in the source, and the build knows it: a Tailwind utility the
  theme allows, or an `@utility` of the project's stylesheet. A class that depends on a value is
  picked from whole names (`` `bg-${tone}` `` → `toneLooks[tone]`).
- **Applicability:** Tailwind CSS 4 through `@tailwindcss/vite`, whose scan reads the files under
  Vite's root as plain text. A class a change adds is looked for in the CSS the build writes;
  `group` and `peer` are markers it does not print.
- **Purpose:** a misspelt, undefined or glued name draws nothing and fails nothing: no type, test or
  build says that the look is gone.
- **Tier:** strict.

### repeated-look-is-a-view-function
- **Subject:** a look drawn in more than one place, and the forms one piece takes (a tone, a size).
- **Requirement:** it is a view function that returns its builder; its forms are a record of whole
  class strings, and what differs stands in the record alone, not in the shared classes too:

  ```ts
  const toneLooks = { primary: 'bg-primary text-on-primary', quiet: 'text-foreground' } as const

  export const PillButton = <M>(h: Html.H<M>, { tone }: { readonly tone: keyof typeof toneLooks }) =>
    h.button.class('h-11 rounded-full px-4', toneLooks[tone])
  ```

- **Applicability:** Tailwind CSS 4 with effect/ui in Effect 4.
  - A piece that reads a component's own queries, or keeps state, is the fragment or the component
    that asks for; its forms stay a record.
  - Different elements of one file that share only classes (a title and a label) share a constant.
  - What a line of utilities cannot say plainly (layered gradients, a surface with media queries of
    its own) is an `@utility`. `@apply` and `@layer components` name no look, though the library's
    examples use them.
- **Purpose:** the look, its element and its role are read and changed in one place; a class of
  `@apply` is a second place to read, and says neither the element nor the role.
- **Tier:** form.

### piece-leaves-its-place-to-its-caller
- **Subject:** the classes of a view function, and those its caller chains after them.
- **Requirement:** the piece sets how it looks inside, and neither a width nor a place in its parent;
  its caller chains only those two (`PillButton(h, { tone }).class('self-end')`). Any other
  difference, hiding it included, is an option of the piece (`….class('px-8')` → a `size` it takes).
- **Applicability:** Tailwind CSS 4 with effect/ui in Effect 4. A piece of a fixed size (an icon's
  button, an avatar) sets it. A component drawn in a view takes no class: the element around it holds
  its place.
- **Purpose:** of two utilities for one property the stylesheet's order picks the winner, not the
  order they are written in, so a caller's override is lost without a word.
- **Tier:** strict: what the caller chains; form: the rest.

### state-look-follows-its-attribute
- **Subject:** the look of an element in a state: disabled, invalid, open, pressed, current.
- **Requirement:** a Tailwind variant reads it off what the element already says (`disabled:`,
  `aria-invalid:`, `aria-[current=page]:`, `data-open:` on a part of `effect/ui/kit`,
  `has-aria-invalid:` on the box around a field); a class is picked from the component's Model only
  for a state no attribute says.
- **Applicability:** Tailwind CSS 4 with effect/ui in Effect 4. `hover:` alone also lights a disabled
  button, so a form control takes `enabled:hover:`, which a link never matches, and the kit's `Button`,
  which can be off with no `disabled` attribute, `data-disabled:` and `not-data-disabled:hover:`. No
  touch screen shows a hover, so a press has its `active:`. A variant that reads another element
  (`group-*`, `peer-*`, `has-*`) stays inside one piece.
- **Purpose:** a state written twice parts: the field looks refused while a screen reader calls it
  valid.
- **Tier:** form.

### look-value-is-a-theme-token
- **Subject:** a colour, a font, a text size, a radius, a shadow.
- **Requirement:** it is a token of the stylesheet's `@theme`: a colour and a text size named by role
  (`bg-surface`, `text-label`), a radius and a shadow by step (`rounded-lg`); never a palette's
  colour nor a value in brackets (`bg-[#1d4ed8]`). The defaults of each kind the theme sets are reset
  (`--color-*: initial`).
- **Applicability:** Tailwind CSS 4. A length of the layout takes the spacing scale (`max-w-96`). A
  value one `@utility` alone draws with stays in it.
- **Purpose:** a change of the theme reaches every place it is used, and after the reset a colour from
  outside the design draws nothing.
- **Tier:** form.

### focus-shown-by-an-outline
- **Subject:** the sign of keyboard focus on an element that takes it.
- **Requirement:** it is an `outline`, never a `ring` alone, and no element loses it with nothing in
  its place. Where the box around a field shows the focus, the field is `outline-hidden`, never
  `outline-none`, and the box names the field, so that a button inside keeps its own
  (`has-[textarea:focus-visible]:outline-2`).
- **Applicability:** Tailwind CSS 4. `outline-hidden` never stands on the element that shows the
  outline, as it cancels it.
- **Purpose:** whoever uses the keyboard otherwise does not know where they are; a ring is a shadow,
  which a high-contrast mode removes, and `outline-none` removes the outline there too.
- **Tier:** strict.

### motion-and-glass-can-be-refused
- **Subject:** an animation that moves, and a translucent surface that text is read on.
- **Requirement:** the movement runs under `motion-safe:`, its end state shown without it; the surface
  turns solid under `prefers-reduced-transparency` and `prefers-contrast: more`, inside its own
  `@utility`.
- **Applicability:** Tailwind CSS 4, which has no variant for reduced transparency. A fade moves
  nothing.
- **Purpose:** the user has asked their system for less, as movement can make them ill and a
  see-through surface unreadable.
- **Tier:** form.
