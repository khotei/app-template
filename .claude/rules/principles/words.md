---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Words: a name and its body, one concept and one form

### name-and-body-say-one-thing
- **Subject:** a public name that a change adds or renames, or whose body it changes.
- **Requirement:** the name, its parameters, its result and its errors read as one true sentence
  about the body.
  - **The name says the intent:** what is true after the call or what it returns, not how
    (`orders.update(order, { status: 'shipped' })` → `shipments.ship(order)`). A call that needs a
    comment to say what it does fails; a comment that says why may stay.
  - **The body does exactly that,** in steps one level below the name: no more, no less, never the
    opposite. A `getProfile()` that also stamps the visit becomes `getProfile()` and
    `touchLastSeen()`.
  - **The sentence needs no "and".** A unit that needs one is split, or named by the word one level
    up that is true of every part (validates the order and saves it → `placeOrder`).
  - **A name that will not come** is reported as a design finding, never settled with a vaguer
    word.
- **Applicability:** exported functions, methods, types and errors. A private one-line helper is
  judged at its call site. `process`, `handle`, `manage`, `decide`, `data` and `helper` fail as the
  name of what a unit does; the one method a framework or a role's interface calls a unit by keeps
  that word (a message handler's `handle`). Where a step is written, in the body or apart under a
  name, is not decided here; a step written in place counts as one step.
- **Purpose:** a reader acts on the call, not the body: the name, the parameters, the result and
  the errors are all a reader trusts, so a write or a send the name hides runs where its caller
  believed it only read or computed.
- **Tier:** strict: no write or send in a body its name and result do not announce (a read or a
  pure function that writes); form: the intent's wording, no "and", the vague words.

### one-concept-one-form
- **Subject:** a new name or signature, against the words and forms the codebase already has. A
  neighbour is a unit of the same kind in the same folder or module that met the same choice (the
  same verb in its module, its folder's files of that kind).
- **Requirement:** one concept has one word and one form across the codebase.
  - A new name is not a synonym of the word already used for its concept, and not a word already
    used for another concept: one verb for two acts is a pun. A thing keeps one noun wherever it
    is used.
  - A new function or type takes the form its neighbours of the same kind have: verb, argument
    order, absence form, case, file kind, and how its name follows its file's name. An operation
    a neighbour already offers is called, never made again under a new name.
  - The neighbours are found before the name or signature is written; where none exists, the
    change's message names the search that found none.
  - Where a domain word collides with a library's or a protocol's word the code cannot avoid, each
    sense keeps one form: in prose the domain word capitalised and the other qualified (a Session,
    an HTTP session); in code the library's own name or a qualifier in the identifier
    (`httpSessionId`).
- **Applicability:** wherever a neighbour of the same kind exists.
  - Where a clause of another rule decides the form, that clause decides it, read by its Tier
    (a form clause yields only to at least two agreeing neighbours); the neighbours decide only a
    form no clause decides.
  - A neighbour that breaks a strict rule of its kind is no precedent; a first of its kind follows
    the rules for its kind.
  - A name or a signature proposed before the change is written (a reply, a sketch, a plan) shows
    the neighbour it copies, by its place in the code, or the search that found none.
  - A word the project's instructions define means only what that line says.
  - A rename to a synonym fixes nothing.
- **Purpose:** the agent that writes and the agent that reviews copy one form, and no reader meets
  a pun or a synonym.
- **Tier:** form.
