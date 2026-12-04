---
paths:
  - "**/*.ts"
---

# Effect: services

Their functions: [functions.md](functions.md). Their layers: [layers.md](layers.md).

## Services

### service-is-one-of-four-kinds
- **Subject:** what is a `Context.Service`.
- **Requirement:** one of the four kinds below; anything else is a plain function or constant.
- **Purpose:** a service exists where a holder needs another implementation, one shared build or
  a value provided to it, never as a wrapper for functions.

- one a test or a second implementation stands in for: a port, a repository, `Transaction`, an
  event's queue (`<Event>Queue`);
- a client, or a service over a leaf, its layer builds once for every holder: the database, a
  bucket, the API client;
- a value a middleware provides to the handlers behind it (`HttpApiMiddleware`'s `provides`);
- a domain service ([layering.md](../design/layering.md)) or a use case
  ([use-cases.md](../design/use-cases.md#use-case-is-a-service)).

### no-port-before-one-implementation
- **Subject:** a service over a client (a language model, a store).
- **Requirement:** no port in front of one implementation: it is its own class with its layer,
  and a test provides a layer of that class; a port comes with the second implementation.
- **Purpose:** a port over one implementation repeats its methods
  ([decision](../../../docs/knowledge/decisions.md#a-modules-layers)).

### service-key-names-its-folder
- **Subject:** a service's key.
- **Requirement:** `'@app-template/<folder>/<Name>'`, `<folder>` its file's folder from the
  repository root.
- **Purpose:** the key says where to look.

### service-built-beside-its-declaration
- **Subject:** how a service is declared and built.
- **Requirement:** one built in a body beside its declaration is
  `Context.Service<Self, Shape>()(key, { make })`. A one-expression build
  (`HttpApiClient.make(…)`, `Ref.make(…)`) goes straight into `Layer.effect`.
- **Purpose:** the explicit `Shape` keeps the contract and its docs.
