---
paths:
  - "apps/ui/web/**/*.ts"
---

# Effect UI in a browser: controls, popups, keys, focus, foreign text

### control-is-native-or-from-the-kit
- **Subject:** an element a user acts on.
- **Requirement:** it is the platform's own element (`h.button`, `h.a` with an `href`, `h.input`) or
  a part of `effect/ui/kit`, never a plain box with a click handler
  (`h.div.on('click', …)` → `h.button.on('click', …)`), and it has a name a screen reader says, by
  its text, its label or `aria-label`. Where the platform's own element does the job (`h.select`),
  it is taken; a popup the app draws (a dialog, a menu, a styled select, a tooltip) or tabs come
  from the kit.
- **Applicability:** effect/ui in Effect 4, in a browser. A widget the kit lacks is built headless,
  with its own keys and ARIA.
- **Purpose:** the platform and the kit bring focus, keys and the reader's announcements; a box
  brings none, so whoever has no pointer cannot use it.
- **Tier:** strict.

### change-unasked-is-announced
- **Subject:** text that appears with no act of the user on it: a reply that arrives, a failure.
- **Requirement:** it is drawn inside an element with `role="status"`, on the page before its text,
  or with `role="alert"` for a failure that stops the user.
- **Applicability:** effect/ui in Effect 4, in a browser. The Router announces a navigation. A list
  that grows is no such element: a short text beside it says what came ("Reply received").
- **Purpose:** whoever does not see the screen otherwise never learns that the answer came.
- **Tier:** form.

### lost-api-is-said-once
- **Subject:** who tells the user that the api was not reached or answered with a 5xx.
- **Requirement:** the app, once: a function it gives the api's client publishes how each call ended
  and knows no notice, one state over every page holds which requests are lost, each by its own last
  call, and one component there follows that state. It raises one notice as a request is lost, in
  place of the one that stands, and closes it once none is lost or by itself after a while. As the
  notice goes by itself or by the user, the state is cleared, so the next failure, of the same request
  too, raises it again. No other component raises one; what a component draws of its own failed query
  is not decided here.
- **Applicability:** effect/ui in Effect 4, in a browser; another interface says it by its own means.
  A 5xx counts though its endpoint declares it. An answer below 500 raises no notice, whatever its
  body: refused, broken off or of another shape.
- **Purpose:** one outage fails every query on the page: a notice for each covers the page. Where
  nothing asks again, a notice only an answer closes outlives the outage, and a loss kept after its
  notice went silences the next failure of an act the user tries again. Were the last call of all to
  decide, a broken request beside a fine one would raise and close the notice at every poll. A
  client that writes the notice ties every call to one text, and leaves no state another piece could
  read.
- **Tier:** strict: one notice, and when it is raised and closed; form: who publishes, holds and
  follows the state.

### popup-closed-by-its-owner
- **Subject:** who holds whether a dialog, a menu or a popover is open.
- **Requirement:** one of two, chosen by who may refuse a close:
  - the parent, by an `open` prop: the popup holds no copy, and a press of Escape or outside is an
    event the parent answers (`RequestedClose`);
  - the popup itself, only where the app draws it without the kit and nobody refuses a close:
    `.popover('auto', open)`, its Model following the browser's `toggle`. A part of
    `effect/ui/kit` always takes the first form.
- **Applicability:** effect/ui in Effect 4, in a browser. A dialog with a workflow of its own (a
  wizard) is drawn while it is needed, has no `open`, and emits how it ended.
- **Purpose:** two holders part: the browser has closed what the Model still calls open, and the
  next press opens nothing.
- **Tier:** strict.

### key-handler-leaves-composing-alone
- **Subject:** a handler of `keydown` in a field a user types text in.
- **Requirement:** it returns nothing for a key whose `composing` is true, and the keys of one form
  are handled at one element.
- **Applicability:** effect/ui in Effect 4, in a browser. `HtmlKeyboard.shortcuts` skips composing
  keys itself.
- **Purpose:** the Enter that accepts a word of an input method (Japanese, Chinese) would send half
  a message; and only the innermost element with a handler gets a key, so a field that listens for
  Enter silences the form's Escape.
- **Tier:** strict.

### focus-follows-what-held-it
- **Subject:** the focus after an act that removes, closes or disables the element that has it, or
  after a form is refused.
- **Requirement:** the handler issues the Command that moves it (`HtmlCommand.focus`): to the next
  record, to the control that opened the popup, to the first refused field. A button that is off only
  while its own work runs keeps the focus instead: the kit's `Button` with `focusableWhenDisabled`.
- **Applicability:** effect/ui in Effect 4, in a browser. The popups and forms of `effect/ui/kit`
  do it themselves, but for a refusal that arrives after the submit: the handler that records it
  runs `FormFocusInvalid.make({ ref })`.
- **Purpose:** the browser drops a lost focus to the page's top, and whoever uses the keyboard starts
  over.
- **Tier:** form.

### foreign-markdown-parsed-leniently
- **Subject:** Markdown the project did not write: a language model's reply, a user's text.
- **Requirement:** `MarkdownParser.parseMarkdownLenient(text, { islands: {} })` parses it.
- **Applicability:** effect/ui in Effect 4, in a browser. `parseMarkdown` is for the project's own
  text.
- **Purpose:** `parseMarkdown` fails at the first syntax it lacks, and without `islands: {}` a line
  such as `::Note` parses as a component and draws nothing, so part of the reply is gone unseen.
- **Tier:** strict.
