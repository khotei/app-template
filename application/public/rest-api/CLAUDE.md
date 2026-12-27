# The API contract

The api's HTTP surface (`Api`), which the api serves and whatever calls it reads.

- Each group sits in its module's folder, and the api holds its handlers in a folder of the same
  name. A group takes the domain's schemas as they are: an endpoint or a middleware lists the bare
  error class, and a model goes on the wire only as its `<Model>.json` (an unstored
  `Schema.Class` model as `Schema.Struct(<Model>.fields)`), never the class, with
  `.mapFields(…)` where the wire adds or swaps a field, named by an `identifier` (`Api<Model>`).
- It imports only `effect`, a module's model entry (`@app-template/application/<module>/domain`)
  and its own files, its tests aside; never a module's entry, which loads its services and the
  data layer.
- A group whose every endpoint needs a user joins `Api`'s first `.add(…)`; otherwise the second,
  with `.middleware(IdentityMiddleware)` per endpoint: a middleware reaches only groups added
  before it.
