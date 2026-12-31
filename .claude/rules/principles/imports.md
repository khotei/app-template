---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "apps/**/*.ts"
  - "application/ui/**/*.ts"
  - "application/core/**/*.ts"
  - "e2e/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Imports: a small published surface, dependencies one way, an entry's reload

### module-publishes-a-small-surface
- **Subject:** any import into a module or a shared part from code outside it, and what each of
  its entries exports. A shared part is a folder of code that modules or processes import and
  that is no module (the app's own configured tools, a package). An entry is a file of a module or
  shared part whose named exports are all that outside code may import.
- **Requirement:** outside code takes only names an entry exports, never a file behind it, a
  mapper, a rule group outside the case below, or a namespace import of an entry. A part has one
  entry, its folder's index, and a further one only where a reader must not load what the index
  loads. Each entry exports by name, never by wildcard, and gains a name only when a reader takes
  it; a name is exported by one entry.
- **Applicability:** every import from outside the module or shared part: from another module, a
  process, a script or a test.
  - A further entry, one level below the part's: test support, a harness that needs a backend apart
    under it; what build-time wiring reads (message declarations, migrations) of a part whose
    index loads services; models or errors of a part whose index loads a client their reader may
    not; a process's start, for each place it runs in, the part then having no index; what writes a
    file; a stylesheet. Where the index loads nothing such a reader must avoid, it exports models
    and services together (`/<module>/domain`, `/<module>/logic` → `/<module>`).
  - Where the project's instructions set a module's models and rules apart from its flows, the
    models' entry also exports the rule groups the module's own flows call and those a user
    interface judges an input or a screen by; no other code calls one.
  - A type a published method takes is published too: by the method's entry when the method's
    file declares it, by the models' entry when it is a model's.
  - An entry whose folder publishes every file whole (test support, a shared part's tables or
    settings) may re-export each file by wildcard.
  - A module's own files import the file that defines a name, never the entry above them; where the
    module stands in several folders, that holds within each, all its subfolders together, and one
    folder takes another by its entry (flows take the models by the models' entry).
- **Purpose:** a change inside a module reaches only the readers of the few names its entries
  list, a reader finds a part at its folder's path, and one that must not load a client, a service
  or a server does not. Code that imports a file behind an entry changes, or breaks, with every
  change inside the module.
- **Tier:** strict: outside code imports only names an entry exports, never a file behind it;
  form: how entries are cut (wildcard, one entry per name, the index first)

```diff
- export * from './services'                     // publishes the inner services too
+ export { CustomerOrderController, type CustomerOrderWhere } from './customer-order-controller.service'
```

### dependencies-point-one-way
- **Subject:** any import between parts of the code (files, a module's layers, shared parts,
  modules), static, dynamic, type-only or by a loader. A module's layers are its folders by kind of
  code (its domain, its services, its connections out), each one step of the declared order; the
  domain is a module's models and business rules.
- **Requirement:** a part imports only parts at or below its place in the declared order, never
  one above nor one the order sets apart beside it, and no two parts import each other, directly or
  around a loop, type-only imports included.
- **Applicability:** the order the project's instructions declare; with none declared, only the
  no-cycle clause holds.
  - In any such order the domain sits below every other part that knows the product (it imports no
    service, setting, data access or client, only generic tools), and the parts that assemble others
    (a use case, a process, its composition root) sit above everything they assemble.
  - An import of any entry of a module, its models' entry included, is an import of that module.
    A dynamic `import()`, an `import()` in a type and a loader's call are imports, and their
    specifier is a literal.
  - Where the project's instructions place a library (the folders that may import it, and in
    which form), an import of that library is judged as an import of a part at that place; a
    library they do not place sits below every part.
  - An import against the order stays only where the project's instructions for the importing
    folder name it and why.
  - A cycle between modules breaks one of two ways: the shared id or error moves to the module that
    owns it, or, where one flow orders both modules' writes, that flow moves to a use case above
    both; a cycle of reads breaks the first way.
  - An import of test support follows its own placement, not this order.
- **Purpose:** a part is read, built and tested without the parts above it, and no two parts form
  a cycle that makes them change together.
- **Tier:** strict

### entry-import-measures-the-reload
- **Subject:** a change that adds an import to a process's entry, where the project runs the
  process under a reload on save.
- **Requirement:** its message states the reload, from a save to the change shown, measured before
  and after the change, and the rise stays within the limit the project's instructions name.
- **Applicability:** a process whose reload time and limit the project's instructions name. A
  dynamic `import()` that only a deployed shape of the process loads is outside it.
- **Purpose:** each reload loads the entry's whole graph again, so a heavy import slows every save
  of every developer, and no type check or test sees it.
- **Tier:** form
