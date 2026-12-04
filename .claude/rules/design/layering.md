---
paths:
  - "application/**"
  - "apps/**"
---

# Layering: models, domain services, use cases, handlers

Words: [glossary.md › Architecture language](../../../docs/knowledge/glossary.md#architecture-language).

## Ports and domain services

- A model imports of another aggregate only its `.util` file, save a model it holds as a field it
  never writes; a port may `import type` another aggregate's model.
- A port speaks the domain's words, never a client's type or error ([failures](../effect/core.md#failures)).
- A domain service owns its model's records for every caller above it: `<Model>Service` the reads a
  rule needs and the plain reads and writes a handler asks for (a list, a create, a record by key
  with its `*NotFoundError`), coding the rows through `RowCodec` over the model
  ([row-codec.md](../drizzle/row-codec.md); no port between, [why](../effect/services.md#services)).
  It sees the repositories, its ports, the clock, `SecureRandom`, `Digest` and `Transaction`; never
  another model's service or its infrastructure but as below ([composition.md](composition.md)).
- A service composed over `<Model>Service` holds the purpose it adds and reaches the model's records
  only through it, a repository only for what it adds, so each row has one owner: a model that
  stores bytes with its records → `File<Model>Service`, holding the bytes' store.
- The last grouping of a module's logic, which handlers and use cases share, is a
  `<Verb><Model>Service` ([its form](naming.md#symbols)): it composes the module's services, rules,
  `Transaction` and what one process provides, the api's its events' `<Event>Queue`, the worker's
  its `.llm` file, each admitted by its file's own Biome override, and calls no use case
  ([decision](../../../docs/knowledge/decisions.md#the-chats-jobs-in-their-services)).
- A status move is a pure transition, a static of `<Model>Move` ([model-rules.md](../drizzle/model-rules.md)):
  it checks one table of allowed moves and dies with `<Model>StatusInvalidError { id, from, to }`,
  as its callers move a record just read or moved; a refusal the user can reach is a check of its
  own before it, failing its own error (`<Model>BusyError`). A status move is written as
  `<Model>Service.update(<record>, yield* <Model>Move.<move>(<record>, …))`, under the status the
  record was read in ([decision](../../../docs/knowledge/decisions.md#a-runs-guarded-moves)).
- A rule is a pure function, a static of its model's group of its kind, over values passed in
  (time, ids), combined from small pieces of one condition or step each; a service, use case or
  repository only reads, calls it and writes (`yield* OrderPolicy.ensure<Rule>(order, at)`).
  Pieces are tested alone, a combination only for what it adds.
- A method applies its model's rules itself, never relying on another having run first; a plain
  write assumes nothing of its caller, which passes the state the row must still be in as `where`.

## Writes and sends, in services and use cases

- All checks precede every write; a step's own guard may repeat a check its flow made.
- The writes commit in one transaction, `Transaction`'s `run` piped on them or their function's last
  argument, never spanning a send or a language-model call, whose answer is stored after it. An object
  store joins none: keep the bytes before the row that binds them, delete them once rows are gone.
- Send a job or an event after the commit of the writes it reads, so a delivery finds its record,
  through its `<Name>Queue`'s `send`, which logs a refusal and fails with it; a caller that
  settles no record on it ignores it ([decision](../../../docs/knowledge/decisions.md#jobs-as-queue-messages)).
- Hold no lock in the process: a rule two writers could break is a guard in the write itself,
  which dies when refused, and a write sets only the fields its writer owns: [database.md › Guards](../../../docs/knowledge/database.md#guards).

## Use cases

- A use case is what a handler calls, and only a handler: an order over modules, or one service's
  call with an entry's steps around it (the read of the record it takes, the event its fact raises),
  never that read alone or a job's end.
- An `Effect.fn` yielding the services, ports, `Transaction` and `<Event>Queue` it composes.
  Decision: [Use cases as functions](../../../docs/knowledge/decisions.md#use-cases-as-functions).
- It holds only its flow: the calls' order, their transaction and its sends. It reads and writes
  through domain services, never a repository: a read, a write or a rule no service offers goes to
  its service or model, and a step two use cases share is a service's method; it holds no rule and
  calls no use case ([decision](../../../docs/knowledge/decisions.md#use-cases-above-the-modules)).
- Read or delete a set through one batch call, never one call per id; return a model as is.

## Handlers

- A handler decodes the input, calls one domain service method or one use case, before it at most
  the read of the record it acts in for the user (`<Model>Service.getOne` with the owner); an api
  one returns the model (`Effect.map(buildApi<Model>)` where the wire adds a field) and fails with
  the domain's errors as they are. It composes nothing else, holds no rule and imports no
  repository or data layer, which only the process's `layer.ts` provides.
- A queue message is handled once, unretried, each handler safe to run twice ([why](../../../docs/knowledge/aws.md#queues)).
  The worker's `<Verb><Model>Service` ends its work on any outcome but success, an interrupt
  included, and work a dead handling left started. Each handler ends its work in one tail:
  what it skips and logs ([decision](../../../docs/knowledge/decisions.md#the-chats-jobs-in-their-services)).
- A handler is `Effect.fn('<Group>Handler.<endpoint|job>' | '<Event>Handler.handle')`; an api
  handler of a constant has no span; an effectful group or router builder is `Effect.fnUntraced` ([why](../effect/services.md#functions)).
