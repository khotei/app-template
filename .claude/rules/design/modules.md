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

## A module's tier

### module-sits-in-its-tier
- **Subject:** a new module's folder, and a module whose subdomain class changes.
- **Requirement:** it sits in `application/core/`, `application/supporting/` or
  `application/generic/`, by its row of
  [Subdomains](../../../docs/knowledge/decisions.md#subdomains), the row decided by the questions
  of [Add a module](../../../docs/knowledge/architecture.md#add-a-module); a core module may import
  supporting and generic ones, a supporting or generic one never a core one, which
  `biome-imports.grit` refuses; a specifier carries no tier (`@app-template/application/<module>`).
- **Purpose:** the folder says how much modelling a module gets, and the core takes the parts
  below it, never they the core. Decision:
  [Modules by subdomain type](../../../docs/knowledge/decisions.md#modules-by-subdomain-type).

## A service rule or a model in the kernel

### rules-and-models-stay-in-modules
- **Subject:** a check that refuses a write, a status move, a choice between outcomes or a domain
  model.
- **Requirement:** it belongs in a module's `domain/` or `services/`, even when every module
  needs it; an entity keeps only what the database enforces (a column, a check, an index), and a
  kernel part's `.model` file only the errors the part fails with.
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
