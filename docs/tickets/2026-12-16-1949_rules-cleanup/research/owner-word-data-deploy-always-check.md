# Check of the owner's-word trace: data-and-deploy and always

Lab `rules-cleanup`, step L1, 2026-12-17. Tree `/Users/v/lab/app-template`, branch
`docs/rules-cleanup` at `6f2dcb76a8`, read-only. I checked
`scratchpad/audit/owner-word-data-deploy-always.md` (7 rows, 16 rules). I read both draft files
whole, today's `drizzle/{repositories,where,entities,models,row-codec}.md`,
`alchemy/alchemy.md`, `workflow/tooling.md` and `design/rule-conflicts.md`, every `[D]` of
`docs/tickets/*/lab.md` (grepped for cascade, delete action, price, migration, where), the
memory folder, `stops.md` and `decisions.md` (grepped for cascade, FieldOnly, constructor
default). I reran each count and read the library sources at the pins (effect 4.2.1,
`repos/effect/packages/effect/package.json`; alchemy 2.0.0-beta.88,
`repos/alchemy/packages/alchemy/package.json`).

## Answer

Five of the seven rows stand. Rows 1, 4 and 6 stand as written; rows 2 and 5 stand with added
evidence. I changed two outcomes. Row 3 goes from "owner decides" to "keep the draft clause",
because the owner's dated `[D]`s already chose the behaviour. Row 7 goes from "owner decides" to
"keep the draft clause", because the owner's `[D]`s settle both halves and no code beats a rule
there. I added two rows the tracer missed (8 and 9). Every count reproduced.

## Table (corrected)

| # | rule | clause (draft) | replaced (today) | tier | origin | with / against | outcome |
|---|---|---|---|---|---|---|---|
| 1 | invariant-held-by-the-database | "where nothing the system runs … deletes the parent, a child that no total sums may keep a foreign key with no delete action" | repositories.md:78 `filter-in-the-where` "a relation in the database (`ON DELETE CASCADE`)" | strict | agent | 5 / 1 | restore the rule, change the code |
| 2 | repository-question-is-a-where | "a table whose rows belong to no user and do not grow with use (a catalogue …) may be read whole by a select-many that takes no where" | where.md:16 "its key required (`Keyed`)"; repositories.md:38 "one method per verb over a `where`" | strict | agent | 3 / 1 | restore the rule, change the code |
| 3 | repository-question-is-a-where | "or, for a read over every user's records, the bound that narrows it (a lower time)" | where.md:16 "its key required (`Keyed`)" | strict | agent (the owner's later `[D]`s give the draft's side) | 9 / 1 | **keep the draft clause** (was: owner decides) |
| 4 | effect-model-variants | "`Model.FieldOnly(['select'])`, with a constructor default where a record is ever built without it" | models.md `record-of-another-table` "defaulted so a new record builds without it" | strict | agent (library verified: it asks for no default) | 2 / 1 | add an Applicability |
| 5 | implied-value-is-stored | "a total a query answers over many records for a window it is given … is a read model" | entities.md:34-36 `implied-value-is-a-stored-column` | form | agent (the owner's later `[D]` gives the draft's side) | 0 / 1 | keep the draft clause |
| 6 | alchemy-stack-value-not-read-at-plan | "A value the code chose, which the stack only passes into the function's environment … is no such value." | tooling.md:17-19 "never a `Config` of a value the stack owns" | strict | agent | 0 / 1 | add an Applicability |
| 7 | two-rules-pull-apart | "in code the change adds, the side a neighbour of the same kind already takes, or either side where no neighbour takes one" | rule-conflicts.md:12 "when neither does, leave the code" | form side of a split rule | owner | n/a | **keep the draft clause** (was: owner decides) |
| 8 (new) | invariant-held-by-the-database | "unless the column's type already refuses what the model refuses, or the values allowed must grow without a migration" | entities.md:29 `table-holds-what-two-writers-could-break` "a checked value → a `check` no stricter than the brand" | strict | agent | 16 / 2 | owner decides |
| 9 (new) | invariant-held-by-the-database | "a child that a total over a past period sums …: a foreign key with no delete action, so the parent's delete is rejected" | repositories.md:78 "a relation in the database (`ON DELETE CASCADE`)" | strict | agent, serving the owner's limit `[D]`s | 1 / 0 | keep the draft clause |

## Per row: what I checked

### 1 · stands
- Origin: `git log -S'a relation in the database (\`ON DELETE CASCADE\`)' -- .claude docs/knowledge`
  returns `341ef8c23a`, `8172aa869c` and `5bfec347df` (first, 2026-10-30). `git show 5bfec347df`
  holds the line at `.claude` diff line 204, and its body has no owner's word on deletes. None of
  the `[D]` lines (46 by `grep -c "\[D\]" */lab.md`, `_template` included) speaks of a cascade or a delete
  action (`grep -iE "cascade|delete action|onDelete|refuses its parent|user's delete"
  */lab.md`). The only hits are in `[N]` or design text of `lambda` and `shared-files` and in
  the rules-cleanup "cascade" of layers. No memory file and nothing in stops.md or decisions.md
  mentions a cascade.
- The "deliberate no action" sentence in `docs/knowledge/database.md:60-63` came in `e059c1c526`
  (an agent's doc). It names only a row a limit sums, so it does not cover `chats.user_id`
  either.
- Count: `git grep -n "onDelete\|references(" -- 'kernel/data/**/*.table.ts'` gives 5 cascades
  and 2 foreign keys with no action (`chat.table.ts:26`, `llm-usage.table.ts:41`). Against
  today's line: 1 (`chat.table.ts:26`; the usage key is row 9). Correct.
- No own code deletes a user: `git grep -nE "delete\((users|chats|llmUsages|llmPrices)\)"`
  gives only `chat.repository.ts:67`. So the cascade changes no behaviour today.
- Note: today's line can be read as an example of "a relation lives in the database" rather than
  a duty on every key. The round-4 clause was still written to clear `chat.table.ts:26`
  (`fix-r4.md:25`). The decision says a strict rule never yields to code, so the outcome holds.
  The `tests` rule's round-4 example ("a chat under a user nothing deletes", `fix-r4.md:34`) goes
  with it.

### 2 · stands, with evidence added and its cost resolved
- An owner's word the tracer missed: `docs/tickets/2026-12-13-1450_spend-limits/lab.md:72-77`,
  "Output (the owner 2026-12-15, "ok"): … then, in one transaction, `LlmPriceService.list`,
  `LlmPricePolicy.diff`, `create` and `update`". The owner accepted a list of the stored prices
  before the diff. He said nothing of the read's where, so the line keeps origin agent.
- The tracer's open cost is now answered. `LlmPricePolicy.diff`
  (`application/supporting/usage/domain/llm-price/llm-price-policy.ts:17-31`) matches a current
  row only by `row.model === price.model` or by an equal price of a listed model. A row of a
  model absent from the page changes nothing. So `selectMany({ model: { in: listedModels } })`
  gives the same create and update sets, and keeps what the owner accepted on 2026-12-15.
- Count: `git grep -n "readonly selectMany:" -- '*.ts' ':!repos'` gives 3 with a where and 1
  with none (`llm-price.repository.ts:24`). The no-where form came in `e059c1c526`
  (`git log -S"readonly selectMany: () =>"`).

### 3 · outcome changed to keep the draft clause
- The replaced line's origin is the agent's, as the tracer found (`02629d1107`).
- Owner's `[D]`s on this exact read (spend-limits lab.md):
  - :219-221 (2026-12-15), "A usage's reads over a `where` with `{ from, to }`:
    `aggregate(where)`, every total of the rows it selects": the owner named a time bound inside
    the where.
  - :182-183, "totals are a sum over the rows, no counter row".
  - :245-248 (2026-12-16, "2. ok, but with same enabled"), the service's daily budget back in
    the lab as L7: a total over every user's rows for one day.
  - No later `[D]` reverses these. The last spend-limits `[D]` (:250-253) only renames the wrap.
- The owner's word on the rule-cleanup (`rules-cleanup/lab.md:343-348`) says whose word stood
  behind a line is asked once, to choose the side. Here the owner's own words already chose the
  behaviour. A key-required where cannot express it, and the draft keeps the strict harm out
  ("so no where matches every row"; tier text "record key or bound required",
  `research/tiers.md:122`). Asking again would reopen a recorded choice.
- Count: `git grep -n "Keyed<\|SetRequired<" -- '*.entity.ts' ':!repos' | wc -l` gives 9; 1 union
  member carries only a time bound (`llm-usage.entity.ts:18`). Correct.

### 4 · stands; library resolved
- The library asks for no default. `FieldOnly` only assigns the schema to the listed variants
  (`repos/effect/packages/effect/src/schema/VariantSchema.ts:564-572`). `Model`'s default
  variant is `select` (`repos/effect/packages/effect/src/schema/Model.ts:38-39`), so the class
  constructor requires a select-only field unless `Schema.withConstructorDefault` gives one.
  Effect is pinned at 4.2.1.
- `AskedMessage` is built in one place, always with its Run:
  `application/core/chat/services/chat/chat-aggregator.service.ts:98`
  (`new AskedMessage({ ...message, run })`). This closes the tracer's last unverified item.
- Origin: `git log -S"defaulted so a new record builds without it"` gives first `02629d1107`.
  `decisions.md:869` records the owner's choice of `Model.Class` as a whole, not this default.
- Count: 2 / 1 reproduced.

### 5 · stands
- `git log -S"a column the transactions that change it move"` gives first `aaf033494f`. The
  owner's `[D]`s at spend-limits lab.md:182-183 and :219-221 ask for the draft's side. Count
  reproduced (`llm-usage.repository.ts:36,51`).

### 6 · stands; library half resolved
- Alchemy's plan-time hook is verified at
  `repos/alchemy/packages/alchemy/src/Platform.ts:608-633`. In phase `plan`, each `Config` read
  is loaded from the deployer's provider and `ctx.set` as a `Redacted` output; in any other phase
  reads pass through.
- The shared entry (`runtime/apps/workers.app.ts:37-40`) is, by its own comment, what Alchemy's
  bootstrap imports in the deployed Lambda. The stack builds its functions through
  `AppQueues.map` (`workers.app.ts:30`), and the stack sets `WORKER_QUEUE` itself
  (`runtime/templates/lambda-worker.template.ts:64`).
- That the plan never evaluates the default export is my reading of those lines. I did not run a
  plan.
- Origin: `git log -S'never a \`Config\` of a'` gives `341ef8c23a`, whose body has no owner's word
  (only "settings from `Config` only", body line 17). Outcome holds: the draft's sentence states
  where the Purpose's harm cannot occur, so it is an Applicability, not a yield.

### 7 · outcome changed to keep the draft clause
- The owner's word is confirmed at `rules-cleanup/lab.md:291-293` ("leaves the code where neither
  is"). `pending-owner.md:11` cites it as `lab.md:219-221`, which is a stale line number; those
  lines are round-3 notes.
- The later `[D]` at `lab.md:322-328` (2026-12-17, "Form on new code") gives the test for code a
  change adds: neighbours that agree decide, and neighbours that differ give way to the rule's
  text. The draft clause applies that test.
- Both sides of a pull are rules, so no rule yields to code (the 2026-12-17 `[D]` at :330-336).
- "Either side where no neighbour takes one" lets no code stand against a rule; it states that
  either rule may win. So the brief's decision gives the owner nothing left to decide.
- If the owner still wants `pending-owner.md:11` asked, its alternative ("either side, neighbours
  aside") is the only option.

### 8 · new: the `check` exception "values allowed must grow without a migration"
- Draft `data-and-deploy.md:16-17`; written from round 2's W22
  (`research/check-code-unseen-r2.md:258-266`, marked "the owner picks"). No pick is recorded:
  `grep -rn W22 docs/tickets/2026-12-16-1949_rules-cleanup/` finds only that file.
- Its wording is the code's. `application/supporting/usage/domain/llm-price/llm-price.model.ts:21-23`
  says "Text, as stored and as a usage's model is: a new model needs no migration … the closed
  `LlmModel` is the price's, at the write". The same comment is at `llm-usage.model.ts:37`. Both
  came in `e059c1c526`, whose body carries no owner's word on it. No spend-limits line on
  "migration" is the owner's (`grep -n -i migration` gives :139, :370, :398, none of them on
  this).
- Today: `.claude/rules/drizzle/entities.md:25-30` "a checked value → a `check` no stricter than
  the brand" (first in `fd2ad671e9`).
- Code: the write types hold the closed `LlmModel` (`llm-price.model.ts:33`,
  `llm-usage-pricing.ts:24,28`), but `llm_prices.model` (`llm-price.table.ts:12`) and
  `llm_usages.model` (`llm-usage.table.ts:45`) have no check. That is 2 against, beside the 16
  `check` calls (`git grep -n "check(" -- 'kernel/data/**/*.table.ts' | wc -l`).
- Why the owner decides even though the tier is strict: the stored model class itself is
  `Schema.String` (`llm-price.model.ts:24`), so whether today's rule flags these columns depends
  on whether "the brand" is the class's or the write's.
- Options:
  - (a) Restore: drop the exception and add `check (model in (…))` over `llmModels` on both
    columns. Cost: a migration for each new model, since drizzle-kit inlines the literals
    (`docs/knowledge/database.md:44-46`). The usages' check must also keep every model ever
    billed.
  - (b) Keep the exception, which is the code's choice.
- The brief's decision leans to (a), because the rule is strict and the clause is the agent's.

### 9 · new: the summed child with no delete action
- Draft `data-and-deploy.md:21-24` departs from today's "(`ON DELETE CASCADE`)" toward the code
  (`llm-usage.table.ts:38-41`, comment "No action on delete: a usage dropped with its user would
  give the limit back").
- The line is the agent's (`e059c1c526`; `database.md:61-63`, same commit). It holds the owner's
  `[D]`s: totals as a sum over rows (spend-limits lab.md:182-183) and the user's dollar limit
  (:242-248). A cascade would drop counted rows and reset the limit, which is the strict harm the
  tier names (`tiers.md:118`, "a cascade drops counted rows").
- Keep the draft clause. Here the rule's own strict harm decides, not a majority in the code.

## Rules with no row, read again

I found nothing further that keeps code today's rules flag.

- **stored-record-declared-once:** "the columns a write may set" is the storage's side, as in
  today's `entities.md:14-18`.
- **storage-crossed-in-one-place:** "a model stored in a second form" comes from
  `database.md:118-119` (`8f08e9be12`). I did not search the code for a second stored form; the clause names no current site. The literal-where clause is as the tracer read it.
- **write-names-its-rows:** the same as today's `write-returns-void`, plus the typed race answer,
  which no repository has.
- **write-opens-no-transaction, update-writes-only-what-it-changes:** the same as today's
  `write-is-one-statement` and `update-passes-changed-fields`.
- **drizzle-where-is-its-filter:** a stricter form of `repository-where-is-drizzles-filter`.
- **disposable-resource-in-the-scope-that-closes-it:** library-led, from
  `lambda-init-acquires-nothing-disposable`, which cites `repos/alchemy/AGENTS.md`.
- **drizzle-descending-index:** from `database.md`; not code-led.
- **library-facts-from-the-pinned-version:** its workflow clause restates today's
  `drizzle-questions-go-to-its-skill` Applicability.
- **claim-only-what-was-seen:** "a comment in code is none of the five". Today's
  `body-says-what-and-why` binds a commit body only, so this is no departure toward code.

## Unverified
- That Alchemy's plan never evaluates the workers' default export (row 6). Read from the lines
  cited, not run.
- Whether any operator script outside the tree deletes users (row 1). I searched only the tree.
