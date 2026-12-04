---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: what review refuses

What `make check` cannot see, so review refuses it. Read the decision in
`docs/knowledge/decisions.md` before arguing an exception.

## A name past another module's contract

A module's entry opens it whole; its contract's entry
(`@app-template/application/<module>/contract`) is the one path a `domain/` and the API contract
may take, which Biome holds. It exports by name, from the module's `domain/` files, only what a
reader outside the module takes today (an id, a model, an error, the group a wire shape reads),
never `export *` nor the domain's index: a rule group, a helper or a constant no outside reader
takes stays out, and a name a new reader needs is added there first.
```diff
- export * from '#order/domain/order.model'                       // gives out its helpers too
+ export { Order, OrderNotFoundError } from '#order/domain/order.model'
```
Through the whole entry another module's other layers take only the names its contract exports,
never a service, a rule's group, a mapper or a namespace import (`import * as`).
Decision: [Module contracts](../../../docs/knowledge/decisions.md#module-contracts).

## A cycle, or an import of a part above

Two modules that import each other's entries form a cycle, which `noImportCycles` refuses for
value imports and misses through `import type`: keep the shared id or error in the module that
owns it, exported by its contract, or move the flow into a use case. A cycle inside a module is
broken by widening a type; two models never nest each other: the one read with the other is its
select-only field ([models.md](../drizzle/models.md)) and names it back by id. Refuse too:

- a part importing one above it in its folder (a module the entry of a module above it, a kernel
  part one above or beside it, but in the data's e2e below, a package one above it), or a module's
  infrastructure the use cases; the kernel's order:
  [architecture.md](../../../docs/knowledge/architecture.md#dependency-rules);
- test support (`<folder>/testing`, `#testing/<part>/…`) in source, and e2e support
  (`<folder>/testing/e2e`) in a unit test;
- of the kernel, in the data's tests more than its configuration and, in their e2e, the part whose
  stage they run on, through its entry and its `/testing/e2e` (the inventory, `AwsTest`); in
  `runtime` more than the configuration, the inventory, the files' key, the data's stores and
  migrations, and the api's, the worker's and a module's entries.

Decisions: [Module contracts](../../../docs/knowledge/decisions.md#module-contracts),
[Guards are configuration](../../../docs/knowledge/decisions.md#guards-are-configuration),
[Tests in their folders](../../../docs/knowledge/decisions.md#tests-in-their-folders).

## A service rule or a model in the kernel

A check that refuses a write, a status move, a choice between outcomes or a domain
model belongs in a module's `domain/` or `services/`, even when every module needs it;
an entity keeps only what the store enforces (a column, a check, an index), and a kernel part's
`.model` file only the errors the part fails with.
Decisions: [One kernel](../../../docs/knowledge/decisions.md#one-kernel),
[The data at the centre](../../../docs/knowledge/decisions.md#the-data-at-the-centre).

## Another module's rule copied

A module may read and write any record, but a rule another module owns is called through a use
case, never repeated. The test: if the owner changes the rule, must this module change too? Yes:
one rule, call it. No: two rules that only look alike, each kept by its module.
Decision: [Records open, rules called](../../../docs/knowledge/decisions.md#records-open-rules-called).

## A reaction is an event, an ordered flow a use case

A module's reaction to another module's fact listens to an event the fact's module sends after its
commit; a job carries work its sender asks for and settles (a slow call, a retry), never a
reaction to another module's write. A fact whose refused send its sender settles (it fails the
fact's record) may stay an event where the owner names it so
([decision](../../../docs/knowledge/decisions.md#jobs-as-queue-messages)). A flow that needs an
order or one transaction over modules is one use case, run synchronously, never a chain of events.
Decision:
[Use cases above the modules](../../../docs/knowledge/decisions.md#use-cases-above-the-modules).
