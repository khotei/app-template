# App Template

A working enterprise project to start new ones from, and the AI-assisted process that builds
it.

The template is a chat clone: a user asks in a chat, the assistant replies. The chat is only
the worked example; what a new project inherits is around it:

- 🏛️ **An architecture that holds.** A Bun, TypeScript and Effect modular monolith: three
  processes (`server`, `workers`, `web`) over one domain, the root the rest extends, and the build,
  not a reviewer, refusing an import that points the wrong way.
- 🧱 **A stack wired end to end.** Postgres through Drizzle and events in SQS, declared with
  Alchemy and emulated locally by floci, a language model behind a service of the module that
  uses it. The data layer's `FileRepository` over S3 is tested on a bucket of each test's own,
  but no app wires it, and the stack declares no bucket.
- 🤖 **A development process run with AI agents.** Every change of substance runs through one
  skill, `/lab`: you set the intent and the shape, agents find the facts, write test first and
  review in a fresh context, and every round is a green commit you read alone. The reasoning is
  committed next to its code, so a project started from here inherits the why with the what.

It is not a framework, and nothing here is generated: every layer is plain code meant to be read,
copied and changed.

## ✨ What the example does

A user, an anonymous browser, gets a secret in a cookie, creates a chat with its first message, asks
further in it, and the assistant answers. A user's message starts a Run, the work of answering it,
which the client polls, reads back with the chat's messages after a reload, and retries as a new Run
once it failed. The worker also titles a chat created with no title. The language model is
Anthropic's. In the browser a user asks a first question at `/` and goes on in the chat it made, in
plain text; the list of chats, a rename, a delete and the retry are in the api alone.

<img src=".misc/readme/how-it-works.svg"
  alt="One message: the api stores a new chat with it and its queued Run in one transaction and
  sends its events after the commit; the worker moves the Run to started, then to completed with the
  assistant's message, or to failed, unless its user cancels it first; a retry is a new Run"
  width="830">

A failed Run keeps the full text of what ended it in its row, and no response carries it.

How the transaction and the events work:
[database.md › The sends](ai-docs/knowledge/database.md#the-sends),
[aws.md › Queues](ai-docs/knowledge/aws.md#queues).

## 🚀 Quick start

Requires Bun at the version in `package.json › packageManager`, GNU Make and Docker running.
The development process also needs
[Claude Code](https://code.claude.com/docs/en); the template does not.

```sh
make setup   # bun install, git hooks, the Claude Code plugin, .env from .env.example
make app-start  # the stack into floci (Postgres migrated, the queues), the api and
                # the worker as processes, the web on the host; prints `apps.web.url`
```

`.env` needs your `ANTHROPIC_API_KEY`; `.env.example` leaves the key empty.
The language models are named in `apps/workers/workers.layer.ts`, and the tokens a
chat's context may hold in `domain/core/chat/chat-context/chat-context-policy.ts`.

<img src=".misc/readme/infrastructure.svg"
  alt="The local stand under make app-start: apps/web, apps/server and apps/workers as processes
  on the host, the browser reaching the web and the api and a debugger attached to the
  api's and the worker's inspectors; floci with the SQS queues and the RDS database; the
  Anthropic API, reached by the worker alone; MODE=stack makes the api and the worker Lambdas in
  floci"
  width="830">

`make app-start` deploys the tree's stage of the Alchemy stack into floci, writes the addresses
of what it declared to `.alchemy/app.env`, and runs the apps in one of three modes
([tooling.md › Run and debug](ai-docs/knowledge/tooling.md#run-and-debug)):

| Mode | Run | The api and the worker | The web |
|---|---|---|---|
| dev, the default | `make app-start` | processes the stack starts under `bun --watch`, a save restarts one in about 0.4 s | Vite, started by the stack |
| local | `make app-start MODE=local`, then `make server-dev`, `make workers-dev`, `make web-dev` | processes you start, each in its own terminal, inspector on | Vite, started by you |
| stack | `make app-start MODE=stack` | Lambdas in floci, as a deploy runs them; a save swaps the code in about 4 s | Vite, whose page a browser keeps from the api's Function URL, as floci answers its preflight |

In `dev` and `local` the api and the worker run under Bun's inspector, on the ports past the web's:
each prints `ws://localhost:3002/server` or `ws://localhost:3003/workers` (the main tree's), the address
an editor's debugger attaches to, which holds across a save. A `make` target is a thin line over a
raw command, which you can run yourself, with any Bun flag:

```sh
make server-dev
# = cd apps/server && INSPECT_PORT=3002 bun run dev
# = bun --env-file=../../.env --env-file=../../.alchemy/app.env --inspect=localhost:3002/server --watch server.main.ts
```

Your `.env` holds what only you know (`ANTHROPIC_API_KEY`), and the tree's stage and ports, which
`make setup` writes. `.alchemy/app.env` holds what the stack made: floci's address, the database's
URL with its password, the queue's URL, the ports; it is mode 0600 and gitignored, and `make reset`
removes it. A variable your shell exports wins over both files under `make server-dev`: when an app
reaches the wrong place, start there ([tooling.md ›
Environment](ai-docs/knowledge/tooling.md#environment)).

Each git worktree gets its own stage, ports and files with `make worktree NAME=<name>`, and two run
`make app-start` and `make test-e2e` side by side on the one floci container ([tooling.md ›
Worktrees](ai-docs/knowledge/tooling.md#worktrees)). The ports below are the main tree's; a worktree's
are past its `PORT_BASE`.

| Process | URL | Try |
|---|---|---|
| `apps/server` | <http://localhost:3000>, the `apps.api.url` that `make app-start` prints | `/health` |
| `apps/web` | <http://localhost:3001>, the `apps.web.url` that `make app-start` prints | ask a question: the chat opens at an address of its own, and its reply comes |
| `apps/workers` | none, a process that reads the chat's events' queue | its reply shows in the chat's messages |

A whole chat from the shell, with the cookie kept in a jar; under `MODE=stack` the api answers at the
`apps.api.url` the start prints, not on port 3000:

```sh
curl -s -c jar -X POST localhost:3000/identity
# a new chat with its first message, whose Run it answers with; a "title" beside "message" is optional
curl -s -b jar -X POST localhost:3000/chats \
  -H 'content-type: application/json' -d '{"message":{"text":"Hello"}}'
# repeat while the Run is queued or started: once completed, its assistantMessageId names the reply
curl -s -b jar localhost:3000/chats/<chatId>/runs/<runId>
curl -s -b jar localhost:3000/chats/<chatId>/messages/<assistantMessageId>
# the next message
curl -s -b jar -X POST localhost:3000/chats/<chatId>/messages \
  -H 'content-type: application/json' -d '{"text":"And again?"}'
# the reload: the chat's messages, each with its Run
curl -s -b jar localhost:3000/chats/<chatId>/messages
```

Ctrl-C stops the watch and keeps the stage; `make reset` destroys it whole. When `make app-start`
fails: [aws.md › When the stand fails](ai-docs/knowledge/aws.md#when-the-stand-fails).

## 🗺️ The repository as a system

The repository holds three things: the template's code, the knowledge about it, and the toolkit that
changes it.

| Folder | What it holds |
|---|---|
| `apps/` | the three processes, thin entry points that assemble the layers; `e2e/system` tests them assembled |
| `application/` | what the app does, started by `apps/`, in two sides that import nothing of each other: `core/`, the backend, and `ui/`, the interfaces |
| `application/core/` | the backend's code that runs as no process: `modules` and `kernel`, below, `queues`, the app's list of queues with their handlers, and `packages`, generic database, S3 and queue clients |
| `domain/` | each module's models, errors and pure rules, which the modules, the contract and the interfaces read |
| `api/` | the API contract, `rest`, which the server serves and `application/ui/kernel/` calls it by |
| `application/core/modules/` | the behaviour: the modules `chat`, `user`, `identity` and `usage`, each with the services its entry exports and its tables' repositories, and above them, once a flow orders two modules' writes, its use case in a folder `use-cases/` beside them, which the first one creates |
| `application/ui/modules/` | what any interface knows of the api: its models and the repositories that call it |
| `application/ui/headless/` | what an interface does on a screen, without the screen: the reads, the acts, a screen's state and its texts, over `application/ui/modules/`; the web adds the views |
| `application/ui/kernel/`, `application/ui/packages/` | what the interfaces stand on: the api's client, built from the contract, and the errors its calls end in; what starts a web in the browser, on its server and in Vite (`bootstrap/web`); their settings (`config`), which the stack writes |
| `application/core/kernel/` | the settings and the language model's client (`config`, `llm`) and `application/core/kernel/data`: every table and migration, and the bucket's repository |
| `packages/` | generic tools that know no app, for every side: the codecs and the id schema (`schema`), settings (`config`), test helpers |
| `runtime/` | the Alchemy stacks (`app.stack.ts`, `app.e2e.stack.ts`); in `apps/`, each app as the stack declares it: the api's and the worker's Lambdas with their inits, the web's site; in `templates/`, the kinds of resource, which know no app (`AuroraDatabase`); in `resources/`, their instances, this app's resources named for their role: the database (each queue by `SQSQueue` for each queue of the app's list); in `common/`, the templates' base class, the processes' commands and env file, and the project's name |
| `ai-docs/knowledge/` | how the system works today, background for the agents and for you: architecture, data, AWS, AI, telemetry, tooling, testing, regression, process, glossary, roadmap |
| `ai-docs/tickets/` | one folder per open ticket: its `lab.md` (intent, steps, shapes, decisions); a finished ticket's folder is removed and stays in `git log` |
| `.claude/` | the agent toolkit: the project's `CLAUDE.md`, skills, agents, hooks, rules and settings |
| `repos/` | the vendored libraries' sources at the pinned versions, to read rather than guess |
| `CLAUDE.md` in a folder | the rules of that layer, written for the agent and short enough for you |

## 🏛️ Architecture at a glance

The domain (`domain/`) is the root of all that knows this app; the backend's flows, the API contract
and the interfaces extend it, and every import goes down:

<img src=".misc/readme/architecture.svg"
  alt="Rows from the processes down: the backend's apps over its modules' flows and the kernel; beside
  them the web over the interfaces' shared code, which calls the backend by the API contract alone;
  under both the domain, and under it the generic packages; beside them the four guards, three of
  bun lint and the isolated linker with tsc -b, that refuse some wrong imports, and review, which
  refuses the rest" width="830">

`application/core/kernel/data` is the one source of truth over the database and the bucket. The
isolated linker, `tsc -b` and `bun lint` refuse some wrong imports before a review, and review
refuses the rest. The rules a change most often breaks:

- no rule outside the modules
  ([domain-lives-in-modules](.claude/rules/principles/modules.md#domain-lives-in-modules));
- no lock but a write guard ([database.md › Guards](ai-docs/knowledge/database.md#guards));
- no event sent before the commit of what it reads
  ([database.md › The sends](ai-docs/knowledge/database.md#the-sends));
- no service in the browser
  ([architecture.md › Boundary guards](ai-docs/knowledge/architecture.md#boundary-guards)).

From a model's rules up to a handler, each kind of code is built on the ones before it:

<img src=".misc/readme/module-design.svg"
  alt="The cut of chat: handler, a controller or use case, the services they call over its
  repositories, and the models' rules and factories; beside it, where a change goes:
  edit, wrap, compose or a role-named service"
  width="830">

Rules and moves are plain functions, one repository reads and writes one kind of record, a use case
runs one command, and a purpose a unit was not made for is a new unit that wraps or composes it,
never an edit of it:
[unit-keeps-one-purpose](.claude/rules/principles/units.md#unit-keeps-one-purpose),
[one-repository-per-record](.claude/rules/principles/records.md#one-repository-per-record),
[command-runs-in-its-use-case](.claude/rules/principles/records.md#command-runs-in-its-use-case).

One name crosses the layers: a model's files read from the data outward, table and
repository, then model and service, then the api's HTTP group and handler. Every file of `chat`:
[architecture.md › Where things live](ai-docs/knowledge/architecture.md#where-things-live). Why each
boundary holds: the Purpose of each rule in `.claude/rules/`; why a past choice was made: the
`Decision:` paragraph of the commit that made it.

The patterns behind this code, each shown without itself first, then in our code, with its
trade-offs, the alternatives and when to revisit it, are taught in the book
[«Паттерны на нашем коде»](https://claude.ai/artifact/8hnheFjAiaRXLRR41foSVj): in Russian, a
catalogue of 103 patterns and 27 chapters with diagrams and exercises, describing the code at
`b0b1782daf`.

## 🤖 How work gets done

You work in this repository with Claude Code. Every change of substance goes through `/lab`,
sized once: a **micro** change (one session, no new decision) is a branch built from a plan of
five lines and reviewed once; a **macro** one gets a `lab.md` in its ticket folder, with your
intent, its steps and the shape of each, built with you in the session or handed to an
`implementer` once the shape is settled. A typo, a version bump or a doc fix needs neither.

What keeps the agents honest:

- 🧪 **Red, then green.** Each behaviour starts as a failing test; an `implementer` cannot
  finish red, since a hook runs `make check` when it stops.
- 🔍 **Every round is a commit you read alone,** your own edits a round of their own, and each
  step is reviewed once by read-only `reviewer` agents in a fresh context: against the intent,
  for silent failures and against the rules.
- 👀 **Done is visible:** a command you can repeat, and the whole feature played before the PR.
- 📜 **The reasoning stays.** The lab's file and the commit messages keep each decision and its
  rejected alternatives; `main` holds one squash commit per change.

<img src=".misc/readme/principles.svg"
  alt="Five principles, each with what it means here and the document that holds it: composition
  over folding; rules held by review over the build's few guards; one source of truth for data;
  minimal, then right, then hard; the reasoning committed beside the code"
  width="830">

The code and the process follow the same five principles, each held in the document named beside
it. Why the process is cut so: [lab.md](ai-docs/knowledge/lab.md).

## 🛠️ Daily development

| To | Run | More |
|---|---|---|
| run every gate before a commit | `make check` (Docker running) | [tooling.md › Commands](ai-docs/knowledge/tooling.md#commands) |
| run the app, or debug its code | `make app-start`, the api's and the worker's inspectors on; `make app-start MODE=local`, then `make server-dev`, `make workers-dev`, `make web-dev` | [tooling.md › Run and debug](ai-docs/knowledge/tooling.md#run-and-debug) |
| run the unit suites only, in seconds | `make test-unit` | [tooling.md › Tests](ai-docs/knowledge/tooling.md#tests) |
| run one test file or one test | `vitest` on the file, with `-t` | [tooling.md › Commands](ai-docs/knowledge/tooling.md#commands) |
| fix formatting and import order | `make fmt` | [tooling.md › Troubleshooting](ai-docs/knowledge/tooling.md#troubleshooting) |
| change a table | edit its `.table.ts`, regenerate the one `init` migration, rebuild the local database | [database.md › Migrations](ai-docs/knowledge/database.md#migrations) |
| start over with an empty database | `make reset && make app-start` | [tooling.md › Environment](ai-docs/knowledge/tooling.md#environment) |
| work on two branches at once | a worktree with its own stage | [tooling.md › Worktrees](ai-docs/knowledge/tooling.md#worktrees) |
| learn why a check failed | the symptom table | [tooling.md › Troubleshooting](ai-docs/knowledge/tooling.md#troubleshooting) |
| learn why a commit or a push was rejected | the hooks; never `--no-verify` | [tooling.md › Git hooks and CI](ai-docs/knowledge/tooling.md#git-hooks-and-ci) |
| write a test | the kinds, where each goes, and time in `it.effect`; which seam and which double | [tooling.md › Tests](ai-docs/knowledge/tooling.md#tests), [testing.md](ai-docs/knowledge/testing.md) |

<img src=".misc/readme/rules-and-style.svg"
  alt="The folders of .claude/rules by layer and library, what a name and its body say, the
  two forms of a file name, and wire errors as Schema.TaggedError against inner ones as
  Data.TaggedError"
  width="830">

A change is reviewed against the rules in `.claude/rules/`; the ones you meet first are what a
name and its body say, the file names and the two kinds of error.

## 🧩 Extending it

Each addition has a checklist, written from the data outward and test first:

- an entity and its model: [architecture.md › Add a new entity](ai-docs/knowledge/architecture.md#add-a-new-entity);
- a module: [architecture.md › Add a module](ai-docs/knowledge/architecture.md#add-a-module);
- a database's, bucket's or queue's client:
  [architecture.md › Add a database, bucket or queue client](ai-docs/knowledge/architecture.md#add-a-database-bucket-or-queue-client);
- an AWS resource, local and deployed alike:
  [aws.md › Adding a resource](ai-docs/knowledge/aws.md#adding-a-resource);
- a dependency or a workspace: [tooling.md › Dependencies](ai-docs/knowledge/tooling.md#dependencies).

<img src=".misc/readme/patterns.svg"
  alt="Six shapes from chat: a guarded move through RunRepository.update, a move typed by its source
  and target, the writes in one transaction with the sends after it, errors handled once at a
  flow's end, a method uninterruptible but for its answer, and Layer.mock of the repositories in
  unit suites"
  width="830">

New code repeats these six shapes from `chat`, each shortened from its file.

## 🌱 Starting a new project

On GitHub, *Use this template* starts a new project from `main`. The checklist of what to rename,
delete and keep afterwards is planned as the roadmap's
[`template-handoff`](ai-docs/knowledge/roadmap.md#12-template-handoff). What is built next, and in
which order: [roadmap.md](ai-docs/knowledge/roadmap.md).

## 📚 Where to read next

| Question | Document |
|---|---|
| How do I run, debug, test, add a dependency or a workspace? Why did a check fail? | [ai-docs/knowledge/tooling.md](ai-docs/knowledge/tooling.md) |
| Which layer does my code belong to, and what may it import? | [ai-docs/knowledge/architecture.md](ai-docs/knowledge/architecture.md) |
| How are records stored, guarded, migrated and tested? | [ai-docs/knowledge/database.md](ai-docs/knowledge/database.md) |
| How are S3 and SQS reached, locally and on AWS? | [ai-docs/knowledge/aws.md](ai-docs/knowledge/aws.md) |
| How does the assistant ask the language model for a reply or a title? | [ai-docs/knowledge/ai.md](ai-docs/knowledge/ai.md) |
| How do I follow one message through the api and the worker? | [ai-docs/knowledge/observability.md](ai-docs/knowledge/observability.md) |
| Which kind of test does a behaviour need, which double does a case take, and what is not worth testing? | [ai-docs/knowledge/testing.md](ai-docs/knowledge/testing.md) |
| What do I try by hand before a merge or after an upgrade, and what is known to differ? | [ai-docs/knowledge/regression.md](ai-docs/knowledge/regression.md) |
| What do the domain words mean? | [ai-docs/knowledge/glossary.md](ai-docs/knowledge/glossary.md) |
| How does a change get built, and why that way? | [ai-docs/knowledge/lab.md](ai-docs/knowledge/lab.md) |
| What is built next, and in which order? | [ai-docs/knowledge/roadmap.md](ai-docs/knowledge/roadmap.md) |
| What are the rules for one layer? | the `CLAUDE.md` in its folder, and `.claude/rules/` |
| How are commits and pull requests written? | [.claude/rules/workflow/commits.md](.claude/rules/workflow/commits.md), [.claude/rules/workflow/pull-requests.md](.claude/rules/workflow/pull-requests.md), the commit lines of [.claude/CLAUDE.md](.claude/CLAUDE.md) |
| Why is it built this way? | the Purpose of each rule in `.claude/rules/`; a choice's trade-off in the `Decision:` paragraph of its commit, and its history in the ticket that made it, whose folder stays in `git log` once the ticket is done |

How a merged ticket's steps and reasoning stay findable in the history:
[lab.md › Roadmap and history](ai-docs/knowledge/lab.md#roadmap-and-history).
