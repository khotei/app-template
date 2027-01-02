---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: a query's args, model and outcomes, an optimistic change

### interface-work-by-its-lifetime
- **Subject:** work an effect/ui component starts outside its pure functions: a read, a write, a
  timer, a listener, a widget attached to an element.
- **Requirement:** it takes the form of how long it lives:
  - data a view shows: a query in the component's `queries`;
  - one act, once: a `Command`;
  - work that runs while something holds ("while the menu is open"): a `Subscription`, its key the
    values whose change starts it over;
  - work tied to one element: a `Mount`.
- **Applicability:** effect/ui in Effect 4. A read whose answer is one act's result (a file the user
  picked) is a Command. One element takes one Mount, and a component one listener per document
  event: what several need of it is joined in that one.
- **Purpose:** the cache shares a query between components, refetches it and lets the server render
  it, while a Command's answer kept in the Model is none of these; a Subscription and a Mount end
  with what they served, and a Command started in their place runs on.
- **Tier:** strict: data a view shows is a query; form: the other three.

### api-call-derived-from-its-endpoint
- **Subject:** a query or a `Command` over the project's own api: its class, `success` and `error`.
- **Requirement:** one whose answer is one endpoint's is made from that endpoint of the contract,
  over the api's client: a `UiHttpApi.QueryService`, for a list read page by page a
  `UiHttpApi.InfiniteService`, for an act a `UiHttpApi.CommandService`. Its `args` are in the
  interface's terms, which `request` turns into the call, a page's cursor with them. Its `success`
  is the api's answer whole, of a list each page, and its `error` what the library derives, the
  endpoint's own errors and `HttpApiClientError`, neither copied nor narrowed.
- **Applicability:** effect/ui in Effect 4, from 4.2.3, where the api's contract is an `HttpApi`. A
  `Query.Service` or a `Command.Service` written by hand stands where no one endpoint's answer is
  its own. Its `error` is that of `UiHttpApi.schemas` for each endpoint it calls, each call run
  under `HttpApiClientError.wrap`, but in the last of these cases:
  - an answer the interface must reshape (a field of its own in each record, the answers of two
    endpoints joined): its `success` is the interface's model and it calls a repository;
  - a query that joins what it last held to what the endpoint now answers, in one call or several
    (the newest lines of an order, joined to those read before), a call of another endpoint that only
    decides whether to ask included, an error it settles itself left out of its `error`: its `success`
    is the endpoint's and it calls the client;
  - a `Command` whose success a query shows before its next read, that value built from what the
    query last held (a line the api took, joined after the order's lines), as the `writes` of a
    `CommandService` is given the answer and the args alone: its `success` is the query's;
  - an act of several calls (a sign-in, then a read of who signed in): it calls the client as it is,
    its `error` the errors that client raises, as it raises them.

  The interface declares an error only for a failure the api does not name.
- **Purpose:** the contract alone says what a call answers and fails with, and no unit repeats it. A
  changed answer stops compiling where it is handed to the interface's model, and an error a new
  endpoint declares where a text or a flow has no case for it.
- **Tier:** strict.

### query-asks-by-its-args
- **Subject:** when a component's query asks, and what for.
- **Requirement:** its `args` function answers it from what it is given, the Model, the props, the
  other queries' results and `reads`: `undefined` while there is nothing to ask (no record picked, a
  text its own rules refuse, a query it depends on not answered yet), and `debounce` on the
  component's `queries` item where a user types what it reads. No handler starts its first read or
  waits for it; one only asks again after a failure, or for a list's next page.
- **Applicability:** effect/ui in Effect 4. A server's check of what is typed is such a query, not a
  Command; the write checks again on the server.
- **Purpose:** the cache keeps each answer under what it answers, so a slow answer for an earlier
  text never replaces the present one's, as a Command's answer in the Model would. Until the
  present one loads, the earlier answer is still there under `waiting: true`, and is no verdict on
  the new text.
- **Tier:** strict.

### query-result-drawn-in-every-outcome
- **Subject:** a view of a query's result, or the function that builds a screen's state from it: a
  case of that state is then what is drawn, and the case of a failed refetch holds the earlier
  answer.
- **Requirement:** each outcome is drawn as what it is:
  - the choice names the first load, the answer and each error the endpoint declares, by
    `AsyncResult.matchWithError` or a builder ended by `.exhaustive()`, never by `.render()`; the
    failures any call of the api can end in may share one arm, a short text that the data is not
    available;
  - a failure is never drawn as an empty answer or a missing record;
  - a failed refetch leaves the earlier answer on the screen, the failure said beside it: the
    failure's arm reads `AsyncResult.value(result)`;
  - a fetcher's defect is in no result: it fails the component, so the parent's `fallback` says that
    it failed (`fallback: () => h.p('Loading…')` → `h.p('The orders cannot be shown.')`).
- **Applicability:** `AsyncResult` of Effect 4, whose matches choose the failure and hide the
  earlier answer. While new arguments load, the old answer stays with `waiting: true`; the
  component's `queries` item sets `dropPrevious: true` where it would mislead (another customer's
  orders). A `fallback` also shown while a chunk or a `Layer` loads tells the two apart by its
  argument.
- **Purpose:** `.render()` compiles with a failure left out and throws it inside the view; a user
  told "no orders" by a dropped connection acts on it; one failed poll must not wipe a page being
  read; and a component that died behind "Loading…" is waited for without end.
- **Tier:** strict.

### optimistic-change-is-a-patch
- **Subject:** a change shown before the server confirms it: a sent message, a renamed row.
- **Requirement:** the Command declares it, `optimistic`, as the query's `patch`; the Model keeps no
  copy of it. The patch is computed from the Command's `args` alone, an id it shows included, and
  answers the same when the value already holds the change (it sets a field, or appends only an id
  that is absent).
- **Applicability:** effect/ui in Effect 4.
  - A patch applies only over a query's success. Where the user must see the change after a failed
    fetch too, the view draws it from the Model while the Command runs.
  - A query of pages runs the patch on each page held, as `(page, index)`, with no count of them: a
    new record goes into the page whose index is 0, the list being read newest first.
- **Purpose:** the cache drops the patch when the write fails and holds it until the server's answer
  arrives, so nothing flickers; a copy in the Model shows the message twice, or for ever.
- **Tier:** strict.
