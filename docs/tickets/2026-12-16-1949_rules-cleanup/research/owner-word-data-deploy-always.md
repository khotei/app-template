# Whose word stood behind a rule the draft bent to the code: data-and-deploy and always

Lab `rules-cleanup`, step L1, 2026-12-17. Tree `/Users/v/lab/app-template`, branch
`docs/rules-cleanup`, read-only. I read 16 draft rules whole: 13 in
`research/consolidated/data-and-deploy.md` (12 counted, 1 owner-optional) and 3 in
`research/consolidated/always.md`. I also read the rows of `pending-owner.md` and `fix-r4.md`
that name them, the allocation rows D1-D12 and A1-A3 with sections 4-5, the TD basis
(`basis-tests-drizzle-alchemy.md` §1 data and general, §2 block fates), and today's
`.claude/rules/drizzle/{entities,models,row-codec,repositories,where}.md`,
`alchemy/alchemy.md`, `design/rule-conflicts.md`, `effect/core.md`, `workflow/tooling.md` and
`workflow/toolkit.md`.

## Table

| # | rule | clause (draft) | replaced (today) | tier | origin | code with / against | outcome |
|---|---|---|---|---|---|---|---|
| 1 | invariant-held-by-the-database | "where nothing the system runs … deletes the parent, a child that no total sums may keep a foreign key with no delete action" | drizzle/repositories.md `filter-in-the-where`: "a relation in the database (`ON DELETE CASCADE`)" | strict | agent | 5 / 1 | restore the rule, change the code |
| 2 | repository-question-is-a-where | "a table whose rows belong to no user and do not grow with use (a catalogue …) may be read whole by a select-many that takes no where" | drizzle/where.md `repository-where-is-drizzles-filter`: "its key required (`Keyed`)"; repositories.md `one-method-per-verb`: "one method per verb over a `where` typed from the entity" | strict | agent | 3 / 1 | restore the rule, change the code |
| 3 | repository-question-is-a-where | "or, for a read over every user's records, the bound that narrows it (a lower time)" | where.md `repository-where-is-drizzles-filter`: "its key required (`Keyed`)" | strict | agent (a later owner's word asks for the behaviour) | 9 / 1 | owner decides |
| 4 | effect-model-variants | "`Model.FieldOnly(['select'])`, with a constructor default where a record is ever built without it" | models.md `record-of-another-table`: "(`Model.FieldOnly(['select'])`, defaulted so a new record builds without it)" | strict | agent | 2 / 1 | add an Applicability |
| 5 | implied-value-is-stored | "a total a query answers over many records for a window it is given (a customer's spend this month) is a read model, not a value of one record" | entities.md `implied-value-is-a-stored-column`: "a value another table implies … a column … not derived on each read" | form | agent (a later owner's word gives the draft's side) | 0 / 1 | keep the draft clause |
| 6 | alchemy-stack-value-not-read-at-plan | "A value the code chose, which the stack only passes into the function's environment (which handler a shared entry runs), is no such value." | tooling.md `service-reads-its-settings`: "never a `Config` of a value the stack owns" | strict | agent | 0 / 1 | add an Applicability |
| 7 | two-rules-pull-apart | "in code the change adds, the side a neighbour of the same kind already takes, or either side where no neighbour takes one" | rule-conflicts.md `two-rules-pull-apart`: "when neither does, leave the code" | form (the split rule's form side) | owner | n/a (a meta-rule) | owner decides |

## Rows in full

### 1 · invariant-held-by-the-database: a child with no delete action under a parent nothing deletes

- **Draft:** `data-and-deploy.md:29-32`. The clause was added in round 4 (`fix-r4.md:25`, edit 1)
  to close unseen T-d at `kernel/data/chat/chat.table.ts:24-26`, where `chats.user_id` is
  `.references(() => users.id)` with no delete action.
- **Today:** `.claude/rules/drizzle/repositories.md:76-80` `filter-in-the-where`: "the filter in
  the `where`, a relation in the database (`ON DELETE CASCADE`), never in code after the read".
  The TD basis restates it as "a child that dies with its parent: `ON DELETE CASCADE`"
  (`basis-tests-drizzle-alchemy.md:314`).
- **Origin: agent.** `git log -S"a relation in the database (\`ON DELETE CASCADE\`)" -- .claude
  docs/knowledge` gives `5bfec347df` 2026-10-30 "Answer through Anthropic, whole" as the first
  commit (`.claude/rules/deep-modules.md`, added line 149). Its body holds no owner's word on
  delete actions: I grepped it for owner, cascade and relation. No `[D]` line in
  `docs/tickets/*/lab.md` speaks of a chat's delete under its user, and no memory file mentions a
  cascade or a delete. The only owner-adjacent delete reasoning is the usage comment
  `kernel/data/llm/llm-usage.table.ts:39` ("a usage dropped with its user would give the limit
  back"), and the draft's other clause already covers it (a child a total sums takes no delete
  action).
- **Count:** `git grep -n "onDelete\|references(" -- 'kernel/data/**/*.table.ts'` returns 5
  cascades (`message.table.ts:29`, `run.table.ts:55,74,80`, `user.table.ts:29`) and 2 foreign keys
  with no action: `llm-usage.table.ts:41` (summed, so no action is correct under both texts) and
  `chat.table.ts:26` (the one place the clause keeps).
- **Reading:** today's line is about where a relation's consequence lives (the database, not
  code). It names the cascade as the form, and it gives no exception for a parent nothing
  deletes. The round-4 clause was written so that the code at `chat.table.ts:26` would no longer
  be flagged.
- **Outcome: restore the rule, change the code.** The rule is strict and the line is an
  agent's. The work: `chats.user_id` gets `{ onDelete: 'cascade' }` and a migration. A user's
  delete is still refused while any `llm_usages` row holds the user, so no counted row can be
  dropped. If the owner prefers a loud refusal for a parent nothing deletes, the alternative is to
  keep the draft clause. That is the owner's call, not the code's.

### 2 · repository-question-is-a-where: a catalogue read whole with no where

- **Draft:** `data-and-deploy.md:120-122`, added in round 4 (`fix-r4.md:27`, edit 3) for unseen
  F-a, `application/supporting/usage/data/llm-price.repository.ts:24,50-53` (`selectMany: () =>
  db.select().from(llmPrices)`).
- **Today:** `.claude/rules/drizzle/where.md:16` "Drizzle's filter object over its table, its key
  required (`Keyed`)"; `.claude/rules/drizzle/repositories.md:38-40` "one method per verb over a
  `where` typed from the entity … A write finds its row by the key, never matching every row".
- **Origin: agent.** `git log -S"its key required (\`Keyed\`)" -- .claude docs/knowledge`: first
  in `02629d1107` 2026-11-24 "Model the chat on Model.Class and owners (#51)". Its body's
  decisions ("Drizzle's filter object as a repository's where, over one generic encoder of our
  own (PR #58, closed)") quote no owner on the key. `docs/knowledge/decisions.md` › "A where's
  two forms" (around line 1301) cites only `database.md` and the rule as sources. The owner's
  dated calls in the same file are about the service's where ("the owner's call of a service's
  `where` in model values alone (2026-11-24)", decisions.md:967), not the repository's key. The
  code came in `e059c1c526` 2026-12-16 (`git log -S"readonly selectMany: () =>"`). The owner's
  `[D]` on the usage repository (`spend-limits/lab.md:184`, "`selectTotal(where)`,
  `selectMany(where)`, the where Drizzle's filter") speaks of usages, not prices. The `[D]` "the
  price catalogue is glue we write" (decisions.md:74-75) is about the subdomain's type.
- **Count:** `git grep -n "readonly selectMany:" -- '*.ts' ':!repos'` finds 3 with a where
  (`chat.repository.ts:25`, `message.repository.ts:31`, `file.repository.ts:50`) and 1 with none
  (`llm-price.repository.ts:24`). Its one caller is `llm-price-store.service.ts:72-75` (`list`),
  read by `llm-price-refresher.service.ts:38`.
- **Outcome: restore the rule, change the code.** The rule is strict and the line is an agent's.
  The work: `selectMany` takes a where whose required field bounds it (for example the models the
  refresher parsed, `{ model: { in: [...] } }`). The cost is that the refresher no longer sees
  stored rows of models absent from the page. I did not check whether it needs them.

### 3 · repository-question-is-a-where: a read over every user's records narrowed only by a time

- **Draft:** `data-and-deploy.md:106-108`: "one of its record keys required, or, for a read over
  every user's records, the bound that narrows it (a lower time), so no where matches every row".
- **Today:** `.claude/rules/drizzle/where.md:16` "its key required (`Keyed`)".
- **Origin of the replaced line: agent** (as in row 2, `02629d1107`, no owner's word on the key).
- **The later owner's word that pulls the other way:** the code is
  `application/supporting/usage/data/llm-usage.entity.ts:15-19`: "A read finds the rows of a
  user, or every user's created from a time", with the member `LlmUsageEntityFilter & { createdAt:
  { gte: Date } }`. It came in `e059c1c526`, and its reader is the global budget limiter
  (`llm-usage-global-budget-limiter.service.test.ts:48` passes `{ createdAt: { gte: … } }`). The
  owner asked for that behaviour:
  - `docs/tickets/2026-12-13-1450_spend-limits/lab.md:194` "[D] The service's daily budget (about
    5 USD) refuses every user once spent, behind a toggle."
  - `:244-248` "[D] (the owner 2026-12-16: … "2. ok, but with same enabled" to the daily budget
    back in the lab …) The service's daily budget in USD is L7".
  - `:182-183` "totals are a sum over the rows, no counter row".

  Together these ask for a sum over every user's rows for a day, which a where with a required
  user key cannot express. The owner spoke of the behaviour, not of the where's type.
- **Count:** `git grep -n "Keyed<\|SetRequired<" -- '*.entity.ts' ':!repos' | wc -l` gives 9
  where types with a key required, and 1 union member with only a time bound
  (`llm-usage.entity.ts:18`).
- **Outcome: owner decides.**
  - (a) Keep the draft clause. The bound keeps "no where matches every row", so the rule's
    Purpose holds.
  - (b) Restore "key required" and move the global budget to a counter or to another kind of read
    (a totals read model outside the repository's where). This goes against the owner's "no
    counter row" and costs a redesign of L7.

  Recommendation: (a), since the owner's later behaviour can only be built that way.

### 4 · effect-model-variants: the constructor default of a select-only record

- **Draft:** `data-and-deploy.md:173-174`: "`Model.FieldOnly(['select'])`, with a constructor
  default where a record is ever built without it (an `Option` defaulting to none)". It came from
  `check-code-unseen-r2.md` W21 (line ~251): "`AskedMessage.run` (`message.model.ts:51`) is a
  required Run, always built with it; a default has no value to take".
- **Today:** `.claude/rules/drizzle/models.md:57-60` `record-of-another-table`: "a field of the
  select variant alone (`Model.FieldOnly(['select'])`, defaulted so a new record builds without
  it)".
- **Origin: agent.** `git log -S"defaulted so a new record builds without it"`: first in
  `02629d1107` (#51). The owner chose `Model.Class` with variants as a whole (decisions.md:869,
  "the owner's choice among three versions"). That choice does not speak of this default. No
  `[D]` or memory mentions it.
- **Library:** I did not find that `Model.FieldOnly` itself requires a default. This is
  unverified at `repos/effect/packages/effect/src/unstable/schema/Model.ts`.
- **Count:** `git grep -n "FieldOnly(\['select'\])" -- '*.ts' ':!repos'` gives 2 with a default
  (`chat.model.ts:59`, `message.model.ts:41`, both `Option` with `withConstructorDefault`) and 1
  without (`message.model.ts:51`, `AskedMessage.run`).
- **Outcome: add an Applicability.** Both texts are right in different cases. A record a service
  builds before its related row exists needs the default (today's purpose). A model whose every
  record carries the related row (an ask stored with its queued Run) has no value to default to,
  and a fake `Option` would hide the invariant. The Applicability to write: "a model whose every
  record is built with that related record (the record and it written together) takes no
  default". This is the draft's narrowing, stated by case rather than by "ever built".

### 5 · implied-value-is-stored: a window total stays a read

- **Draft:** `data-and-deploy.md:48-49`.
- **Today:** `.claude/rules/drizzle/entities.md:34-40`: "Subject: a value another table implies.
  Requirement: a column the transactions that change it move, not derived on each read."
- **Origin of the replaced line: agent.** It was first in `aaf033494f` 2026-11-03 (`git log
  -S"a column the transactions that change it move"`). decisions.md › "State from the newest Run"
  cites "the owner's choice, in the Knowledge of the reply-run lab" for the exception (the derived
  chat state). The general sentence is the agent's.
- **Later owner's word on this case:** `spend-limits/lab.md:182-183` "[D] … totals are a sum over
  the rows, no counter row", and `:219-221` "[D] (the owner 2026-12-15 …) A usage's reads over a
  `where` with `{ from, to }`: `aggregate(where)`, every total of the rows it selects".
- **Count:** `git grep -n "aggregate" -- '*.repository.ts' ':!repos'` finds the one totals read
  (`llm-usage.repository.ts:36,51`). No column stores a user's spend.
- **Tier:** form ("store versus derive", `tiers.md:119`).
- **Outcome: keep the draft clause.** The line is an agent's and the tier is form. The owner's
  later `[D]` asks for exactly the draft's side. A window given at query time cannot be a column
  either.

### 6 · alchemy-stack-value-not-read-at-plan: a code-chosen value passed through the environment

- **Draft:** `data-and-deploy.md:235-237`, from `check-code-unseen-r2.md` W25. The workers'
  shared Lambda entry reads `WORKER_QUEUE` through `Config` (`runtime/apps/workers.app.ts:37-40`,
  `AppQueues.fromConfig(workerQueueKey)`), and the stack sets it to the queue class's own name
  (`runtime/templates/lambda-worker.template.ts:64`, `env: { ...settings, [workerQueueKey]:
  handled.queue.queueName }`).
- **Today:** `.claude/rules/workflow/tooling.md:16-19` "a root gives only what the host alone
  knows …, never a `Config` of a value the stack owns", with the purpose at :31-33 ("a read in an
  init at the plan would bind the deployer's shell value into the Lambda through Alchemy's config
  hook").
- **Origin: agent.** `git log -S"never a \`Config\` of a"` gives first `341ef8c23a` 2026-12-11
  (#97). Its body (`grep -i owner|plan|config`) carries only "settings from `Config` only", with
  no owner's word. No `[D]` names the plan's reads.
- **Count:** 1 place reads a stack-passed value through `Config` in a function's entry
  (`workers.app.ts:38`). `git grep -n "Config\." -- runtime apps/workers apps/queues` finds no
  other.
- **Outcome: add an Applicability.** Today's text reads two ways at this site (r2 W25). The
  Purpose is about a value Alchemy learns at deploy, which the plan cannot know. A constant the
  code chose is the same on the deployer's machine and in the stack. The draft's sentence is
  that Applicability. Whether the plan runs this default entry at all, and what the shell holds
  then, is unverified (see Unverified).

### 7 · two-rules-pull-apart: which side new code takes when neither loss is harm

- **Draft:** `always.md:13-14`. `pending-owner.md:11` marks it "written the code's way".
- **Today:** `.claude/rules/design/rule-conflicts.md:10-15`: "apply the one whose loss does
  concrete harm, and when neither does, leave the code". It came in `8172aa869c` 2026-11-22
  (#39), per `git log -S"neither does, leave the code"`.
- **Origin: owner.** `docs/tickets/2026-12-16-1949_rules-cleanup/lab.md:291-293`: "[D] (the
  owner, the same word) **One tie-break.** `design/rule-conflicts.md` is the only way two lines
  that pull apart are settled: the agent decides where one loss is concrete, leaves the code where
  neither is, and asks the owner only where both are." The draft keeps that for edited code. The
  owner's word is silent on code a change adds.
- **The later owner's words that bear on it:**
  - `lab.md:322-328` "[D] (the owner, 2026-12-17 …) **Form on new code.** … where the neighbours
    differ among themselves a reviewer raises a form rule from its text, so new code takes the
    rule's side; where the neighbours agree against the rule the code follows them, no finding,
    and a `Later` line records that the rule and the code differ."
  - `lab.md:330-336` "[D] (the owner, 2026-12-17) "Lets try to strive to write code by rules. …"
    … code written one way is no proof against a rule."
  - The Intent quote of 2026-12-16 (`lab.md:46-49`, translated): "follow the rules of code inside
    the code itself, pick up its style".
- **Count:** none. This is a rule about rules, and no code site applies it.
- **Outcome: owner decides.**
  - (a) Keep the draft clause. It matches "Form on new code": neighbours that agree decide, and
    either side holds where none has chosen. Both sides are rules here, so no rule is broken.
  - (b) "Either side, which its message names, neighbours aside." Two implementers of one case may
    then pick differently (`pending-owner.md:11`).

  Recommendation: (a). The 2026-12-17 `[D]` already sets the neighbours' agreement as the test
  for new code.

## Examined, not rows

- **invariant-held-by-the-database, the `check` exceptions** ("unless the column's type already
  refuses … or the values allowed must grow without a migration"; r2 W22, an owner's-pick item).
  No code is kept by them. `llm_prices.model` is `Schema.String` in its model
  (`llm-price.model.ts:20-25`), so the model checks nothing there. `messages.text` is left as a
  `Later` line, not exempted. A pgEnum is itself the constraint.
- **invariant-held-by-the-database, "a rule over the values a record held when it was read …
  takes no constraint"** and **fix-r4 owner's call 1** (JSON columns). The first restates that a
  status move is guarded in the write, which no constraint can express. The second is left open
  with its text unchanged.
- **storage-crossed-in-one-place, "a where written as a literal … is a where of its own"** (RC
  F11, `user-chat-controller.service.ts:63-92`). Today's `where-encoded-once` binds "how a method
  hands its repository a `where`" (`where.md:31`). The controller hands a store service, so
  today's text did not flag it either. The draft scopes it the same way.
- **repository-question-is-a-where, "one where type whose members each require one record key"**
  (RC S29). Today: "A read by either of two keys, as its repository's `Keyed` names them, takes a
  where per key" (`where.md:37-38`). `Keyed` is that union, and `02629d1107`'s own decision ("a
  union of the two keys a Run is read by … over two methods") is the same form. This is a neutral
  restatement.
- **stored-record-declared-once, "the storage's own types … (the columns a write may set) are the
  storage's side"**. Today's `entity-file-statics` (`entities.md:14-18`) itself asks for
  `<Name>Statement.setColumns`.
- **write-names-its-rows, "A typed answer to a lost race is added behaviour, outside this
  rule."** `git grep -n "Effect.fail(\|catchTag" -- '*.repository.ts'` finds none, so no code is
  kept.
- **disposable-resource-in-the-scope-that-closes-it** drops today's "A departure is the owner's
  question, quoting Alchemy's rule" (`alchemy.md:54-56`). This is an escalation dropped, not a
  departure toward code: no Lambda init acquires a finalizer.
- **write-opens-no-transaction, effect-model-variants' unstable clause,
  library-facts-from-the-pinned-version, claim-only-what-was-seen, drizzle-where-is-its-filter,
  update-writes-only-what-it-changes, drizzle-descending-index**. Each clause either moves
  elsewhere (allocation §1.2), restates today's rule, or is stricter than it. None keeps code
  today's rule flags.
- **two-rules-pull-apart drops "A flow read whole comes before question 4 of name-and-body.md"**
  (`rule-conflicts.md:15-17`). It is homed in `principles-structure ›
  step-used-once-stays-in-its-flow` (P3, `pending-owner.md:10`), which is outside these two files.

## Unverified

- Whether `Model.FieldOnly` in `repos/effect` needs a constructor default (row 4). I did not read
  `Model.ts`.
- Whether Alchemy's plan evaluates the workers' default entry (`workers.app.ts:37-40`), and what
  `WORKER_QUEUE` holds at the plan (row 6). I did not read `repos/alchemy`'s plan path.
- Whether the price refresher needs stored rows of models missing from the page (row 2's cost).
- Whether `AskedMessage` is ever built without its Run. This rests on r2 W21's reading, not
  re-read.
