# api

What the server and its callers read alike: the API contract, a folder per kind of transport, today
`rest/` ([its CLAUDE.md](rest/CLAUDE.md)); an RPC contract would stand beside it. The process that
serves it is `apps/server`.

- It holds no business rule and no domain model: a wire shape is built from a model of
  `@app-template/domain`. No module of
  `application/core/modules/` imports it.
- A part is reached by its entry, `@app-template/api/<part>`, its alias `#<part>/…`, its client for
  tests by `/testing`.
- Its tests aside, it imports `effect`, `@app-template/domain` and its own files; its manifest
  refuses another workspace or library, and its `tsconfig.json` a global of Bun or Node and a `node:`
  module, as a browser loads it. Review holds an import of `bun`, and a domain model that an entry
  re-exports.
