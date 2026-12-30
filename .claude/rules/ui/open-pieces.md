---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: pieces closed to change and open to the place that draws them

### caller-gives-the-specifics
- **Subject:** a piece drawn, or meant to be drawn, in more than one place: a view function or a
  component of a shared kit, a logic kept apart from its view.
- **Requirement:** it holds what makes it that thing, and nothing of the place it is in: it takes
  no record, status or error of a caller, says no text that only one screen would say, and knows
  the place by no name, option or case. The caller maps its own records, orders the parts, and
  draws beside or inside them what it alone needs, on a condition of its own.
- **Applicability:** effect/ui in Effect 4.
  - A behaviour that must know the entries (a menu whose arrow keys walk them) takes their values
    and labels, and the caller still draws each.
  - The record a logic is about, with its errors, is what makes it that thing (an order's form); the
    page or the interface that runs it is its place.
  - The piece of a feature that composes shared ones for its own record (`OrderRow` over
    `ListItem`) is that caller.
- **Purpose:** a list that maps orders and knows of a late one serves the orders' page alone: the
  next place copies it or adds its own case to it, and each case can break the pages before it.
- **Tier:** strict: what it takes and knows; form: the rest.

```diff
- OrderList(h, { orders })          // maps, and draws "Late" under an order, for one page
+ List(h).class('gap-4').children(
+   orders.map((order) =>
+     ListItem(h).key(order.id).children(order.title, order.isLate && LateNote(h))))
```

### extension-starts-outside
- **Subject:** what a new place needs of a shared piece that the piece does not give.
- **Requirement:** it is the first of these that gives it:
  1. the caller's own child, condition, or class the piece leaves out, chained on its builder;
  2. a new piece over it, or, where it is a ready one, over the parts it is made of;
  3. an option of the piece, a closed set named by what it is: a look the piece already sets (a tone,
     a size), an element of its own that one place leaves out, or one fact that changes several of
     its parts at once (`invalid`: a field's aria, its border and its error).
- **Applicability:** effect/ui in Effect 4. An option that adds or moves a caller's block is that
  caller's child instead (`actionsPlacement: 'header'` → the caller draws the actions in the
  header); the frame that pages share takes such blocks as its holes.
- **Purpose:** an option made for one place is read by all of them and never leaves; what is
  composed outside costs the other places nothing.
- **Tier:** form.

### ready-piece-is-built-of-open-parts
- **Subject:** a ready piece of a shared kit: one that puts other pieces of that shared kit
  together for one use (a dialog that asks to confirm).
- **Requirement:** whoever may import it may import each of them, and in turn the pieces each is made
  of, before any screen asks for one, so that a place whose content or order the ready piece does
  not fit composes them anew (`ConfirmDialog(h, { footer })` → the shared kit's own
  `Dialog`, drawn with that footer).
- **Applicability:** effect/ui in Effect 4. A part of a headless component is open where that
  component is. A function private to its file is no piece of the kit. A feature's own pieces stay
  inside the feature, where a component may have slots for its one caller, and the frame that pages
  share is no such piece.
- **Purpose:** no ready piece foresees every screen: with its parts out of reach it is copied;
  with them in reach the next screen costs one composition.
- **Tier:** strict: its pieces open to its readers; form: the rest.

### piece-keeps-what-makes-it-itself
- **Subject:** the role, the aria attributes, the ids that tie parts together, the keyboard's keys
  and the live region of a piece.
- **Requirement:** the piece writes them itself, and takes as a required option the name it cannot
  know (`IconButton(h, { icon, label })`); it never leaves them to its caller or to a comment.
- **Applicability:** effect/ui in Effect 4. A part of `effect/ui/kit` writes its own, and a piece
  over it repeats none.
- **Purpose:** what no one sees on the screen is what a caller forgets: an open piece without its
  role looks right, and a screen reader reads it as nothing.
- **Tier:** strict.

### shared-piece-is-more-than-a-box
- **Subject:** a view function taken to a shared kit.
- **Requirement:** it holds a look, a role, a behaviour, a measured size or a trick of several
  classes that must stay the same wherever it is drawn. A box that only lines up its children is no
  piece: the caller writes its classes (`Stack(h, { gap: 'md' })` →
  `h.div.class('flex flex-col gap-4')`).
- **Applicability:** Tailwind CSS 4 with effect/ui in Effect 4. The item a list of the kit needs is
  a part of that list, however plain.
- **Purpose:** a class already names its box; a wrapper gives that box a second name to learn.
- **Tier:** form.

### logic-tells-and-its-owner-decides
- **Subject:** what follows, outside a component's logic, from an act the logic carried out.
- **Requirement:** the logic emits what happened (`PlacedOrder`), and its owner decides what follows:
  another screen, a closed dialog, a second act. The logic takes no prop that says what to do next
  (`redirectTo`, `closeOnSave`).
- **Applicability:** effect/ui in Effect 4. An event that nothing outside hears is not declared. The
  flow that is the logic's own purpose stays inside it: its Commands, picked by the record in its
  props, and its guards.
- **Purpose:** a logic that opens the next page serves the one page before it; told as an event, the
  same act stands on a page, in a dialog and in another interface.
- **Tier:** form.
