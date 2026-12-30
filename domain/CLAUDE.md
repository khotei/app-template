# domain

The root the rest extends: each module's models, errors and pure rules, which the backend, the API
contract and the interfaces read, so a browser loads them. What a module does with them, its
flows, its services and its data access, is its folder of the same name in
`application/core/modules/`.

- A module `domain/<type>/<module>/` holds a folder per model, `<model>/`: `.model` with its values
  and errors; `.util` with its id, a branded UUID, its pure text steps and the values several models
  read (a sum of money), which imports `effect`, `@app-template/packages/schema` and other `.util`
  files, never a model; its rule groups, each file named for its class in kebab-case. `__tests__/`
  mirrors the module, its fixtures under the entry `/<module>/testing`.
- Subdomain types: core `chat`; supporting `usage`; generic `user`, `identity`. A specifier names no
  type (`@app-template/domain/<module>`, inside `#<module>`); the manifest's `exports` and `imports`
  map it.
- A module's one entry is its `index.ts`, its flows being set apart in `application/core/modules/`:
  what it exports, `module-publishes-a-small-surface` says. Inside, another module's entry is its
  bare alias `#<module>`, a line of the manifest for each module that is read.
- Its tests aside, it imports `effect`, another module's entry, `@app-template/packages/schema` and
  `type-fest` for types, nothing else, and nothing of Bun or Node, as a browser loads it (`tsc` lets
  an import of `bun` pass); never the kernel, so a value its table declares (a limit, an enum's
  values) the model declares again.
- `user` holds the user's model and id and imports no module; `identity` and `usage` import `user`.
- Every rule group, and every pure unit that holds a model's value, sits here, but what an interface
  writes for itself by `interface-writes-only-what-none-defines`.
- Rule groups by kind: `<Model>Policy` (`ensure…`, `is…`, `build…` of what they compare);
  `<Model>Factory`: `generateFields`, `SchemaModel.generateFields` run for its model, `build<What>`,
  which in chat runs it for the id and times it is not given and elsewhere takes them, and
  `moveTo<Status>`; `<Model><Value>` for one value (`build…`); in usage also `<Model>State`, and
  `<Model>Changes` for what a listing changes of the stored records (`diff`).
  `<Model><Value>Builder` makes a value from several records (`build<Value>`).
- A wire error's status sits on its class (`httpApiStatus`, the third argument of
  `Schema.TaggedError`): `404` a record not found, `409` a record whose state refuses, `429` a
  limit reached, `401` an unknown caller; a class without it, or with it misspelt, serves `500`
  and passes tsc.
- A union of `Model.Class`es is tagged by `SchemaUnion.toTagged(<tag>)`, a column a variant never
  fills is `SchemaField.Never`, one the insert alone sets is piped through
  `SchemaField.InsertOnly`; a new record's id and times are `SchemaModel.generateFields`'s.
