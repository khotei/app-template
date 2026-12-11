---
paths:
  - "runtime/**"
---

# Alchemy: where its API, its guides and its examples are

### vendored-source-first
- **Subject:** every Alchemy name, prop and default a change writes or states.
- **Requirement:** check it against the vendored `repos/alchemy`, pinned to the catalog's version
  by `make vendor-alchemy`, never memory and never the website.
- **Purpose:** Alchemy is a beta whose API moves between releases: what you remember of it is an
  older one, and the site shows `main`, which is ahead of the pin.

## Where to look

| The question | Where its answer is |
|---|---|
| a resource's props, defaults and attributes | its file, `repos/alchemy/packages/aws/src/<Service>/<Resource>.ts`: the props interface, and the examples in the JSDoc above the resource, one `**Example:**` per use |
| the core: the stack, outputs, bindings, the context, state, the CLI's flags | `repos/alchemy/packages/alchemy/src/`, one file per concept (`Stack.ts`, `Output.ts`, `Binding.ts`, `AlchemyContext.ts`; the flags under `Cli/commands/`) |
| a host command, a container, a test | `repos/alchemy/packages/alchemy/src/Command/`, `repos/alchemy/packages/docker/`, `repos/alchemy/packages/alchemy-test/` |
| why and how, in prose | the guides' sources, `repos/alchemy/website/src/content/docs/`: `infrastructure-as-effects/` (bindings, phases, layers), `infrastructure-as-code/`, `project-structure/`, `environments/`, `testing/`, `command/`, and `aws/` by topic (`compute/`, `messaging/`, `data/`, `frontend/`, `security/`, `tutorial/`, `local-development.mdx`) |
| a whole program that works | `repos/alchemy/examples/aws-*/`: an Effect `HttpApi` on Lambda in `aws-lambda-httpapi`, a database in `aws-rds`, a site and its router in `aws-router` and `aws-static-site`, the dev mode in `aws-dev`, one stack over several apps in `monorepo-single-stack` |
| how a resource behaves once deployed | its suite, `repos/alchemy/packages/integration-tests/test/AWS/<Service>/`: the calls the authors themselves make, with the IAM and the waits a guide leaves out |
| how it behaves under `alchemy dev` | the `Floci<Resource>Provider.ts` beside the resource, and `repos/alchemy/packages/aws/src/Local/` |
| the authors' own conventions | `repos/alchemy/AGENTS.md` (bindings, typed errors, local providers, fixtures) and `repos/alchemy/packages/aws/src/AGENTS.md` (layers in a function) |
| what a release changed | `repos/alchemy/CHANGELOG.md` |

## Reading it

### source-outranks-guide
- **Subject:** a guide's snippet and the resource's file, where they differ.
- **Requirement:** the source outranks the guide; quote what you use as `path:line`.
- **Purpose:** a guide's snippet can name a prop the pinned source lacks or spells otherwise; the
  reference pages are generated from the JSDoc, so the file is the original.

### nearest-example-first
- **Subject:** the order of reading before a resource is used.
- **Requirement:** start from the nearest example, then the resource's file.
- **Purpose:** an example shows the units in their order (the declaration, its binding, its
  layer); the file says what each prop does.

### emulator-read-at-its-tag
- **Subject:** the behaviour of floci, the emulator `alchemy dev` runs.
- **Requirement:** read it in `alchemy-run/floci` at the image and tag pinned in the `Local/`
  folder named above.
- **Purpose:** the emulator is not vendored, so `repos/alchemy` holds only its pin.

### lambda-init-acquires-nothing-disposable
- **Subject:** a Lambda's init and every layer built in it, including when a process host becomes
  a Lambda.
- **Requirement:** the init resolves services, settings and bindings, and acquires nothing with a
  finalizer (no pool, connection or stream); what needs one is acquired per invocation, in the
  invocation's own `Scope`. A departure is the owner's question, quoting Alchemy's rule,
  `repos/alchemy/AGENTS.md › Isolate scope vs request scope`, cited by its heading, as its line
  moves between versions.
- **Applicability:** a server process (a container, an ECS task, a host process) keeps its root
  scope for its life and may open one pool at start.
- **Purpose:** a Lambda builds its init once per instance and its finalizers may never run, so a
  pool opened there outlives the invocation and holds a socket while the function is frozen.

### bump-in-three-moves
- **Subject:** a bump of Alchemy's version.
- **Requirement:** three moves: the catalog's version, `make vendor-alchemy`, then
  `repos/alchemy/CHANGELOG.md` read for every breaking line that names something `runtime/` uses.
- **Purpose:** the vendored source stays the pinned version's, and a break is read in the
  changelog before `runtime/` meets it.
