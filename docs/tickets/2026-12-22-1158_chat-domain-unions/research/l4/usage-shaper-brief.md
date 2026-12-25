# The brief of L4's `shaper` for `usage`

The brief the main session gave the `shaper` (`opus high`) on 2026-12-23, at `c0d2d69c85`, kept
so that a session which lost that agent can start it again with the same words. The limits at
its end are the ones every brief carries.

---

Draft the Shape of step L4 of the macro lab `docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md`, in the tree `/Users/v/lab/app-template` (branch `refactor/chat-domain-unions-L4`, clean). You never edit the tree; your report is the Shape as Markdown.

## The goal

The Map's row L4: "The other modules brought to the rules L3 wrote, the chat as their example, module by module (`usage`, then `user` with `identity`; what lies outside the modules is L5), each one unit of change by one agent, its commits split as it reads best · visible: `make review-rules BASE=main` over each module's files; `make check`".

**This Shape is for the `usage` module alone** (`application/supporting/usage/`), with its callers and whatever cannot change apart from it. `user` with `identity` is a later step with a Shape of its own; where `usage`'s change forces a line of theirs, name it, and draw no more of them than that. The code outside the modules (`kernel/`, `packages/`, `runtime/`, `apps/`, `scripts/`) is L5's, except the lines usage's change needs there (an import, a layer's composition, a handler's call, a rule file's `paths:` glob, a `package.json` export).

What "brought to the rules" means is not a list handed to you: it is what the rules and the `CLAUDE.md` files, as they stand in this tree, ask of the module's files, each clause read from its text (this is a pass that brings accepted code in line with the rules, so `tier-sets-how-a-rule-is-read` reads every clause from its text), with the chat module (`application/core/chat/`) as the example of the form the owner accepted. Existing behaviour is preserved: the routes, the stored data, the refusals, the limits, the prices' refresh command, what `GET /usage` serves. Where a rule's form would change behaviour or a stored or served contract, that is a `Decisions:` line, not a silent pick.

## What the owner already decided (read these in `lab.md`, they bind the draft)

Read `lab.md`'s **Intent** (its No-gos bound L1 to L3; "Preserve existing policies and behavior" binds every step), all of **Knowledge**, and in **Later** the item that begins "For L4's Shapes" (seven lines about `usage`, `user` and `identity`) and every other `Later` line that names a file of `usage`. Then `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/rules-v2-changes.md`, the end, "For L4's open list" (the prices' refresh as a command with a use case or a role; its stored list and `diff` inside the transaction; an insert of several records in one statement; whether `getFirst` becomes `selectOne`; both settings to `Config.flatMap` with `Boolean.match`; both `ensureBelow…` checks to `Result`).

The owner's words on how L4 runs, verbatim: "L4 lets apply here, module by module. And do it as single unit change, mabye few. You could split on commits, But changes should be done as single agents change." (part 193) and "Do in a wayt to don't loose quality. Just don't need to change files commit by commit bacause it take too long time. Make max amount of changes where quality is maximum." (part 195). So one `implementer` will build this Shape whole, in green commits split by meaning; draw it so that it can: every row with its final form, the order of the commits you would cut it into, and no unit written to be deleted.

Knowledge lines that most likely decide rows here (check each against the text, the list is the main session's pick, not a limit): parts 22 and 75/77 (the folders `domain/`, `use-cases/`, `controllers/`, `infra/`, `services/` for a class with I/O any use case may call; no `.service` suffix); 64, 67, 97 to 109, 115 (repositories return models, are free of the module's rules, a method per kind of statement, `<Model>Fields` on insert, generic signatures, no `<Name>Statement` and no `setColumns`, the order as an option, `<Models>Where`/`<Model>Where`); 130 and 134 (a folder per model in `domain/`; "the folder is looked at again at the `usage` module's step, where pure units join two aggregates"); 165 and 177 (the domain makes a value only where making it decides a rule); 180 (a helper with no rule is a `.util` beside its callers); 181 (`Schema.Natural`; `Nanousd`'s brand is the roadmap's); 212 (D19: a check only some callers need stays a composed unit); 230 (a per-stage setting read by `Config.flatMap` over its toggle with `Boolean.match`); 236 (a model is a union where its fields differ by its status or a fixed kind of its own; a named schema only where two fields share a whole rule); 239 (a status move of a record that is no union keeps its check).

## Paths

- The module: `application/supporting/usage/` (36 source files, 1,743 lines; its tests and e2e 2,167 lines), and `application/CLAUDE.md`, whose lines on "user's and usage's" `data/`, Stores and settings describe today's form and change with it.
- Its tables and relations: `kernel/data/` (the `llm_usages` and `llm_prices` tables); no table or column changes unless a rule forces one, and then it is a `Decisions:` data-model line.
- Its callers, found by `git grep -l "@app-template/application/usage"`: eight source files of `application/core/chat/` (`controllers/user-chat-controller.ts`, `infra/adapters/chat-assistant.llm.ts`, `services/chat-context-summariser.ts`, `services/run-limiter.ts`, the four use cases) and seven of its test files; `apps/api/api.layer.ts`, `apps/api/usage/usage.handler.ts`, `apps/rest-api/usage/usage-api.model.ts`, `apps/rest-api/chat/chat.http.ts`, `apps/api/__tests__/testing/api.test-layer.ts`, `apps/api/__tests__/usage/usage.handler.test.ts`, `apps/api/__tests__/chat/chat.handler.test.ts`, `apps/e2e/testing/stand.test-layer.ts`, `scripts/llm-price/refresh-llm-price.command.ts`.
- The entries: `application/package.json` (`exports`), `application/tsconfig.json`; the rule files' `paths:` globs that name `data/`, `services/` or the chat's folders (L1 added the chat's: `.claude/rules/data/*.md`, `tests/backend.md`, `principles/deployed-names.md`); `make review-rules PATHS=<a new path>` shows whether a moved file still loads its rules.
- The docs for people that name the module's units: `docs/knowledge/architecture.md`, `database.md`, `glossary.md`.
- The example of form: `application/core/chat/` as it stands; the Shape of the step that made it is in git, `git show 8edfe85088:docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md` (section L2), which also shows the layout a Shape of this lab takes.

## What the Shape holds

As your definition and `.claude/skills/lab/SKILL.md` › Every move, step 5, and `step.md` › `step` say: `Already there:` and `Decisions:` first (each rule the step departs from or changes with its cost; each `first of its kind` row and data-model row; each case of a kind never deferred: a security hole, a loss of stored data, an irreversible contract); a row per unit with its neighbour's `path:line`, its signatures in code; `Examples:` (one to three a rule, Given/When/Then, each naming the seam that tests it); `[N:ai] Assumed:` lines; at most three `[Q:ai]`; the commits you would cut the build into, in order; the visible check as commands; then `Unverified:`.

Three things the main session asks you to state plainly, as they size the step:

1. What stays as it is because a rule already holds there (so the build does not touch it), by folder.
2. An estimate of the changed lines, source and tests apart, and how you got it; if the module's change needs more than one Shape (rail 5 of the skill, or more questions than `step` allows), the steps you would divide it into as Map rows, and the Shape of the first alone.
3. Every place where today's `usage` already departs from a rule in a way a test or a user could see (a bug), apart from form: such a finding is a line of its own with its `path:line`, not folded into a row.

A library's name, option or behaviour is read at the pinned source (`repos/effect`, `repos/drizzle`, `repos/alchemy`; `library-facts-from-the-pinned-version`), a claim of fact names what showed it (`claim-only-what-was-seen`).

## Limits that bind you

Read-only in the tree: no edit, no commit, no push. A probe runs in a temp directory outside the working tree; a container you start yourself you remove. Nothing you did not create is destroyed, recreated or wiped: no `git clean`, `git reset --hard`, `git stash`, no `git checkout` or `git restore` over another author's work, no deletion of a branch (`chore/monorepo-setup` is kept), no `make reset`, `make app-start`, `alchemy` or a deploy, no command that removes or recreates a stage, a worktree, a container or a database you did not create. No secret or environment value printed or copied, not even part of one: never read `.env`; a file of secrets is read by key name alone; a search runs over tracked files (`git ls-files | xargs grep`, `git grep`), never a recursive one that reaches such a file. No call to the real Anthropic API. No edit of the permission lists.
