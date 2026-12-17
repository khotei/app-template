# packages

Generic, project-agnostic building blocks and their test support. A package knows no app: what
is this app's lives in `kernel/` (its settings) or `runtime/` (its resources and their names),
and a package takes it as a parameter.

- A package the web client imports ships to the browser: no Bun APIs, no `Bun.env`, no Node
  built-ins.
- Alchemy only by a file's subpath (`@alchemy.run/<pkg>/<Service>/<File>`), inside a static of
  a client's class or a method of a queue list's class, a resource or the function that declares
  it as an argument (`layers-are-statics-of-their-service`).
- A file holds one role: a service or a group, with the types they take; a non-exported group
  that one service alone reads sits in that service's file, above it.
- A group sits in `<package>-<what>.ts`, a type beside its class:
  `operations-grouped-by-meaning`.
- Add a package: [tooling.md › Add a package](../docs/knowledge/tooling.md#add-a-package).
