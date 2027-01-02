# application/core

The backend's code that runs as no process, over `domain/`, one workspace, `@app-template/core`.
Outer to inner: `queues/` → `modules/` → `kernel/` → `packages/`, each a project of `tsc -b`, whose
`references` refuse an import of an outer one. A specifier names none of the last three, so their
parts share one set of names: no module is a `config`, `data`, `llm`, `runs`, `db`, `aws` or
`queues`.

- `modules/` (`@app-template/core/<module>`) is the modules' flows, `kernel/`
  (`@app-template/core/<part>`) the tables, the settings, the language model's client and
  the flow of a Run.
- `queues/` (`@app-template/core/queues`) is the app's queues: `AppQueues`, one chain of the queues,
  each listed once, their handlers in `queues/<module>/` and the services those read. The api sends
  through it, the workers handle by it and the stack creates the queues from it. It imports no app,
  only modules' entries and `/queues`, model entries, `/config` of the kernel and
  `application/core/packages/aws/queue`.
- `packages/` (`@app-template/core/<package>`) holds `db` and `aws`, generic packages no
  interface takes, in the form `packages/CLAUDE.md` gives. They import the root's `packages/`, and
  neither imports the other.
- The one manifest links every library to every folder here: zones in the `[lint]` of `bunfig.toml`
  hold which folder's production code imports one, review a test's.
