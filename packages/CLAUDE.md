# packages

Generic, project-agnostic building blocks and their test support. A package knows no app: what
is this app's (its settings, its resources and their names) lives in `kernel/`, and a package
takes it as a parameter.

- A package the web client imports ships to the browser: no Bun APIs, no `Bun.env`, no Node
  built-ins.
- Alchemy comes in only as a binding's files (its contract, its `*Http` layer, an event source's
  contract) and a resource's type, by a file's subpath
  (`@alchemy.run/<pkg>/<Service>/<File>`), inside a static of a client's class; never a barrel, a
  resource's constructor, a provider, `Stage`, a host (`Lambda/*`, `alchemy/Http`) or a name
  `runtime/` declares, which reaches the static as an argument. Every process and unit test that
  reaches the class loads it: with the barrels the api's reload per save took 474 to 512 ms
  against 372 to 379 ms ([decision](../docs/knowledge/decisions.md#one-class-per-client-every-hosts-layer)).
- A file holds one role: a service or a group, with the types they take; a non-exported group
  that one service alone reads sits in that service's file, above it.
- Every exported function that is not a service is a static of a group, a class named for its
  meaning in `<package>-<what>.ts`, called `<Group>.<verb>`, a group of one member included; a
  static calls another by the class's name, never `this`
  ([model-rules.md](../.claude/rules/drizzle/model-rules.md)), and a type stays a type beside its class.
  Except: a private helper one flow uses stays module-level beside it; test support
  (`packages/testing`, a `__tests__/testing/` folder) stays functions; a `Layer` constant keeps its
  `<Service><Variant>` name; a function returning the class a caller extends
  (`class <Name> extends <Base><<Name>>()(key, …)`), as `Context.Service` does, stays a function.
  ```diff
  - export const encodeOrderFilter = …; export const isOrderFilterEmpty = …  // one meaning, two names
  + export class OrderFilter { static readonly encode = …; static readonly isEmpty = … }
  ```
- Add a package: [tooling.md › Add a package](../docs/knowledge/tooling.md#add-a-package).
