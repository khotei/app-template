The first draft: `usage`, `user` and `identity` moved into the folders the chat has, as L1 moved the chat. Drawn over `8db0a381b7`. Files: the code and docs as [modules-layout-shape-v1.diff](modules-layout-shape-v1.diff) (41 files, 29 renames, +156 −187), the same cut by commit under [v1-commits/](v1-commits/), the rules' `paths:` as [modules-layout-rule-globs-v1.diff](modules-layout-rule-globs-v1.diff) (4 files, −4) and `application/CLAUDE.md` as [modules-layout-instructions-v1.diff](modules-layout-instructions-v1.diff), neither landed; the rename of question 2 as [option-refresh-use-case-name-v1.diff](option-refresh-use-case-name-v1.diff); the runs under [v1-runs/](v1-runs/). All rows are still to build.

`Already there:`

- `domain/` of the three modules has the chat's form, a folder per model: no file of it moves. `user` has `use-cases/` since L6.
- The entries: `./usage`, `./user`, `./identity`, their `/domain` and `./usage/testing` (`application/package.json:15-25`) and the aliases `#usage/*`, `#user/*`, `#identity/*` (`:6-12`) point at roots that stay. No manifest, `tsconfig`, app, script, `runtime/` or kernel file changes.
- The rules already load on `application/*/*/infra/data/**`, `use-cases/**` and `controllers/**` (L1).

`Decisions:` what is picked, its cost, what settles it.

1. **Four rule files each lose the filter `application/*/*/data/**`, in the commit that moves the last `data/` folder.** After it the filter matches no file and `make doc-lint` refuses it (seen: exit 1, four `unmatched-filter`, `v1-runs/commit-3-checks-without-globs.txt`), so commit 3 cannot be green without this edit of `data/models.md`, `data/repositories.md`, `data/tables.md` and `tests/backend.md`. Cost: a `data/` folder made at a module's root later loads none of the four; L1 paid the same for `queues/`. Instruction edits land on the owner's word: question 1, and `toolkit-replays-on-the-owners-word` then asks him about the replays, which he declined after L1. `user` goes last, so commits 1 and 2 do not wait for it.
2. **`application/CLAUDE.md` loses its lines on the older layout** (`:16-19`, `:26-28`, and a part of `:29` and `:75`, as they stand today). Until it lands, the file tells an agent to add a `.service` file to a folder that is gone. The diff applies after the three that already wait: L11's `domain-acts-rules-v5.diff`, L4's `usage-rules-v12.diff`, L6's `user-identity-rules-v7.diff` (seen, `v1-runs/apply-check.txt`). The file goes to 104 lines.
3. **`LlmPriceRefresher` goes to `use-cases/`, its class name kept,** as L1 moved `ChatMessager` to `chat-messager.use-case.ts`. It is the one unit of the three modules that runs a command (`make llm-prices`): it orders two reads, a diff and two writes and opens their transaction, which `command-runs-in-its-use-case` (strict) gives to a use case. The use case's name is that rule's form clause, so the name stays here. Cost: `application/CLAUDE.md` lists `Refresher` among the service roles and names a use case's file `<verb>-<object>`, and this file is neither until question 2 is answered.
4. **`IdentityAuthenticator` stays a service, in `services/`.** Its `recognise` runs the command of `POST /identity`, so it keeps the departure L6 recorded (its Decision 9). It holds a read (`authenticate`) beside that command, so moving the file would not end the departure; splitting the class would, and that is not this step.
5. **No `controllers/` in the three modules.** `one-unit-per-actor-and-aggregate` asks for an actor's unit on an aggregate, two kinds of record or more under one root. `usage` appends each row alone, a credential is part of its user's record, `identity` stores nothing.
6. **Three files change their indentation.** Their keys grow shorter, so `bun fmt` joins the lines around the class body: `llm-usage-global-budget-limiter.ts`, `llm-usage-period-calculator.ts`, `user-llm-usage-calculator.ts`. Git sees them as renames only at `-M40%` (45 to 49 % alike). Imports, key and white space aside, all 36 files of `application/` are the same text (`v1-runs/same-bodies.txt`).

`[N:ai] Assumed:` each choice made for the owner.

- `[N:ai] Assumed:` **does `.service` leave these modules entirely?** (a) yes, 8 files and their tests; (b) no. Pick: (a), the chat's folders name the kind and `name-carries-its-role` lets a folder give no suffix. The suffix stays in the root's closed list: three files of `scripts/` use it.
- `[N:ai] Assumed:` **do `services/facade/` and the folders inside `services/` go?** (a) `services/` is flat, 7 files; (b) `facade/` stays as the mark of what the entry exports. Pick: (a), as the chat's; the entry's own lines say what is exported. The glossary's entry **Facade** goes with the folder.
- `[N:ai] Assumed:` **where does the refresher go?** (a) `use-cases/`, name kept, 3 files; (b) `use-cases/` and renamed, 8 files edited on top of the move; (c) `services/llm-price-refresher.ts`, 3 files, against the strict clause above. Pick: (a); (b) is question 2.
- `[N:ai] Assumed:` **where do the two settings go?** (a) `infra/settings/`; (b) beside their readers in `services/`. Pick: (a), as `UserRunLimit`; `UserLlmUsageLimit` has two readers. At the new path `data/models.md`, `data/repositories.md` and `data/tables.md` no longer load on them, as they do not on the chat's settings (`v1-runs/rules-by-path.txt`; every other moved file loads the same rules).
- `[N:ai] Assumed:` **does `usage` get a `CLAUDE.md`?** (a) no; (b) one like the chat's. Pick: (a). The chat's holds what is true of its assistant alone; the move makes no such fact for `usage`, and `one-home-per-requirement` keeps the rest in `application/CLAUDE.md`.
- `[N:ai] Assumed:` **how is it cut?** (a) a commit a module, `user` last; (b) one commit, as L1. Pick: (a), each green alone, and only the last waits for question 1.

**Questions**

1. `[Q:ai]` The four dead filters go in commit 3, and `application/CLAUDE.md` takes its new lines once the three waiting diffs land. I recommend yes: without the first, commit 3 is red. Do we do it?
2. `[Q:ai]` `LlmPriceRefresher` becomes `RefreshLlmPriceUseCase` in `refresh-llm-price.use-case.ts`, a fourth commit. I recommend yes: every other use case is `<Verb><Object>UseCase`, and L4 drew this name up to its ninth draft. Cost: 8 files, +57 −49 (`scripts/llm-price/refresh-llm-price.command.ts` among them, which L7 edits too); the span `LlmPriceRefresher.refresh` takes the new name in traces; `Refresher` leaves the closed list of roles in `application/CLAUDE.md` and the glossary. Do we rename it?

**Units: from → to.** Paths under the module's folder; the neighbour under `application/core/chat/`.

`application/generic/identity/` (commit 1)

| From | To | Neighbour |
|---|---|---|
| `services/facade/identity-authenticator.service.ts` | `services/identity-authenticator.ts` | `services/run-limiter.ts:17` |
| `__tests__/services/facade/identity-authenticator.service.test.ts` | `__tests__/services/identity-authenticator.test.ts` | `__tests__/services/run-limiter.test.ts:71` |

`application/supporting/usage/` (commit 2)

| From | To | Neighbour |
|---|---|---|
| `adapters/llm-price-page.client.ts` | `infra/adapters/llm-price-page.client.ts` | `infra/adapters/chat-assistant.llm.ts:105` |
| `data/llm-price.repository.ts`, `data/llm-usage.repository.ts` | `infra/data/…`, the same names | `infra/data/chat.repository.ts:35` |
| `services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.ts` | `infra/settings/llm-usage-global-budget.ts` | `infra/settings/user-run-limit.ts:8` |
| `services/facade/user-llm-usage-calculator/user-llm-usage-limit.ts` | `infra/settings/user-llm-usage-limit.ts` | the same |
| `services/facade/llm-price-refresher.service.ts` | `use-cases/llm-price-refresher.use-case.ts` | `use-cases/title-chat.use-case.ts:24`, which reads its adapter from `infra/adapters/` too (`:13`) |
| `services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.ts` | `services/llm-usage-global-budget-limiter.ts` | `services/run-limiter.ts:17` |
| `services/facade/user-llm-usage-limiter.service.ts` | `services/user-llm-usage-limiter.ts` | the same |
| `services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts` | `services/user-llm-usage-calculator.ts` | `services/chat-context-reader.ts:24` |
| `services/llm-usage-period/llm-usage-period-calculator.service.ts` | `services/llm-usage-period-calculator.ts` | the same |
| `services/facade/user-llm-usage-meter.service.ts` | `services/user-llm-usage-meter.ts` | `services/chat-context-summariser.ts:17` |
| the test of each, under `__tests__/` | the same path as its source, `.test.ts`: `infra/adapters/`, `infra/settings/`, `services/`, `use-cases/` | `__tests__/infra/settings/user-run-limit.test.ts:6`, `__tests__/use-cases/title-chat.use-case.test.ts:21` |
| `__e2e__/data/llm-price.repository.e2e.ts`, `…/llm-usage.repository.e2e.ts` | `__e2e__/infra/data/…` | `__e2e__/infra/data/chat.repository.e2e.ts:78` |
| `__e2e__/services/facade/llm-price-refresher.service.e2e.ts` | `__e2e__/use-cases/llm-price-refresher.use-case.e2e.ts` | `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts:27` |

`application/generic/user/` (commit 3)

| From | To | Neighbour |
|---|---|---|
| `data/user.repository.ts` | `infra/data/user.repository.ts` | `infra/data/chat.repository.ts:35` |
| `services/facade/user-reader.service.ts` | `services/user-reader.ts` | `services/chat-context-reader.ts:24` |
| `__tests__/services/facade/user-reader.service.test.ts` | `__tests__/services/user-reader.test.ts` | `__tests__/services/run-limiter.test.ts:71` |
| `__e2e__/data/user.repository.e2e.ts` | `__e2e__/infra/data/user.repository.e2e.ts` | `__e2e__/infra/data/chat.repository.e2e.ts:78` |

They stay: each `domain/` with its tests, each `index.ts` (its `from`s change), `__tests__/testing/`, `user`'s `use-cases/`. No signature changes, no class is renamed, no unit is added: `behaviour-only-as-asked` has nothing to state.

**What names a moved path**

| What | Seen | Edit |
|---|---|---|
| imports inside the three modules | `#usage/…`, `#user/…`, `#identity/…` | 29 renames and 7 files that stay |
| imports from other parts | none names a file behind an entry | none |
| `exports`, `imports`, `tsconfig`, vitest's globs | roots alone | none |
| the lint's one zone (`apps/web` from `packages`) | a probe import refused after the move | none; it names no moved folder |
| service keys | 14 of the tree's 50 change; none twice; each spells its file's folder (`v1-runs/keys.txt`) | with the file |
| span names | 21 before and after, the same; none holds a path | none |
| `docs/knowledge/` | `architecture.md`, `database.md`, `glossary.md`, `tooling.md`, `roadmap.md` | in the commit of the module; two roadmap anchors move by the lines the formatter joined |
| `README.md`, `.misc/readme/`, `.env.example`, `kernel/CLAUDE.md`, the root `CLAUDE.md` | no older path of these modules | none |

**What a user, an operator or a deployed stage can see.** A user: nothing; `apps/rest-api/openapi.json` is untouched, its snapshot test passes and the api client check exits 0. The database, the queues, the settings' variable names and the Lambdas' entries: nothing; no file of `kernel/data/`, `apps/queues/`, `.env.example` or `runtime/` changes. The 14 keys live in the process's memory: no other file of the tree holds one as text, and none is in a message, a row or a manifest. Two traces remain for an operator: a deploy sees new code in the Lambdas' bundles, as with any commit, and the defect of a service nobody provided prints the new key (`repos/effect/packages/effect/src/Context.ts:1243`).

**Examples**

- Seam `make review-rules`. Given a repository at `application/supporting/usage/infra/data/`, When its rules are listed, Then the three files of `data/` and `tests/backend.md` are among them, as at the old path.
- Seam `make typecheck`. Given an app that imports `@app-template/application/usage/services/user-llm-usage-meter`, When it is checked, Then TS2882 refuses it (seen for a file of each module, `v1-runs/probes.txt`).
- Seam `make doc-lint`. Given `user`'s `data/` moved and the four filters kept, When it runs, Then it exits 1 naming the four.

**Visible check**

```
make check      # exit 0: unit 91 files and 570 cases, e2e 22 files, as at 8db0a381b7
git diff -M40% --name-status 8db0a381b7 HEAD -- application | grep -c '^R'      # 29
git grep -nE '(usage|user|identity)/(services/facade|data|adapters)\b|services/(facade|llm-usage-period)/' -- ':!docs/tickets' ':!repos'
                # nothing once application/CLAUDE.md has its new lines; its two lines until then
```

**Commits.** Each was checked alone in a clean copy: type check, lint, format, unit tests, doc lint, the api client check, all exit 0 (`v1-runs/commit-<n>-checks.txt`). The ids start at `L12.1`; they shift if the round that writes this Shape takes it.

1. `:recycle: refactor(chat-domain-unions): L12.1 Move identity into the chat's layout` (4 files, +7 −7)
2. `:recycle: refactor(chat-domain-unions): L12.2 Move usage into the chat's layout` (28 files, +137 −159)
3. `:recycle: refactor(chat-domain-unions): L12.3 Move user into the chat's layout` (11 files, +19 −28; with the four filters, 15 files)
4. On a yes to question 2, `:recycle: refactor(chat-domain-unions): L12.4 Name the price refresh as a use case` (8 files, +57 −49). Its message names the span that changes.

Reading order of each: the module's `index.ts`, the moved sources, their tests, the docs.

**What the other open steps meet** (`v1-runs/other-steps.txt`, `v1-runs/merge-over-the-move.txt`)

- **A fix of `usage` (`UserLlmUsageState.build`, `llm-usage-global-budget.model.ts`)**: both files stay. Its callers move: `user-llm-usage-calculator` and `llm-usage-global-budget-limiter` are two of the three re-indented files. A fix that edits one at its old path meets a modify/delete conflict on the merge, and a content conflict even with `-X find-renames=40%`. So one lands before the other is started; the move first is cheaper, as it is made again by one script (`v1-runs/move.sh`).
- **L9** (`kernel/`, `runtime/`) and **L10** (`apps/`): no shared source file. Shared docs: `architecture.md` with both, `database.md` and `tooling.md` with L9, `roadmap.md` with both. Their drafts fail on the same hunks before and after the move, so it adds none.
- **L7** (`scripts/`): no shared source file, unless question 2 is a yes, which edits `refresh-llm-price.command.ts`, a file L7 edits too. The move changes `tooling.md:107-108`, beside a hunk of L7's.
- **`L11.7`** (the chat): no shared file under `application/`; `application/package.json` is untouched.

**For `Later`** (lines as at `8db0a381b7`)

- `docs/knowledge/roadmap.md:1013`, `:1121`: anchors to `application/core/chat/__tests__/adapters/`, a folder L1 moved.
- `docs/knowledge/ai.md:5`: the assistant "in its `adapters/`", which is `infra/adapters/` since L1.
- `docs/knowledge/architecture.md:41`, `:61` and `glossary.md:314`, `:489`: a module's `queues/` and `adapters/` with no `infra/`; `roadmap.md:1000` holds the same for the README's images.
- `application/generic/identity/services/identity-authenticator.ts`, `recognise`: a command in a service (L6's Decision 9).
- `lab.md:1205` and `:2233` end with this step.

**Unverified:**

- The integration and system tests did not run: the 22 e2e files pass the type check and the lint alone. The four that moved, and `register-user.use-case.e2e.ts`, whose import changes, talk to Postgres.
- No deploy or plan ran, so "nothing but the Lambdas' code" is read from the diff, not seen.
- `migration-check`, `link-check` and `sh-lint` of `make check` did not run. No table, migration or shell script changes; the glossary's entry that goes is linked by no `#` anchor I found.
