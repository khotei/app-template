# application

The behaviour ring: the modules and, once a flow orders modules' writes, the use cases over them.
What each layer of a module holds: [architecture.md › The three rings](../docs/knowledge/architecture.md#the-three-rings);
what it may import: [› Dependency rules](../docs/knowledge/architecture.md#dependency-rules).

- **No I/O and no ambient state outside a module's `adapters/`:** no `Bun.env`, and
  `make typecheck` refuses the clock, `crypto.randomUUID()`, `fetch` and `process.env` anywhere
  in the ring. A pure operation reads no clock: a time or an id it decides by is an argument,
  and a record's new id and times are the defaults of its model's insert and update variants
  (`.claude/rules/drizzle/models.md`). An adapter in `adapters/` does the
  I/O, over the clients the process provides (`HttpClient`) and the values its layer takes as
  arguments or as a `Config` its caller names, never a key of its own nor `Bun.env`.
- **A module's `domain/` is pure:** it imports `effect`, another module's model entry (`/domain`) and
  `@app-template/packages/schema` (the id schema), and no other workspace, Bun API or Node
  built-in. It never imports the kernel: a value its table declares too (a limit, an enum's
  values) the model declares again. Ports live only in `.port.ts` files and domain services only
  in `services/`, never beside a model.
  Decision: [A module's layers](../docs/knowledge/decisions.md#a-modules-layers).
- **A leaf a test stands in for (a port's adapter, a queue's send, a client-backed
  service) has one double** for every workspace's unit tests
  ([its form](../.claude/rules/design/naming-symbols.md#test-layer-is-a-layer-test-static)); a
  service built over a leaf runs real over the leaf's double:
  [tooling.md › Tests](../docs/knowledge/tooling.md#tests).
- **A module's `queues/` and `adapters/` connect it to the environment**
  ([decision](../docs/knowledge/decisions.md#a-modules-layers); their files:
  [naming.md](../.claude/rules/design/naming.md#files)): an adapter keeps its client and prompts
  inside, so callers never see them. `apps/queues` lists every queue once, the workers hold their handlers.
