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
- **A module's `domain/` is pure:** it imports `effect`, another module's model entry (`/model`) and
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
  inside, so callers never see them. `app/` lists every queue once, the worker holds their handlers.
- **`app/http-api/` is the API contract,** which the api implements, a folder per resource as the api
  has, the request's own included (`naming.md`), never a folder named as a module's layer: a
  `domain/` or `services/` there would fall under the modules' Biome overrides. A group takes the
  domain's schemas as they are (ids, checks, models, errors), through the modules' model entries
  alone: an error's status is on its class (`{ httpApiStatus: 404 }`, the third argument of
  `Schema.TaggedError`), an endpoint or a middleware lists the bare class, and a model goes on the
  wire only as its `<Model>.json` (an unstored `Schema.Class` model as
  `Schema.Struct(<Model>.fields)`), never the class, so what the model keeps off the wire (a
  sensitive or select-only field) stays off, with `.mapFields(…)` where the wire adds or swaps a
  field, each named by an `identifier` (`Api<Model>`). Decision:
  [The API contract in the api](../docs/knowledge/decisions.md#the-api-contract-in-the-api).
