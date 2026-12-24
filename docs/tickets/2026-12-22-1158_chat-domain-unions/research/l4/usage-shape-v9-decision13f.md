# Decision 13 (question 5): forms (f) `groupBy` and (g) `selectMany` with `groupBy`

*New (parts 302, 304, 305).* Over the ninth revision. "Run" and "read" mark what showed each statement. Forms (a), (b) and (e) are in `usage-shape-v9-decision13d.md`.

Your words:
- part 302: "why we pass model to selectMaybe, what if we select all, latest"
- part 304: "Don't care we will audit glosaryy." and "groupBy(['model'], {orderBy: { version})???"
- part 305: "is is better to selectMaybe({...}, {groupBy: ['model', verstion'], orderBy: ....}"

## Your question: is `selectMany` with the grouping better than `groupBy`?

**Yes, of the two.** `selectMany` is a method the rules and chat already have, the models stay in its where, so the strict rule on reads needs no exception, and without the grouping the same method answers the full history. It costs more: 52 lines added in the source against 31, and 5 cases on the read against 2.

**But I would take neither now.** You asked for "all, latest", and `selectLatest()`, form (c), says exactly that with nothing to get wrong. The reasons are under My recommendation.

## `['model', 'version']` answers every row

Each model has each version once, so every pair is its own group. Run on Postgres 18 with five stored rows, three versions of Sonnet and two of Haiku:

| Statement | Rows |
|---|---|
| `distinct on (model, version) … order by model, version` | 5: Haiku v1, v2; Sonnet v1, v2, v3 |
| `distinct on (model) … order by model, version desc` | 2: Haiku v2; Sonnet v3 |

So the latest of each model is the group `['model']` alone, with `version` in the order. The types drawn here refuse `['model', 'version']` (run).

## The table

What (f) answers, in one sentence: one row for each value of the listed fields, the first by the order given.

| | (c) `selectLatest()` | (d) `selectMany({ model }, { versions })` | (f) `groupBy(['model'], { orderBy })` | (g) `selectMany({ model }, { groupBy, orderBy })` |
|---|---|---|---|---|
| Statement | `select distinct on (model) … order by model, version desc` | the same, with `where model in ($1, $2)`; `'all'` without `distinct on` | as (c); `asc` or `desc` as the call says | as (d); `asc` or `desc` as the call says; without `groupBy`, no `distinct on` |
| Caller, the refresh | `prices.selectLatest()` | `prices.selectMany({ model: llmModels }, { versions: 'latest' })` | `prices.groupBy(['model'], { orderBy: { version: 'desc' } })` | `prices.selectMany({ model: llmModels }, { groupBy: ['model'], orderBy: { version: 'desc' } })` |
| The history | not offered | `{ versions: 'all' }` | not offered: a later `selectMany` gives it | leave `groupBy` out |
| Rows of a model the app no longer calls | read, then ignored by the comparison | not read, unless named | read, then ignored | not read, unless named |
| `repository-question-is-a-where` (strict: the key in the where) | needs the catalogue detail | met | needs the catalogue detail | met |
| its form lines | departs: `selectLatest` is no kind of statement | met | departs: `group by` is not among the kinds | bends "an order or a limit is an option of a read": a grouping is neither |
| `name-carries-its-role` (form) | departs | favours it | departs until the verb is added | favours it |
| `name-and-body-say-one-thing` (form here) | favours it | favours it | SQL's `GROUP BY` folds rows; this picks whole ones | the same, on the option's name |
| `one-concept-one-form` (form) | favours it | the option is required, chat's is not | chat's `orderBy` form | chat's form: an optional second argument, absent = every row |
| A wrong call that type-checks | none | `'all'` in the refresh | `'asc'` in the refresh | `'asc'`, or the options left out |
| Paths only a test reaches | none | 1: `'all'` | 1: `'asc'` | 4: grouped `asc`, ungrouped in either order, no options |
| Rule edits | the catalogue detail, +3 lines | none | `usage-rule-groupby-v9.diff`: the kind, the verb, the catalogue detail | `usage-rule-selectmany-options-v9.diff`: 1 line becomes 3 |
| Size over (a) | 7 files, +73 −75; source +4 −9 | 7 files, +99 −62; source +21 −8 | 7 files, +113 −87; source +31 −18 | 7 files, +184 −66; source +52 −10 |
| Integration cases | 35 | 36 | 36 | 39 |
| Patch | `usage-shape-v9-read-all-clock.diff` (new) | `usage-shape-v9-read-options.diff` | `usage-shape-v9-read-groupby.diff` | `usage-shape-v9-read-selectmany-options.diff` |

The sizes of (c), (f) and (g) include the clock fix below, +39 −30 alone; (d)'s does not hold it yet.

**Which rule lines the word bends.** `group` stays yours to audit. The edits (f) needs: the kind of statement with its meaning in `data/repositories.md`, and the bare verb `groupBy` in the repository's row of `principles/names.md`.

## Form (f), the code

```ts
/** The order of a group's prices, which says the one the group answers. */
export type LlmPricesGroupBy = { readonly orderBy: { readonly version: 'asc' | 'desc' } }

readonly groupBy: (
  by: Arr.NonEmptyReadonlyArray<'model'>,
  options: LlmPricesGroupBy,
) => Effect.Effect<ReadonlyArray<LlmPrice>>

// its body
const groups = Arr.map(by, (field) => llmPrices[field])
return db
  .selectDistinctOn(groups)
  .from(llmPrices)
  .orderBy(...groups, buildVersionOrder(orderBy.version))

// the call
prices.groupBy(['model'], { orderBy: { version: 'desc' } })
```
`buildVersionOrder` is a match over `'asc' | 'desc'`, shared by the text of both forms.

**No history here:** your words for (f) do not ask it, and `groupBy` would be the wrong name for a full list.

### The name

| Name | Cost |
|---|---|
| `groupBy`, yours, drawn | SQL's `GROUP BY` folds rows into one figure; this picks one whole row of each group. The rules need the verb and its meaning |
| `selectDistinctOn` | the exact name of the statement in Postgres and Drizzle (`repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:147`), so nothing is left to explain, and `verb-marks-the-kind-of-work` asks data access for "the database's own verbs"; long, and the repository's list needs it too |
| `selectLatest()`, form (c) | no arguments, so nothing to choose; not a verb of the list |

The rename to `selectDistinctOn`, tried on (f), type check clean (run): `s/\bgroupBy\b/selectDistinctOn/g; s/LlmPricesGroupBy/LlmPricesSelectDistinctOn/g` over its 6 files with the name, then the key moves below `insert`, as lint sorts them.

## Form (g), the code

```ts
type LlmPricesOrder = { readonly version: 'asc' | 'desc' }

/** The order of a read of many, and the groups it answers one price of each: the first in it. */
export type LlmPricesSelectMany =
  | { readonly groupBy: Arr.NonEmptyReadonlyArray<'model'>; readonly orderBy: LlmPricesOrder }
  | { readonly groupBy?: never; readonly orderBy?: LlmPricesOrder }

readonly selectMany: (
  where: LlmPricesWhere,
  options?: LlmPricesSelectMany,
) => Effect.Effect<ReadonlyArray<LlmPrice>>

// its body, over { groupBy = [], orderBy } = {}
const groups = Arr.map(groupBy, (field) => llmPrices[field])
const select = Arr.match(groups, {
  onEmpty: () => db.select(),
  onNonEmpty: (columns) => db.selectDistinctOn(columns),
})
const order = UndefinedOr.match(orderBy, {
  onDefined: ({ version }) => [buildVersionOrder(version)],
  onUndefined: () => [],
})
return select
  .from(llmPrices)
  .where(DbFilter.encode(llmPrices, Where.encode(where)))
  .orderBy(...groups, ...order)

// the calls
prices.selectMany({ model: llmModels }, { groupBy: ['model'], orderBy: { version: 'desc' } }) // the refresh
prices.selectMany({ model: ['claude-sonnet-5-5'] }, { orderBy: { version: 'desc' } })         // a history; no caller yet
```

### Why the refresh still passes the models in (g)

| First argument | Cost |
|---|---|
| `{ model: llmModels }`, drawn | the refresh names the app's two models; no exception in the strict rule |
| none, or `{}` | the exception is for "the one reader that compares the catalogue whole", but `selectMany` is open to every caller, so the type could no longer keep any read from taking the whole table. And `{}` answers **no** row today: the project's filter renders an empty where as `where false` (run: 0 rows of 5), so it needs a branch of its own |

"Select all, latest" with no where therefore belongs to a method made for that one reader: (c) or (f).

### The rule line (g) bends

"An order or a limit is an option of a read and never changes its return type." The return type stays the same, but a grouping is neither an order nor a limit. The edit adds it, says that it requires an order and answers the first row of each group, and gives the example. It is drawn, not applied.

## What the types refuse, and what they leave to the caller

| Call | Result |
|---|---|
| an empty list of groups; a group with no order; an order by `createdAt`; a group by `version` in (g) or by a price in (f); a `{}` where in (g) | refused by the type check (run) |
| `{ version: 'asc' }` | allowed: it answers each model's **first** version. Right for a question about the oldest price, wrong for the refresh |
| in (g), no options | allowed: every version, in no stated order. Wrong for the refresh |

- With a wrong call the refresh would compare the page with an old version and then try to store a version that is taken, so it would report a rival that does not exist (reasoned).
- Only the use case's unit case catches it: with `'asc'` in the refresh, all 39 integration cases of (g) stay green (run). In (c) there is no such call to write.

**If the types were wide.** With every column allowed as a group, grouping by the input price type-checks and is nonsense: run over the five rows, it answers all five, as each version has its own price.

**The order's type.** Drizzle's object form can be had without the kernel's `relations`: `DBQueryConfigOrderByObject` over the table's columns (run: it type-checks). Chat's own type, `SelectOptionsOf`, needs `llm_prices` added to `relations`, 2 lines (run: it type-checks). Both accept an order by `createdAt`, the wrong one of Decision 10. Both also need the `DbOrder` helper back in `packages/db`, which Decision 12 removed, or its like. So the type here is our own, in the same shape, with `version` alone.

## Assumed

- `[N:ai] Assumed:` **the groups are a list of `'model'` alone.** Options: (a) that; (b) every column, the "flexible" of part 296. Pick (a): the list has your shape and grows by one word when a caller needs it; (b) lets calls through that answer nonsense. Units: the repository.
- `[N:ai] Assumed:` **the order names `version` alone, `asc` or `desc`, and a grouping requires it.** Options: (a) that; (b) `desc` alone, which refuses the wrong call but leaves an option that chooses nothing; (c) Drizzle's form over every column. Pick (a). `repository-question-is-a-where` on a missing order: "an unstated order is a wrong answer". Units: the repository, its test.
- `[N:ai] Assumed:` **in (g) the options may be left out,** as in chat, and an order may stand alone. Options: (a) that; (b) both together or none, which has two paths fewer but refuses an ordered history. Pick (a). Units: the repository, its test.
- `[N:ai] Assumed:` **in (g) the refresh names its models.** The table above has the other option. Units: the use case.
- `[N:ai] Assumed:` **the options are `LlmPricesGroupBy` and `LlmPricesSelectMany`.** `argument-shapes-derive-from-the-model` names such a type "with the method in place of `Where`". No neighbour in the modules: `git grep 'Options'` over `application`, `packages` and `kernel` finds only the kernel's `SelectOptionsOf`. Units: the repository, the use case's test.

## Folded in from the review of (d) and (e)

- **`case-owns-its-environment` (strict): "A clock is moved only in a case about a delay or an expiry".** The ninth breaks it in two cases, `getOne`'s and the read's. Fixed in (f), in (g), in the new patch of (c), and alone for (a) in `usage-shape-v9-clock.diff`. `insert` mints the time itself, so the rows go in by the test's own database client with a stated `createdAt`. That is allowed: "A test reaches records as its case needs" (`one-repository-per-record`), and chat's repository cases store their rows so (read).
- **One set of rows for both reads.** `getOne`'s case now stores through the same `storePrices` as the read's.
- **The doc comment** keeps what `LlmPriceChanges.diff` relies on: a model with no price is absent from the answer.
- **The recorded call is compared by named fields:** `{ by, options }` in (f), `{ options, where }` in (g).
- **(d) and (e)** still need the clock fix, the named fields and the type's name if one of them is taken. I did not redraw them.

## Tests

On `postgres:18-alpine` in a container of mine, now removed. Every break was run and seen red.

| Form | Case | Red when |
|---|---|---|
| (f), (g) | grouped by model, version `desc`: the latest version of each model, whatever its clock | the order is dropped; the two directions are swapped; `distinct on` is dropped; the order is by time |
| (f), (g) | grouped by model, version `asc`: the first version | the directions are swapped; `distinct on` is dropped; the order is by time. It stays green with the order dropped, by the rows' luck |
| (g) | ungrouped, version `desc` and `asc`: every version, in that order | `distinct on` is applied to it; the directions are swapped; by time; for `desc`, the order is dropped |
| (g) | no options: every version of each model named, and of no other | `distinct on` is applied to it; the where is dropped |
| (g) | the where, in all its cases | the where is dropped |
| all | `getOne` is the latest version | its order is by time |
| (f), (g) | the use case's first unit case, on the recorded call | the refresh asks for `asc`; in (g) also: leaves the options out, or names one model |
| (c) | each model's latest version, one the app no longer calls too | the order is by time; `distinct on` is dropped |

**Gates (run), each over the ninth's commit 7:** type check, lint, format, `make doc-lint` and `make migration-check` clean, 541 unit cases, for the clock fix, (c), (f) and (g). Integration cases: 35, 35, 36, 39. `make doc-lint` also passes over each rule diff.

Both (f) and (g) are built whole, each as its own patch over the two main diffs, so either can be taken without the other.

## My recommendation

**Take (c), `selectLatest()`.** It is what you wrote in part 302: "select all, latest".
- The app asks this question in one place, and always the same way: all models, latest version.
- (c) cannot be called wrongly. Every flexible form lets the refresh ask for the wrong version, and only one test would notice.
- It is the smallest: 5 source lines fewer than the drawn form.
- Its cost is your yes to three lines in the rule on reads: a price list that keeps its history counts as a catalogue, read by its latest row for each product.

This changes what I said last time, when I recommended (d). Building the flexible forms showed that their extra paths serve only tests today, and that they add wrong calls.

**If you want the flexible read now, take (g), not (f):** no exception in the strict rule, chat's own shape, and the history comes with it. If a page of past prices comes later, `selectMany(where, { orderBy })` can be added beside (c) then, in chat's form.

## What moves in `usage-shape-v9.md`

**For (f) or (g):**

| Line | What |
|---|---|
| `:5`, `:180` | what waits for the owner; the counts |
| `:93` | Decision 10's row on the clock stays; it is why the order is by `version` |
| `:132-150` | Decision 13 whole: the drawn form, the pick and its cost; the bullet "Why no second argument for latest", which (g) overturns |
| `:184`, rows 8 and 11 | which form the rows draw; the read's name and the use case's call |
| `:340`, `:348`, `:364`, `:416` | the types, the signature, the statement, the call. (f) drops `LlmPricesWhere` |
| `:489-492`, `:512` | the read's cases and `getOne`'s, no clock moved; the unit case's recorded call |
| `:520`, `:561`, `:563` | the docs' lines; (f) drops the phrase on `LlmPricesWhere` |
| `:595-596` | the example on the latest price; (g) adds one on the history |
| `:614`, `:630-634` | the `Assumed:` line on the read's name; question 5 |
| `:646` | the rule edit as a commit of its own |
| `:661` | "No timeout, retry, cap or option is added": the order is an added option; for (g) the grouping and the history too, each with your words |
| `:672-682`, `:713-717` | the size; the counts, 36 or 39 integration cases from commit 7. The read lands in commit 5, whose own counts are not built |

**For (c):** the same lines, less those on options.

**For every form, the clock fix:** `:489-490`, and the source of `getOne`'s case.

**For every form, one false sentence, `:605`** ("one statement would commit whole by itself"). A conditional insert of a list skips the row that is taken and stores the others, so a list needs the transaction as much as the loop does (`research/repositories/insert-one-or-many.md:24`, read; not rerun by me). The line becomes:

> several new prices are **one insert each**, inside the transaction. Options: (a) one a call; (b) a list in one statement. Pick (a): the refused insert names its own row, where a list must find it by comparing what it sent with what came back, and an empty list needs no branch. Both need the transaction: `on conflict do nothing` skips the taken row of a list and stores the others.

**The other places that say "stores nothing":**
- Decision 10's table, Decision 11 (`:11`, `:107`, `:116`) and the use case's comment speak of the refresh, which runs inside `transaction.run`. They are true. At `:11` I would add "its transaction rolls back".
- The comment on the repository's `insert`, "fails, storing nothing", is true without a transaction as well: it inserts one row, and that row is not stored. The rows of earlier calls are the transaction's matter. I would leave it.
- `database.md`'s "rolled back whole" is the refresh's too. "rolled back whole by its transaction" would say why.

## Unverified

- Commits 5 and 6 with any of these forms: only the end state, commit 7, was built.
- What the refresh does with a wrong order: reasoned from `LlmPriceChanges.diff`, not run.
- The emulator's Postgres and `make check` whole.
- How an agent acts on the rule edits: no replay was run.
