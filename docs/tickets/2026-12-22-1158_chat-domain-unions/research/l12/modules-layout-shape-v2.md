The second draft: `usage`, `user` and `identity` moved into the folders the chat has, as L1 moved the chat, and the price refresh named as a use case. Drawn over L13's tree (`1356ea0752` with the six instruction diffs; L13's branch at `84b5f96a1f` holds the same files, `docs/tickets/` and `repos/` aside). Files: the whole as [modules-layout-shape-v2.diff](modules-layout-shape-v2.diff) (48 files, 29 renames, +241 −278), the same by commit with each commit's message under [v2-commits/](v2-commits/), the runs under [v2-runs/](v2-runs/). All rows are still to build.

**What changed since v1**

- **Both questions are answered yes** (`request.md`, part 414): no question is open, and the two options are now commits 3 and 4.
- **Each commit carries its own lines of `application/CLAUDE.md`** (R1, D3), drawn over L13. The file goes 114, 110, 104, 104 lines.
- **Commit 3 has one form**, with the four dead `paths:` filters, 16 files (R2).
- **A fourth commit renames `LlmPriceRefresher` to `RefreshLlmPriceUseCase`** with its three files (R3, D1), and cuts the `Refresher` role from `application/CLAUDE.md` and the glossary alike (R4, D2).
- **Commit 2 corrects the docs that place a module's `adapters/` at its root** (D4): `architecture.md:41`, `:61`, `glossary.md:314`, and the same word at `ai.md:5`, `glossary.md:483`, `:489`, `:491`.
- **Redrawn over L7**: its lines of `roadmap.md` and its form of `refresh-llm-price.command.ts`.
- **The `Assumed:` lines stand under the Rules pass's tags**, and what L9 and the chat's fix meet was merged and run, not read.

`Already there:`

- `domain/` of the three modules has the chat's form, a folder per model: no file of it moves. `user` has `use-cases/` since L6.
- The entries `./usage`, `./user`, `./identity`, their `/domain` and `./usage/testing` (`application/package.json:15-25`) and the aliases `#usage/*`, `#user/*`, `#identity/*` (`:6-12`) point at roots that stay. No manifest, `tsconfig`, app, `runtime/` or kernel file changes.
- The rules already load on `application/*/*/infra/data/**`, `use-cases/**` and `controllers/**` (L1).

`Decisions:` what is picked, its cost, what settles it.

1. **Four rule files each lose the filter `application/*/*/data/**`, in the commit that moves `user`, the last `data/`.** The owner's yes. Before that commit the filters still load the four on `user`'s repository; after it they match no file and `make doc-lint` refuses them (seen: exit 1, four `unmatched-filter`, `v2-runs/commit-3-without-its-filters.txt`). Cost: a `data/` folder made at a module's root later loads none of `data/models.md`, `data/repositories.md`, `data/tables.md`, `tests/backend.md`; L1 paid the same for `queues/`. `toolkit-replays-on-the-owners-word` asks him about replays, which he declined after L1.
2. **The instruction lines are cut by module.** Commit 1 takes `identity` out of the lines on the older layout, commit 2 `usage` with the line on settings, commit 3 the lines themselves, so no commit leaves the file ordering a new file into a folder that is gone (`one-change-per-commit`). Cost: `user`'s and `usage`'s lines are worded twice on the way.
3. **The refresh goes to `use-cases/` in commit 2 and takes its name in commit 4.** It is the one unit of the three modules that runs a command (`make llm-prices`): two reads, a diff and two writes in a transaction it opens, which `command-runs-in-its-use-case` (strict) gives to a use case. The name is the owner's yes: `RefreshLlmPriceUseCase`, as the other five are `<Verb><Object>UseCase`. Two commits keep the move a pure move. Cost: between them `use-cases/` holds one file with an agent's name.
4. **`IdentityAuthenticator` stays a service, in `services/`.** Its `recognise` runs the command of `POST /identity`, the departure L6 recorded (its Decision 9). It holds a read (`authenticate`) beside that command, so moving the file would not end the departure; splitting the class would, and that is not this step.
5. **No `controllers/` in the three modules.** `one-unit-per-actor-and-aggregate` asks for an actor's unit on an aggregate, two kinds of record or more under one root. `usage` appends each row alone, a credential is part of its user's record, `identity` stores nothing. An actor's reads are served by `UserLlmUsageCalculator.getCurrent` and `IdentityAuthenticator`; a controller would only pass the call on.
6. **Three files change their indentation.** Their keys grow shorter, so `bun fmt` joins the lines around the class body: `llm-usage-global-budget-limiter.ts`, `llm-usage-period-calculator.ts`, `user-llm-usage-calculator.ts`. Git sees them as renames only at `-M40%` (45 to 49 % alike), which commit 2's message says. Imports, keys and white space aside, all 36 `.ts` files of `application/` in commits 1 to 3 are the same text (`v2-runs/same-bodies.txt`).

`[N:ai] Assumed:` each choice made for the owner, by the Rules pass's tag.

*Decided by a rule:*

- `[N:ai] Assumed:` **does `.service` leave these modules entirely?** (a) yes, 8 files and their tests; (b) no. Pick: (a), the chat's folders name the kind and `name-carries-its-role` lets a folder give no suffix. The suffix stays in the root's closed list: three files of `scripts/` use it.
- `[N:ai] Assumed:` **do `services/facade/` and the folders inside `services/` go?** (a) `services/` is flat, 7 files; (b) `facade/` stays as the mark of what the entry exports. Pick: (a), as the chat's; the entry's own lines say what is exported. The glossary's entry **Facade** goes with the folder.
- `[N:ai] Assumed:` **where does the refresh go?** (a) `use-cases/`; (b) `services/`, against the strict clause of Decision 3. Pick: (a).
- `[N:ai] Assumed:` **where do the two settings go?** (a) `infra/settings/`; (b) beside their readers in `services/`. Pick: (a), as `UserRunLimit`; `UserLlmUsageLimit` has two readers. At the new path `data/models.md`, `data/repositories.md` and `data/tables.md` no longer load on them, as they do not on the chat's settings; the other 27 moved files load the same rules (`v2-runs/rules-by-path.txt`).
- `[N:ai] Assumed:` **does `usage` get a `CLAUDE.md`?** (a) no; (b) one like the chat's. Pick: (a): the move makes no fact true of `usage` alone, and `one-home-per-requirement` keeps the rest in `application/CLAUDE.md`.

*Open, a matter of taste:*

- `[N:ai] Assumed:` **how is it cut?** (a) a commit a module, `user` last, then the rename; (b) one commit, as L1. Pick: (a), each green alone.

*New in v2, not yet judged by the Rules pass:*

- `[N:ai] Assumed:` **do the stale `queues/` and the assistant's `adapters/` ride along in commit 2?** (a) yes: `ai.md:5`, `glossary.md:483`, `:491` and the `queues/` half of the three lines of D4; (b) a `Later` line each. Pick: (a). They were stale since L1, but it is the same word, in lines the commit edits or beside them. The README's images need a layout of their own and stay in the roadmap.
- `[N:ai] Assumed:` **what are the renamed unit's locals called?** (a) `refreshes` in the two test files, where they were `refresher`, and L7's `prices` left in the script; (b) `refreshes` in all three. Pick: (a): the chat's tests name a use case's local by its verb (`asks`, `replies`, `titles`), and `prices` says nothing false.

**Units: from → to.** Paths under the module's folder; the neighbour under `application/core/chat/`, lines as on L13's tree.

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

`application/supporting/usage/` (commit 4)

| From | To | Neighbour |
|---|---|---|
| `use-cases/llm-price-refresher.use-case.ts`, `LlmPriceRefresher` | `use-cases/refresh-llm-price.use-case.ts`, `RefreshLlmPriceUseCase` | `use-cases/title-chat.use-case.ts:24`, `use-cases/retry-message.use-case.ts:24` |
| its test and its e2e test | `__tests__/use-cases/refresh-llm-price.use-case.test.ts`, `__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts` | `__tests__/use-cases/title-chat.use-case.test.ts:21` |
| `llmPriceRefresherOver` in both; `LlmPriceRefresherProcess` in `scripts/llm-price/refresh-llm-price.command.ts:25` | `refreshLlmPriceUseCaseOver`; `RefreshLlmPriceProcess` | the names they had |

```ts
// use-cases/refresh-llm-price.use-case.ts, its answer and its method as they were
export class RefreshLlmPriceUseCase extends Context.Service<
  RefreshLlmPriceUseCase,
  { readonly refresh: () => Effect.Effect<LlmPriceRefresh> }
>()('@app-template/application/supporting/usage/use-cases/RefreshLlmPriceUseCase', { … })
```

They stay: each `domain/` with its tests, each `index.ts` (its `from`s change, in `usage` one name too), `__tests__/testing/`, `user`'s `use-cases/`. No signature changes and no unit is added, so `behaviour-only-as-asked` has nothing to state.

**What names a moved path or the old name**

| What | Seen | Edit |
|---|---|---|
| imports inside the three modules | `#usage/…`, `#user/…`, `#identity/…` | with the file |
| imports from other parts | none names a file behind an entry; `scripts/llm-price/refresh-llm-price.command.ts` alone takes the refresh | commit 4 |
| `exports`, `imports`, `tsconfig`, vitest's globs | roots alone | none |
| the lint's one zone (`apps/web` from `packages`) | a probe import refused after the move (`v2-runs/probes.txt`) | none; it names no moved folder |
| service keys | 14 of the tree's 50 change; none twice; each spells its file's folder (`v2-runs/keys-and-spans.txt`) | with the file |
| span names | 103 literals, the same through commit 3; commit 4 changes one | commit 4 |
| `application/CLAUDE.md`, four rules' `paths:` | the lines on the older layout, on settings, the `Refresher` role | commits 1 to 4 |
| `docs/knowledge/` | `ai.md`, `architecture.md`, `database.md`, `glossary.md`, `roadmap.md`, `tooling.md` | in the commit of the module; two anchors of `roadmap.md` move by the lines the formatter joined, and each anchor names the text it named (`v2-runs/anchors.txt`; one differs by the service key alone) |
| `README.md`, `.misc/`, `.env.example`, `Makefile`, `kernel/CLAUDE.md`, the root `CLAUDE.md` | no older path of these modules, no old name | none |

After commit 4 `git grep -iE 'refresher'` and a grep of the older paths print nothing outside `docs/tickets/` and `repos/`.

**What a user, an operator or a deployed stage can see.** A user: nothing; `apps/rest-api/openapi.json` is untouched, its snapshot test passes and the api client check exits 0. The database, the queues, the settings' variable names and the Lambdas' entries: nothing; no file of `kernel/`, `apps/`, `runtime/` or `.env.example` changes. An operator:

- **`make llm-prices`** keeps its command and its lines (`created …`, `updated …`, `unchanged`). Its span is `RefreshLlmPriceUseCase.refresh`, no more `LlmPriceRefresher.refresh`, so the stack a defect prints names it so (`at RefreshLlmPriceUseCase.refresh (…)`, seen on a doubled refresh, `v2-runs/span-in-a-defect.txt`). No code of ours exports the scripts' spans, so no trace holds the old name.
- **A service nobody provided** prints its new key (`repos/effect/packages/effect/src/Context.ts:1243`). No other file holds a key as text.
- **A deploy** sees new code in the Lambdas' bundles, as with any commit.

**Examples**

- Seam `make review-rules`. Given a repository at `application/supporting/usage/infra/data/`, When its rules are listed, Then the three files of `data/` and `tests/backend.md` are among them, as at the old path.
- Seam `make typecheck`. Given an app that imports `@app-template/application/usage/use-cases/refresh-llm-price.use-case`, or `LlmPriceRefresher` from the entry, When it is checked, Then TS2882 refuses the first and TS2305 the second (`v2-runs/probes.txt`).
- Seam `make doc-lint`. Given `user`'s `data/` moved and the four filters kept, When it runs, Then it exits 1 naming the four.
- Seam `RefreshLlmPriceUseCase.refresh`. Its unit and e2e cases, their titles and assertions unchanged.

**Visible check**

```
make check      # exit 0: unit 92 files and 602 cases, e2e 22 files, as before the step
git diff -M40% --name-status <L13's merge> HEAD -- application | grep -c '^R'      # 29
git grep -nE '(usage|user|identity)/(services/facade|data|adapters)\b|services/(facade|llm-usage-period)/|[Rr]efresher' -- ':!docs/tickets' ':!repos'
                # nothing
```

The counts are those of L13's tree; the chat's fix, merged first, adds its own.

**Commits.** Each was checked alone: type check, lint, format, unit tests (92 files, 602 cases), doc lint, the api client check, all exit 0 (`v2-runs/commit-<n>-checks.txt`; L13's tree the same, `base-checks.txt`). The four apply in turn over a fresh copy and give the whole diff's tree (`v2-runs/apply-check.txt`). The ids shift if the round that writes this Shape takes `L12.1`.

1. `:recycle: refactor(chat-domain-unions): L12.1 Move identity into the chat's layout` (5 files, +12 −12)
2. `:recycle: refactor(chat-domain-unions): L12.2 Move usage into the chat's layout` (31 files, +156 −183)
3. `:recycle: refactor(chat-domain-unions): L12.3 Move user into the chat's layout` (16 files, +23 −42)
4. `:recycle: refactor(chat-domain-unions): L12.4 Name the price refresh as a use case` (9 files, +71 −62)

Reading order of each: the module's `index.ts`, the moved sources, their tests, the instructions, the docs. If the base has moved, `v2-runs/build.sh` makes the four again in a copy and stops where a replaced text no longer stands; it commits past the hooks, so it is never run in a worktree.

**What runs beside this step** (lines as on L13's tree)

- **The chat's fix (`L11.7` on), which lands first.** It shares three docs and no code: `database.md` (this step's `:21`, `:165`), `glossary.md` (`:314`, `:328-340`, `:483-491`), `roadmap.md` (`:862-1107`). Its second draft and these four commits merge with no conflict, and the six checks exit 0 on the merge, 93 files and 603 cases (`v2-runs/merge-l11-fix.txt`). A later draft of it was not tried.
- **L9 (`kernel/`, `runtime/`), which merges after.** Its fourth draft over L7 meets two conflicts, both in rows of `docs/knowledge/architecture.md` (`v2-runs/merge-l9.txt`):
  - `:89-90`, the import table: L9 cuts "and the relations" from the first row, this step names `infra/` in both. Take both edits.
  - `:331-333`: L9 rewrites the row of the tables, this step the paths in the rows above and below. Take L9's middle row and this step's two others.

  `user.repository.e2e.ts` merges by itself: git follows the rename and L9's import and assertion land at `__e2e__/infra/data/`. So resolved, the six checks exit 0, 93 files and 606 cases.
- **A fix of `packages/` (`L8.12` on).** No file shared: this step touches none of `packages/`.
- **A later fix of `usage`** (`UserLlmUsageState.build`, `llm-usage-global-budget.model.ts`): both files stay, but their callers are two of the three re-indented files. Drawn at the old paths it meets modify/delete conflicts, so it is drawn after this step.

**For `Later`**

- `lab.md:8554` lists `RefreshLlmPriceUseCase` among "names with a doubt no proposal ends", whose end is "one list he answers name by name". Neither that line nor `research/names/` gives a reason for this name; the owner's yes of part 414 answers it, so the name leaves the list.
- `lab.md:1191`, `:2219`: the older layout kept; both end with this step.
- The Map's row of L12 says "class names … kept", which held until part 414; it takes the rename.
- `docs/knowledge/roadmap.md:1011`, `:1119`: anchors to `application/core/chat/__tests__/adapters/`, a folder L1 moved.
- `application/generic/identity/services/identity-authenticator.ts`, `recognise`: a command in a service (L6's Decision 9).
- `roadmap.md:1066` stays open under the new name: `RefreshLlmPriceUseCase.layer` closes its page client.

**Unverified:**

- The integration and system tests did not run: the 22 e2e files pass the type check and the lint alone. The four that move, and `register-user.use-case.e2e.ts`, whose import changes, talk to Postgres.
- `make llm-prices` did not run; the printed stack was seen on a doubled refresh.
- No deploy or plan ran, so "nothing but the Lambdas' code" is read from the diff.
- `migration-check`, `link-check` and `sh-lint` of `make check` did not run. No table, migration or shell script changes; the glossary's entry that goes is linked by no `#` anchor I found.
- L10's drafts were not merged with this one. v1 met `architecture.md` and `roadmap.md` in common with them.
