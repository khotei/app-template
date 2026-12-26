# The brief of L6's `shaper` for `user` with `identity`

The brief the main session gave the `shaper` (`opus high`) on 2026-12-23, on
`refactor/chat-domain-unions-L4` at `050acedc6e`, while the review of L4's draft ran (part 260),
kept so that a session which lost that agent can start it again with the same words. The limits
at its end are the ones every brief carries.

---

Draft the Shape of step L6 of the macro lab `docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md`, in the tree `/Users/v/lab/app-template` (branch `refactor/chat-domain-unions-L4`; other read-only agents are reading this tree now). You never edit the tree; your report is the Shape as Markdown.

## The goal

The Map's row L4 reads: "The other modules brought to the rules L3 wrote, the chat as their example, module by module (`usage`, then `user` with `identity`; what lies outside the modules is L5), each one unit of change by one agent, its commits split as it reads best · visible: `make review-rules BASE=main` over each module's files; `make check`". L4 itself holds `usage` alone; **this Shape, step L6, is for `user` with `identity`** (`application/generic/user/`, 7 source files and 145 lines, tests 239 lines; `application/generic/identity/`, 5 source files and 105 lines, tests 115 lines; counted by `git ls-files … | xargs cat | wc -l`), drawn as one step because `identity` reads `user`'s `UserStore`, so the two cannot change apart (rail 5 of `.claude/skills/lab/SKILL.md`: a step is at most one module with any module that cannot change apart from it). If you find they can change apart, say so and draw two Shapes' worth of Map rows, the first Shape alone. The code outside the modules (`kernel/`, `packages/`, `runtime/`, `apps/`, `scripts/`) is L5's, except the lines this change needs there (an import, a layer's composition, a handler's call, a rule file's `paths:` glob, a `package.json` export).

What "brought to the rules" means is not a list handed to you: it is what the rules and the `CLAUDE.md` files, as they stand in this tree, ask of the two modules' files, each clause read from its text (this is a pass that brings accepted code in line with the rules, so `tier-sets-how-a-rule-is-read` reads every clause from its text), with the chat module (`application/core/chat/`) as the example of the form the owner accepted. Existing behaviour is preserved: the routes, the stored data, the cookie and the user secret, the refusals, what each route serves. Where a rule's form would change behaviour or a stored or served contract, that is a `Decisions:` line, not a silent pick. Identity touches security (a user is an anonymous browser recognised by its user secret): a security hole, a loss of stored data or an irreversible contract is a case of a kind never deferred and is named in `Decisions:`.

## What runs beside you, and what it means for this draft

The step before this one, L4 (`usage`), is drafted and not yet built: its draft Shape is `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-draft.md` (its code as `research/l4/usage-draft.diff`, which applies to `c0d2d69c85`), and its Rules and Design review is running now, so the owner has settled none of it. The owner asked for this Shape to be drafted in parallel rather than after `usage` (request.md, part 260). So:

- Draw against the tree as it stands, and say for each row whether it depends on L4's draft landing first (most likely the lines of `application/CLAUDE.md`, `kernel/CLAUDE.md`, `docs/knowledge/*` and the glossary that today name "user and usage" together: L4's draft rewords them to name `user` alone, and this step then ends them). Name each such line once, with what it reads after L4's draft and what after this step. `usage` imports `user`'s domain entry (`git grep -n "@app-template/application/user" -- application/supporting`): say whether that entry's path or names change.
- Read L4's draft for the forms it took (the folders, the repositories over models, the settings, the questions it put to the owner), so the two modules do not end in two forms of one thing; where you would decide a shared question otherwise than that draft did, say so as an `Assumed:` line naming both.

## What the owner already decided (read these in `lab.md`, they bind the draft)

Read `lab.md`'s **Intent** (its No-gos bound L1 to L3; "Preserve existing policies and behavior" binds every step), all of **Knowledge**, and in **Later** the item that begins "For L4's Shapes" (its lines about `usage`, `user` and `identity`: `application/generic/user/data/user.repository.ts`'s insert answering nothing, the `Keyed` line, the where type that accepts a whole record) and every other `Later` line that names a file of `user` or `identity`. Then `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/rules-v2-changes.md`, the end, "For L4's open list".

The owner's words on how these steps run, verbatim: "L4 lets apply here, module by module. And do it as single unit change, mabye few. You could split on commits, But changes should be done as single agents change." (part 193) and "Do in a wayt to don't loose quality. Just don't need to change files commit by commit bacause it take too long time. Make max amount of changes where quality is maximum." (part 195). So one `implementer` will build this Shape whole, in green commits split by meaning; draw it so that it can: every row with its final form, the order of the commits you would cut it into, and no unit written to be deleted.

Knowledge lines that most likely decide rows here (check each against the text; the list is the main session's pick, not a limit): parts 22 and 75/77 (the folders `domain/`, `use-cases/`, `controllers/`, `infra/`, `services/` for a class with I/O any use case may call; no `.service` suffix); 64, 67, 97 to 109, 115 (repositories return models, are free of the module's rules, a method per kind of statement, `<Model>Fields` on insert, generic signatures, no `<Name>Statement` and no `setColumns`, the order as an option, `<Models>Where`/`<Model>Where`); 130 and 134 (a folder per model in `domain/`); 165 and 177 (the domain makes a value only where making it decides a rule); 180 (a helper with no rule is a `.util` beside its callers); 212 (D19: a check only some callers need stays a composed unit); 236 (a model is a union where its fields differ by its status or a fixed kind of its own; a named schema only where two fields share a whole rule); 239 (an insert may leave out a field the model gives a constructor default).

## Paths

- The modules: `application/generic/user/`, `application/generic/identity/`, and `application/CLAUDE.md` (120 of its 120 lines used), whose lines on "user's and usage's" `data/`, Stores and roles describe today's form and change with it.
- Their tables and relations: `kernel/data/` (the users table); no table or column changes unless a rule forces one, and then it is a `Decisions:` data-model line.
- Their callers: `git grep -l "@app-template/application/user"` and `git grep -l "@app-template/application/identity"` (the chat module, `usage`, `apps/api`, `apps/rest-api`, `apps/e2e`, the test layers).
- The entries: `application/package.json` (`exports`), `application/tsconfig.json`; the rule files' `paths:` globs that name `data/`, `services/` or a module's folders (`.claude/rules/data/*.md`, `tests/backend.md`, `principles/deployed-names.md`); `make review-rules PATHS=<a new path>` shows whether a moved file still loads its rules.
- The docs for people that name the modules' units: `docs/knowledge/architecture.md`, `database.md`, `glossary.md`, `roadmap.md`.
- The example of form: `application/core/chat/` as it stands; the Shape of the step that made it is in git, `git show 8edfe85088:docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md` (section L2), which also shows the layout a Shape of this lab takes.

## What the Shape holds

As your definition and `.claude/skills/lab/SKILL.md` › Every move, step 5, and `.claude/skills/lab/step.md` › `step` say: `Already there:` and `Decisions:` first (each rule the step departs from or changes with its cost; each `first of its kind` row and data-model row; each case of a kind never deferred); a row per unit with its neighbour's `path:line`, its signatures in code; `Examples:` (one to three a rule, Given/When/Then, each naming the seam that tests it); `[N:ai] Assumed:` lines; at most three `[Q:ai]`; the commits you would cut the build into, in order; the visible check as commands; then `Unverified:`.

Three things the main session asks you to state plainly, as they size the step:

1. What stays as it is because a rule already holds there (so the build does not touch it), by folder.
2. An estimate of the changed lines, source and tests apart, and how you got it.
3. Every place where today's `user` or `identity` already departs from a rule in a way a test or a user could see (a bug), apart from form: such a finding is a line of its own with its `path:line`, not folded into a row.

If you write the draft's code to check it, do it in a copy outside the tree (a `git archive` of `HEAD` into a fresh temp directory of your own, never the directory `/private/tmp/claude-501/s/081770698815/scratchpad/probe`, which holds L4's draft), say where it is, and end the report with a unified diff of it against `HEAD` or the command that prints one, so the main session can keep it.

A library's name, option or behaviour is read at the pinned source (`repos/effect`, `repos/drizzle`, `repos/alchemy`; `library-facts-from-the-pinned-version`), a claim of fact names what showed it (`claim-only-what-was-seen`).

## Limits that bind you

Read-only in the tree: no edit, no commit, no push, no `git switch`. A probe runs in a temp directory outside the working tree; a container you start yourself you remove. Nothing you did not create is destroyed, recreated or wiped: no `git clean`, `git reset --hard`, `git stash`, no `git checkout` or `git restore` over another author's work, no deletion of a branch (`chore/monorepo-setup` is kept), no `make reset`, `make app-start`, `alchemy` or a deploy, no command that removes or recreates a stage, a worktree, a container or a database you did not create. No secret or environment value printed or copied, not even part of one: never read `.env`; a file of secrets is read by key name alone; a search runs over tracked files (`git ls-files | xargs grep`, `git grep`), never a recursive one that reaches such a file. No call to the real Anthropic API. No edit of the permission lists.
