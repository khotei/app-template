# packages

Generic, project-agnostic building blocks and their test support, which every side takes; one the
backend alone takes is in `application/core/packages/`, in the same form. A package knows no app:
what is this app's lives in `application/core/kernel/` (its settings) or `runtime/` (its resources
and their names), and a package takes it as a parameter.

- A package imports only those below it: `schema` lowest, then `config`; `testing` is test support
  over `schema`.
- `schema`, which `domain/` imports, and `config`, which the interfaces' settings are
  built with, ship to the browser, so they hold no Bun API, `Bun.env` or Node built-in; of `config`
  its `/writer` does not.
- A file holds one service or one group with the types they take; an unexported group that one
  service alone reads sits above it in that service's file.
- A package is a folder with an `imports` alias `"#<name>/*": "./<name>/*.ts"` in this folder's
  `package.json`, its dependencies there; each of its entries is a folder with its `index.ts` and
  an `exports` entry, `./<name>` or `./<name>/<part>`.
