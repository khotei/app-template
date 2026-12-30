# App Template

A chat clone (user → message → assistant reply) built as a template for enterprise projects: a
Bun, TypeScript and Effect modular monolith of three processes, `server`, `workers` and `web`.

## Folders

- `domain/` is the root, over `packages/` alone, and no tool extends it. Outer to inner: `e2e/`,
  `runtime/` → `apps/`, `scripts/` → `application/` → `api/` → `domain/` → `packages/`.
  `application/core/` (the backend, no `api/`) and `application/ui/` import nothing of each other.
- Alchemy is imported only in `runtime/`, and in `application/core/{kernel,packages}/` by a file's
  subpath (`@alchemy.run/<pkg>/<Service>/<File>`) inside a static of a client's or a queue list's
  class, a resource and the type that describes it being that static's argument.
- From outside, a part is `@app-template/<workspace>/<part>` and its `/config`, `/domain`, `/logic`,
  `/queues`, `/writer`, `/testing`, `/testing/e2e` entries; inside it, or its workspace in `domain/`,
  `application/ui/` or a web, `#<part>/…` (a kernel's `#kernel/<part>/…`), for tests `#testing/…`.
- `repos/` holds the vendored libraries' sources, read-only; every other tracked folder is the
  project's own. A worktree is a copy under `.claude/worktrees/<name>/`.
- Pinned sources: Effect `repos/effect` (start at `LLMS.md`; a v3 name in `migration/v3-to-v4.md`),
  Drizzle `repos/drizzle` (its skill `drizzle-kit/skills/drizzle/SKILL.md`), Alchemy
  `repos/alchemy`, each pulled at its catalog pin by `make vendor-<lib>`, which commits. Another
  package is read where its `<workspace>/node_modules/<pkg>` link points,
  `node_modules/.bun/<pkg>@<version>…/node_modules/<pkg>`, which no `paths:` pattern matches.
- The AWS emulator is floci, one `alchemy-floci` container per machine, at the image Alchemy pins
  (`DEFAULT_FLOCI_IMAGE` in its aws package's `Floci.ts`); floci is not vendored, so its behaviour
  is read in `alchemy-run/floci` at that tag.

## Commands

- Everything runs through `make <target>` (`make help`) from the one root `Makefile`, on the tree
  it runs in: that tree's `.env`, stage and ports. A new worktree runs `make worktree NAME=<name>`
  in it first, which installs it and writes them.
- `make check` runs every gate, the cheapest first; CI runs each but the e2e as a job of the
  matrix in `.github/workflows/ci.yml`, which lists them by hand.
- Tests: `make test-unit` (no Docker); one unit file by
  `bun --bun vitest run --project unit <path> -t <name>`, as `bun test` skips vitest's projects.
  `make test-e2e` (Docker running) is the one e2e run, one per tree at a time, on the tree's stage.
- Run: `make app-start [MODE=dev|local|stack]`; its processes, and `make server-dev`,
  `make workers-dev` after `MODE=local`, run under Bun's inspector.
- A dependency is added by `bun add [-d] --catalog=<namespace> <pkg>@<exact>`: every version sits
  in a named catalog of the root `package.json`, none in a workspace or the unnamed `catalog:`. A
  `"workspace:*"` dependency is also a `references` entry of the workspace's `tsconfig.json`,
  which no gate checks. Bun's version is `packageManager` and `@types/bun`, bumped together.
- `.env.example` lists every variable the code reads, commented, grouped by where its value comes
  from; nothing checks it against the code.
- The checks that refuse code: `package.json` `exports`, Bun's isolated linker, `tsc -b` references,
  `bun lint` by the `[lint]` of `bunfig.toml`, the Effect language service's `diagnosticSeverity` in
  `tsconfig.base.json`, and `make check`'s `migration-check`. A constraint beyond them is a rule
  held by review; the zones of `import/no-restricted-paths` hold only the folders their paths name:
  a moved folder, or a file behind a same-type module's entry, may pass.
- `make review-rules PATHS=<files>` lists the rules that load on those files, which need not exist
  yet; `BASE=<ref>` lists those that bind the diff from it. `git ls-files ':(glob)<pattern>'`,
  a leading `/` dropped, lists the files a `paths:` pattern with a slash matches, as the loader
  does; one with no slash the loader matches at any depth, git and `make review-rules` at the root.

## Code

- File suffixes, a closed list: `.model` `.util` `.service` `.use-case` `.events` `.queues` `.llm`
  `.table` `.entity` `.repository` `.client` `.http` `.middleware` `.handler` `.stack` `.template`
  `.app` `.resource` `.layer` `.query` `.command` `.logic` `.view` `.component` `.page` `.route`
  `.test` `.e2e` `.test-fixture` `.test-util` `.test-fake` `.test-layer` `.test-setup`; entries keep
  `index.ts`, `main.ts`, `<app>.layer.ts`, `<app>.main.ts`, a web's `bootstrap/{browser,server}.ts`.
  A `.component` has state, data, slots or parts of its own; a `.page` is what one route draws,
  `.route` the route union; a `.view`, kind 2 of `interface-piece-is-the-plainest-that-holds-it`.
- A Run is the work of answering one user message (`runs`), never a job or task; Effect's `run*`
  and `DbTransaction`'s `run` never take a Run as object. Its status is `queued` or `started`
  (active, one per chat), `completed`, `failed` or `cancelled`; a chat's state is never stored.
- A message is what the user or the assistant says in a chat; a queue message, a provider's
  message and an error's `message` keep their qualifier. The user asks, the assistant replies
  (never a response); a failed Run is retried by a new Run, a repeated call is `Effect.retry`.
- Context is what a reply sends the language model; Effect's `Context` keeps its name. A user is
  an anonymous browser recognised by its user secret, never an account or a session. A usage is
  one billed request; a usage recorder is no test recorder; a model is a domain model, the
  language model is `LanguageModel` or `llm…`.
- A service or reference key has scope `@app-template`; a literal constant is camelCase (`maxAge`).
- A workaround's marker is `WORKAROUND(<owner>/<repo>#<number>):`, several references
  comma-separated, or `WORKAROUND(no issue):`; `git grep -n "WORKAROUND("` lists them all.
- The library for a capability is a module of `effect` or `@effect/*` where one serves, a heavier
  one included with its cost stated, then Bun's API, then a `node:` module or another package. The
  data layer is the exception: Drizzle over `@effect/sql-pg`, which Effect SQL replaces only after
  the two are built side by side and compared. Utility types: Effect's `Types`, then `type-fest`.
- Domain-driven design is written in Effect's forms: a module's service is a `Context.Service`
  with its `Layer`, an error a tagged error, a model a `Schema` class, a `Model.Class` or a union.
- Every resource the app uses is declared in the Alchemy stack of `runtime/` and created by it, for
  a tree's stage, the e2e run and a deploy; a step by hand, or provisioning glue beside the stack,
  is a deviation its design names with its cost.
- Test levels: unit, a part's `__tests__/`; integration, its `__e2e__/`, each mirroring its source;
  system, `e2e/system`, through the api. `e2e` names a run over the backend; no end-to-end level yet.
  Support sits in the part's `__tests__/testing/`, a backend's in its `e2e/`. Vitest runs a file's
  cases at once, and `describe(name, { concurrent: false }, …)` runs a suite's in turn.
- A test file's parts, in order: imports, constants, fixture variants, doubles, any function that
  builds or runs the unit over them, then `describe('<Unit>')` with a `describe('<method>')` each;
  a static group's is `describe('<Group>.<fn>')`; an api group, a command, a table by its own name.

## Instructions and work

- A `CLAUDE.md` holds at most 120 lines and a rule file 120, checked by `make docs`.
- The share of the loaded lines a cut for the load alone must remove: a fifth.
- The open work is the `Later` list, a lab's in its `lab.md`, else `docs/knowledge/roadmap.md`'s.
- **A change of substance runs through the lab, `.claude/skills/lab/SKILL.md`: micro on a branch
  alone, macro with a `lab.md` in `docs/tickets/`.** The owner starts it with `/lab`; asked for
  such a change without it, the session follows that file, read again after a compaction, as if
  `/lab <request>` had been typed. Exempt: a typo, version bump, doc fix, task in an agent's brief.
- **`main` is the trunk and changes only by a merged PR** of one branch `<type>/<slug>` cut from
  it, every commit made on that branch or on one merged into it by a PR. `chore/monorepo-setup`
  is a kept branch, outside every cleanup.
- A commit's message is `<gitmoji> <type>(<scope>): <Subject>`, the subject at most 50 characters
  past the prefix, the round id and the source; a body wrapped at 72, its `Decision:` paragraphs,
  then `Refs: docs/tickets/<ticket folder>/`. A lab's subject opens with its round id, as the lab
  skill's Rounds section forms it.
- The gitmoji and type pairs: `:sparkles:` feat, `:lipstick:` feat (UI and style), `:bug:` fix,
  `:lock:` fix (security), `:recycle:` refactor (no behaviour change), `:white_check_mark:` test
  (tests only), `:memo:` docs (docs and rules), `:construction_worker:` ci, `:rewind:` revert (a
  rejected round), and `chore` with `:fire:` (a removal), `:wrench:` (configuration, merge forward),
  `:hammer:` (scripts, Makefile), `:rotating_light:` (lint) or `:tada:` (the initial commit).
- A change's records live in `docs/tickets/`, and `docs/knowledge/` explains the system to people
  (`architecture.md` its map, `glossary.md` the domain's words). The project has no `GLOSSARY.md`,
  `CONTEXT.md`, `docs/adr/`, `.scratch/`, `docs/superpowers/` or issue tracker, whatever a
  plugin's skill suggests.
- Code, docs and rules are written in English.
