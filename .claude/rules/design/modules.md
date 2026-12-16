---
paths:
  - "application/**"
  - "kernel/**"
---

# Modules: what review refuses

What `make check` cannot see, so review refuses it. A module's entry and its model entry:
[module-entries.md](module-entries.md); the imports review refuses:
[module-imports.md](module-imports.md); a reaction and an ordered flow:
[module-reactions.md](module-reactions.md).

### decision-read-before-an-exception
- **Subject:** an exception argued to a block of this rule.
- **Requirement:** read its decision in `docs/knowledge/decisions.md` first.
- **Purpose:** the decision says why the boundary holds and what its reversal breaks.

## A module's subdomain type

### module-sits-in-its-subdomain-type
- **Subject:** a new module's folder, and a module whose subdomain type changes.
- **Requirement:** it sits in `application/core/`, `application/supporting/` or
  `application/generic/`, the folder of its subdomain type. The type is its row of
  [Subdomains](../../../docs/knowledge/decisions.md#subdomains), picked as
  [Add a module](../../../docs/knowledge/architecture.md#add-a-module) asks. A specifier names no
  subdomain type (`@app-template/application/<module>`).
- **Purpose:** the folder says where the business invests and how much modelling a module gets.
  Decision: [Modules by subdomain type](../../../docs/knowledge/decisions.md#modules-by-subdomain-type).

## A file's folder in `services/` and `domain/`

### layer-folders-by-entry-and-model
- **Subject:** a file of a module's layer folders, its test, and its entries' `index.ts`.
- **Requirement:** `services/` holds only folders: `services/facade/`, the module's open contract,
  holds the services and settings its entry exports, and `domain/`'s root its `index.ts` alone; any
  other service sits in `services/<model>/`, any other file in `domain/<model>/`, named for the
  longest model name its own name starts with, else for the model whose `.model` file declares what
  it takes. A service and the setting it shares an intent with sit in one folder named for the
  service, under `facade/` or its model's folder. Only an entry is an `index.ts`; a test mirrors its
  file's folder under `__tests__/`. A setting (a `Context.Service` with `layerFromConfig`, a
  `Context.Reference` with a default) stays out of the pure `domain/`.
- **Purpose:** the facade lists what the module publishes, a model's files sit in one folder found
  by its name, and what changes for one reason changes in one folder. Decision: [Layers by model
  folder](../../../docs/knowledge/decisions.md#layers-by-model-folder).

```
services/facade/<model>-<role>.service.ts              the entry exports it
services/facade/<actor>-<model>-<role>/                one intent: a service and its setting
  <actor>-<model>-<role>.service.ts
  <actor>-<model>-<setting>.ts
services/<model>/<model>-store.service.ts
domain/index.ts                                        the model entry, the root's one file
domain/<model>/<model>.model.ts                        the model entry may export from it
__tests__/domain/<model>/<model>.model.test.ts
```

## A service rule or a model in the kernel

### rules-and-models-stay-in-modules
- **Subject:** a check that refuses a write, a status move, a choice between outcomes or a domain
  model.
- **Requirement:** it belongs in a module's `domain/` or `services/`, even when every module needs
  it; an entity keeps only what the database enforces (a column, a check, an index), a kernel part's
  `.model` file only its errors and the client-free contracts a module extends (its usage meter).
- **Purpose:** the kernel is the app's tools and data, and the vocabulary is the domain's.
  Decisions: [One kernel](../../../docs/knowledge/decisions.md#one-kernel),
  [The data at the centre](../../../docs/knowledge/decisions.md#the-data-at-the-centre).

## Another module's rule copied

### rule-called-never-copied
- **Subject:** a rule another module owns.
- **Requirement:** it is called through a use case or a service its module's entry exports, never
  repeated; a module may read any record, but writes another module's table only through what
  that module's entry exports (one writer per table). The test: if the owner changes the rule,
  must this module change too? Yes: one rule, call it. No: two rules that only look alike, each
  kept by its module.
- **Purpose:** a rule kept in one place changes in one place. Decision:
  [Records open, rules called](../../../docs/knowledge/decisions.md#records-open-rules-called).
