# Decision 13 (question 5), five forms of the read a refresh compares with the page

*(a) to (c) as in the ninth revision; (d) and (e) new.* You asked about two more forms and have picked none. Nothing else of the ninth revision moves.
- **(d), part 295:** "Is it hard to use same selectMaybe and pass options like grouby model name and take latest -> return unique models with latest create at, and whthout this return full list (history)". I read "selectMaybe" as `selectMany`.
- **(e), part 296:** "or create aggreagate method with where and options", "or group", "Flexible aggreate or group".

**Is (d) hard?** No: over the drawn form (a) it is 7 files, +99 −62, of which 2 source files are +21 −8, with one new test case and no rule edit. Its cost is the history branch, which nothing in the app calls yet.

**Is (e) hard?** No: over (a) it is 7 files, +95 −58, of which 2 source files are +27 −14, with the same new test case. Its cost is the same unused branch, a name that two rules do not know (2 files, +2 −2 to add it), and a word the project already uses for something else.

**"Latest" stays the latest version, not the latest `created_at`,** in every form. Decision 10's last row shows why: with a row stored by a clock an hour ahead, reading by time bills the old price for that hour, and reading by `version` gives the new one.

## The table

| | (a) `selectLatest({ model })`, drawn | (b) `selectMany({ model })` | (c) `selectLatest()` | (d) `selectMany({ model }, { versions })` | (e) `group({ model }, { by, take })` |
|---|---|---|---|---|---|
| Statement | `select distinct on (model) … where model in ($1, $2) order by model, version desc` | as (a) | as (a), without the `where` | `'latest'`: as (a). `'all'`: the same without `distinct on (model)` | as (d) |
| Caller, the refresh | `prices.selectLatest({ model: llmModels })` | `prices.selectMany({ model: llmModels })` | `prices.selectLatest()` | `prices.selectMany({ model: llmModels }, { versions: 'latest' })` | `prices.group({ model: llmModels }, { by: 'model', take: 'latest' })` |
| The history of a price | not offered | not offered | not offered | `{ versions: 'all' }`; no caller but its test | `{ by: 'model', take: 'all' }`; no caller but its test |
| Rows of a model the app no longer calls | not read | not read | read, then ignored by the comparison | not read, unless named | not read, unless named |
| `repository-question-is-a-where` (strict: the key in the where) | met | met | needs a detail in the rule | met | met |
| the same rule's form clause, "one method per kind of statement" | met now; a later history is a second read of many | met now; the history has no name left | as (a) | met, with the history too | **departs:** `group` is not among its kinds |
| `name-carries-its-role` (form) | **departs:** not a verb of a repository | favours it | **departs** | favours it | **departs** |
| `name-and-body-say-one-thing` (form here) | favours it | **departs:** "latest" goes unsaid | favours it | favours it: name and parameters read together | **departs:** nothing is grouped in the answer, which is one flat list; with `'all'` it is a plain ordered read |
| `one-concept-one-form` (form) | favours it | **departs:** chat's `selectMany` answers every row its where names | favours it | favours it: chat's `selectMany(where, options)`, but the option is required | **departs:** a "group" here is a class of statics |
| Rule edits | none | none | `usage-rule-repositories-v9.diff` | none | `usage-rule-group-v9.diff`, 2 files, +2 −2 |
| Size over (a) | | 6 files, +10 −10 | 7 files, +34 −45 | 7 files, +99 −62 | 7 files, +95 −58 |
| Where it is | the main diff | `usage-shape-v9-read-selectmany.diff` | `usage-shape-v9-read-all.diff` | `usage-shape-v9-read-options.diff` | `usage-shape-v9-read-group.diff` |

# Form (d)

## The code

```ts
/** Which versions a read of many answers: each model's latest, or all it has had. */
export type LlmPricesOptions = { readonly versions: 'all' | 'latest' }

/**
 * The prices of the models `where` names, in the versions `options` asks for, by model and then
 * the newest version first.
 */
readonly selectMany: (
  where: LlmPricesWhere,
  options: LlmPricesOptions,
) => Effect.Effect<ReadonlyArray<LlmPrice>>

// its body: the two statements differ in their first step alone
Match.value(versions)
  .pipe(
    Match.when('all', () => db.select()),
    Match.when('latest', () => db.selectDistinctOn([llmPrices.model])),
    Match.exhaustive,
  )
  .from(llmPrices)
  .where(DbFilter.encode(llmPrices, Where.encode(where)))
  .orderBy(llmPrices.model, desc(llmPrices.version))

// the two calls
prices.selectMany({ model: llmModels }, { versions: 'latest' })          // the refresh
prices.selectMany({ model: ['claude-sonnet-5-5'] }, { versions: 'all' }) // the history; no caller yet
```

## Why this form of the option in (d)

| | (i) `{ versions: 'latest' }` or `{ versions: 'all' }`, required; drawn | (ii) `{ latest: true }`, optional; not built |
|---|---|---|
| Your words, "without this return full list" | the history is asked for by its own word | exactly as you said it |
| What a call says | which of the two it reads | nothing, when it reads the history |
| A third kind later | one more literal; the type check asks for its statement | a second flag beside the first |
| `choice-over-a-closed-set-is-total` (strict) | met by the match | can be met, by a match over the flag with a default for its absence |
| Chat's `selectMany` | differs: the option is required | the same: left out, every row the where names |

- **My pick: (i).** Every call says what it reads. With an arm of the match gone, or the option left out of the call, the type check fails (run).
- **The case for (ii):** it is closer to your words and to chat. A forgotten flag would cost extra rows, not a wrong price: the history comes newest first, and the refresh takes the first row of a model (read).
- **`variation-is-a-value` (form)** asks for this: "the variant is a value the method takes … never a method name per variant". It also refuses "a flag that switches one method between questions". I read the two as one question, the prices of these models, answered in one type with fewer or more rows of each.
- **`verb-marks-the-kind-of-work` (form)** gives the verb: "`selectMany` reads by any filter".
- **It is not chat's kind of option.** `SelectOptionsOf` (`kernel/data/relations.ts:40`) holds an `orderBy` alone, which never changes which rows come. `versions` does, as a limit would, and the rule on repositories allows "an order or a limit" as an option that "never changes its return type" (read).
- **Drizzle's own options cannot say it.** I read them again at the pin: `columns`, `where`, `extras`, `orderBy`, `offset`, `limit`, `with` (`repos/drizzle/drizzle-orm/src/relations.ts:659-684`), then `strategy` and `comment` (`:693-708`). There is no `distinct on` and no `group by`. The filter's `RAW` (`:1617`) could hold a hand-written subquery for the highest version; that also needs `llm_prices` added to the kernel's `relations`, where it is not today. Not built.
- **`group by model`** can return a model and its highest version, never the rest of that row (as in Decision 10).

## The history has no caller

`behaviour-only-as-asked` (strict) refuses a branch nobody asked for. This one is asked for if you pick (d) or (e), and the commit's message then quotes part 295. Without it the app loses nothing today: past prices stay stored, and no code reads them. `behaviour-lands-with-its-failing-test` (strict) is met by the new case below.

## Assumed

- `[N:ai] Assumed:` **the history comes by model, then the newest version first.** Options: (a) that; (b) the oldest first, as a story is told; (c) by `created_at`. Pick (a): `distinct on` needs that same order, so one `order by` serves both statements, and the list shows the current price on top. (c) is wrong for a clock that is ahead. Units: the repository and its test.
- `[N:ai] Assumed:` **the option is required, and is a word.** Options: (i) and (ii) above. Pick (i). It departs from your "without this". Units: the repository, the use case, their tests.
- `[N:ai] Assumed:` **`getOne` stays a statement of its own.** Options: (a) that; (b) `getOne` calls `selectMany` with a list of one and `'latest'`, and fails on an empty answer. Pick (a): it reads one row with a limit of 1 and fails with `LlmPriceNotFoundError`, which the meter needs, and the rules give `getOne` to exactly that read. (b) saves a few lines and ties the two reads together. Units: none.

## Tests

All run on `postgres:18-alpine` in a container of mine, now removed. Each break was seen red.

| File | Case | Red when |
|---|---|---|
| the repository's integration test | *new:* every version of each model it names, the newest first whatever its clock, and of no other | `distinct on` is applied to both; a version is dropped; the order is turned round, or is by `created_at`; the where is dropped |
| the same | *changed:* the latest version of each model it names, and of no other; now also in the stated order | `'latest'` reads every version; the order is turned round, or is by `created_at`; the where is dropped |
| the use case's unit test | *changed:* the first case asserts the where **and** the option, `[[{ model: llmModels }, { versions: 'latest' }]]` | the use case asks for `'all'`, or for one model |

- Both repository cases store the same rows through one helper, `storeVersions`: two versions of Sonnet, the first by a clock an hour ahead, one of Haiku, and one of a model the app no longer calls.
- With the use case asking for `'all'`, all 36 integration cases stay green, so the unit case alone holds the option.

**Gates of (d) and of (e), each over the ninth's commit 7 (run), the same for both:** type check, lint, format and `make doc-lint` clean; 541 unit cases; 36 integration cases, one more than the ninth; `make migration-check` passes.

**Size of (d) and (e) over (a):**

| | (d) | (e) |
|---|---|---|
| Source | 2 files, +21 −8 | 2 files, +27 −14 |
| Tests | 3 files, +61 −37 | 3 files, +61 −37 |
| `ai.md`, `database.md` | 2 files, +17 −17, mostly lines wrapped again | 2 files, +7 −7 |

# Form (e): a method of its own

## The name

- **`aggregate` does not fit what the statement does.** An aggregate folds many rows into one figure; Drizzle's own `aggregate.ts` holds `count`, `sum`, `avg`, `max` and `min` (`repos/drizzle/drizzle-orm/src/sql/functions/aggregate.ts:19-127`). This read folds nothing: it picks one whole row of each model. For real totals the rules already give `count` and `sum`, "`sum<By>` for a grouping", and usage's other repository has `sum(where)`. The word is also taken: in this project an aggregate is "the records that must never disagree" (`docs/knowledge/architecture.md:222`).
- **`group` is the nearer of your two words.** The statement does work one model at a time. But it reads as SQL's `group by`, which cannot answer this question: it gives a model and its highest version, never the rest of that row (Decision 10). The answer is also a flat list, not groups. And here "a group" already means "a class that holds only statics and is never instantiated" (`name-carries-its-role`).
- **Neither is a database's own verb** in the sense of `verb-marks-the-kind-of-work`, whose list is `selectOne`, `insert`, `update`, `delete`, with `selectMany` for a read "by any filter". `GROUP BY` is a clause of a `SELECT`, not a statement.
- **The one name the rules give this read without a departure is `selectMany`,** forms (b) and (d). `selectLatest` departs too, by one form clause.
- **The rule edit.** All of these clauses are of the form tier, so your word is enough for this one method. Without an edit the next review meets a verb the rules do not list. `usage-rule-group-v9.diff` adds `group` to the repository's verbs (`principles/names.md`) and to its kinds of statement (`data/repositories.md`). It is not applied.

## The code

```ts
/** What a grouped read groups by, and which versions of each group it takes. */
export type LlmPricesGroupOptions = { readonly by: 'model'; readonly take: 'all' | 'latest' }

readonly group: (
  where: LlmPricesWhere,
  options: LlmPricesGroupOptions,
) => Effect.Effect<ReadonlyArray<LlmPrice>>

// its body
Match.value(take)
  .pipe(
    Match.when('all', () => db.select()),
    Match.when('latest', () => db.selectDistinctOn([llmPrices[by]])),
    Match.exhaustive,
  )
  .from(llmPrices)
  .where(DbFilter.encode(llmPrices, Where.encode(where)))
  .orderBy(llmPrices[by], desc(llmPrices.version))

// the call
prices.group({ model: llmModels }, { by: 'model', take: 'latest' })
```

## What "flexible" covers

`behaviour-only-as-asked` (strict): "a change adds only the behaviour its request names".

| Value | Asked? | Drawn |
|---|---|---|
| `take: 'latest'` | yes, parts 287 and 295; the refresh calls it | yes |
| `take: 'all'`, the history | yes, part 295, for `selectMany`; no caller | yes |
| `by: 'model'` | yes, part 295 "grouby model name". It has one value, so it chooses nothing today; it only makes the call read as a sentence | yes |
| another `by` (a day, a price) | no, I would be inventing it | no |
| another `take` (the earliest, a count) | no; a count also answers a number, a different question | no |

So (e) is no more flexible than (d) today: both offer the latest of each model, and the history.

## Its `Assumed:` line and tests

- `[N:ai] Assumed:` **the name is `group`, with `by` and `take`.** Options: (a) that; (b) `aggregate`; (c) `group` without `by`. Pick (a): `aggregate` is false of the statement, and without `by` the call does not say what is grouped. Units: the repository, the use case, their tests.
- The order of the rows and `getOne` are as in (d).
- The cases are (d)'s with the call changed. The same breaks were run on (e) and turned the same cases red.

# My recommendation

**Take (d).**
- It gives you both answers you described, the latest of each model and the full history, in one method you already know from chat.
- It is the only one of the five that departs from no rule in the table and needs no rule edit.
- Its cost is small and known: one branch and one test case that nothing uses until a page or a report shows past prices.

If you do not want the history until something shows it, (a) is the leaner one. (e) does the same work as (d) under a word that promises something else.

## If you pick (d) or (e), what moves in the Shape

Rows 8 and 11 with their code, two rows of the Tests table, one of the Examples, the counts and the size, and two sentences of Decision 13: the one that refuses `{ latest: true }` for its one caller, and the one on what (a) leaves free. The read lands in commit 5, with part 295 or 296 quoted in its message. With (e), its rule edit is one more commit.

## Unverified

- Commits 5 and 6 with (d) or (e) in them: only the end state, commit 7, was built.
- Form (ii) of (d)'s option, the `RAW` subquery and `aggregate`: reasoned from the code and rules read, not built.
- How an agent acts on `usage-rule-group-v9.diff`: no replay was run.
- The emulator's Postgres and `make check` whole: not run, as for the ninth.
