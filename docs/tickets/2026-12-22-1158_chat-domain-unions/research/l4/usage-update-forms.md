# L4: the forms of the price's update the owner asked about

What L4's `shaper` (`opus high`) returned on 2026-12-24 (307,732 tokens, 8 tool calls for this
pass) to the owner's three questions of `request.md`, part 276: the update by the model's name
with the page's listing (A), the id kept out of what an update sets by the model (B), and a
history of prices by insert (C). It tried A with B, A alone and B alone in its copy and sized C
without building it. Nothing here is decided, and `usage-shape-v4.diff` stands as it was. Where
the report names a path in the session's scratchpad, the folder's name alone is written. Kept as
returned.

---

## Pick

- **Take (A+B).** It answers both of his questions, and the update becomes what he wrote. It needs one rule line changed on his word.
- **Leave (C) out of L4.** Nothing reads a past price today. If he wants the history, it should be a step of its own.

His `updatedAt` wish already holds in v4: an unchanged price is not in the diff, so nothing is written.

## (A+B): update by the model's name, no id in the update variant

```ts
// llm-price.model.ts — now
id: Model.UuidV7Insert(LlmPriceId),
// then
id: Model.Field({
  insert: Model.UuidV7WithGenerate(LlmPriceId),
  json: LlmPriceId,
  select: LlmPriceId,
}),

// llm-price.repository.ts — now
update(set: LlmPriceSet, where: LlmPriceUpdateWhere)            // { id }
const made = yield* SchemaRowCodec.makeUpdate(LlmPrice)({ ...set, id: where.id })
….set(Struct.omit(made.row, ['id']))
// then: LlmPriceUpdateWhere goes
update(set: LlmPriceSet, where: LlmPriceWhere)                  // { model }
const made = yield* SchemaRowCodec.makeUpdate(LlmPrice)(set)
….set(made.row)

// llm-price-changes.ts — now → then
readonly update: ReadonlyArray<LlmPrice>  →  ReadonlyArray<LlmPriceFields>   // the page's listings

// refresh-llm-price.use-case.ts — then
prices.update(price, { model: price.model }).pipe(Effect.as(price))
```

**Can the Model module say it?** Yes, in one declaration.
- It is `Model.Field` (`Model.ts:143`) with `Model.UuidV7WithGenerate` (`:919`). No ready-made field does it; `Model.UuidV7Insert` (`:939`) always declares `update`.
- `fieldEvolve` cannot remove a variant: the type check refuses `update: () => undefined`.
- One use needs no helper. If chat follows, a helper pays off, and `SchemaField` in `packages/schema` is its home, beside `SchemaField.Never`.

**What "set = page" can be:**

| Call | Result |
|---|---|
| `update(listing, { model: listing.model })`, the listing as a variable | accepted |
| `update({ ...prices, model: '…' }, …)`, a fresh literal | refused, TS2353: `model` is not in the set |
| `update(listing, {})` | refused, TS2741 |
| `update({ inputNanousd: 1 }, …)` | refused, TS2739 |

At run time the extra `model` is dropped: the row made from a listing holds the four prices and `updatedAt`. One gap stays: `set` and `where` could name two different models, and nothing refuses it.

**What `refresh` returns:** `created` stays `ReadonlyArray<LlmPrice>`, and `updated` becomes the page's listings. The command prints the same text, as it reads only the model and the four prices; its `describePrice` takes `Omit<LlmPrice, 'createdAt' | 'id' | 'updatedAt'>`. Rows 7, 8, 9, 11 and 12 change; row 10 does not.

**Rules:**
- **`repository-question-is-a-where`: met.** Its text defines a key as "a field whose value names the records". `model` is not among its examples, but the catalogue item covers one row per product, and `getOne({ model })` already relies on it.
- **`write-names-its-rows`: met.** The unique index on `model` keeps it to one row, and a miss still dies.
- **`argument-shapes-derive-from-the-model`: met.** The set stays a pick of the model.
- **`effect-model-variants` (strict): departed from.** It asks for `Model.UuidV7Insert(OrderId)` for an id the insert generates. This needs a `Decisions:` line and, on his word, a change to that rule line. `data/models.md` is full at 120 lines, so the new text must fit in place.
- **Neighbours:** chat has two that omit the id by hand, not one: `ChatRepository.update` and `RunRepository.update`. As the clause is strict, they do not decide it.

**The same in chat (counted, not built):** four files, about 13 lines: the id in `chat.model.ts` and `run.model.ts`, and the omit in both repositories. Until then the codebase holds two forms, so it belongs in `Later`.

**Ran:** type check, lint, format and doc-lint clean; 539 unit cases; 29 e2e cases on my own Postgres. Against v4: 8 files, +32 −48.

## (A) alone: update by `{ model }`, the id still fed to the codec

```ts
// the set must carry the id
LlmPriceSet = Pick<LlmPrice, 'id' | keyof LlmTokenPrices>
update: ReadonlyArray<LlmPriceFields & Pick<LlmPrice, 'id'>>   // the diff joins it from the stored row
```
- **Ran:** without the id, the type check refuses `makeUpdate(LlmPrice)(set)`. With it carried along, the source compiles; I did not fix the tests it breaks.
- **Cost:** the caller passes an id that is only thrown away. The other form is today's extra `getOne` before each update.
- **Not worth taking.** It is worse than v4.

## (B) alone: update by `{ id }`, no omit

The model and the two repository lines change as in (A+B). The `{ id }` where, the diff and the use case stay as in v4.
- **Ran:** the same four checks clean; 539 unit and 29 e2e cases. 2 files, +8 −4.
- **Cost:** the same departure from `effect-model-variants`, for one line saved. It does not answer his "where.model = page.model".

## (C): each change a new row, the newest read (sized, not built)

| Unit | Now → then |
|---|---|
| `llm-price.table.ts` | unique index on `model` → plain index on `model, created_at desc, id desc`; `updatedAt` goes |
| Migration | the one `init` regenerated, as the project does until a deploy holds data; a local database is rebuilt, its prices lost until `make llm-prices` |
| Repository | `update` and its types go; `getOne` orders newest first; the whole read takes the newest row of each model |
| Diff, use case | one list, "the listings to insert"; one loop of inserts, still in one transaction |
| Meter | its code stays; it reads through `getOne` |

- **The read:** `db.selectDistinctOn([llmPrices.model]).from(llmPrices).orderBy(model, desc(createdAt), desc(id))`. The pinned Drizzle has it on the Effect client (`repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:137`).
- **Tests that change:** the table's "second row of a model" case turns into its opposite. The repository's two update cases become "the newest is read". The diff's, the use case's and the fixture change too.
- **Estimate:** about 8 source files (+35 −75), 6 test files (+45 −60), the migration and its snapshot, and about 5 docs lines.
- **Removes from this Shape:** `update`, `LlmPriceSet`, the update branch and question 2's rule detail.

**Open points:**
1. **Two refreshes at once.** Today the unique index refuses the second create. Then both insert.
   - (a) Accept a doubled row; every read still gives one price. I would take this.
   - (b) Add a column naming the previous price, unique with `model`, so the second insert is refused. `concurrent-rule-is-a-guard-in-the-write` asks for this if "a row only when the price changed" is a rule.
2. **What orders the rows.** He wrote `updatedAt`, but a row never updated only repeats its `createdAt`. I would use `createdAt`, then `id`, which `EntityOrder.newestFirst` already is.
3. **Who reads a past price.** Nobody today: I searched the code and found no reader. A usage keeps its own cost, so old bills stay right without the history.

**Rules:**
- **Eased:** `update-writes-only-what-it-changes` no longer applies, so the exception for four prices is not needed.
- **Strained:** the guard rule above, and the catalogue item of `repository-question-is-a-where`, which speaks of one row per product.
- **The Intent:** its No-gos say "No new table or column" and allow one schema change, the Run's status. Its "Preserve existing policies and behavior" does not cover this either.

**When:** a step after L4, as a data-model decision with its own Shape. L4 would then write about 110 lines only to delete them: the update method and its types, the update branch, their cases and the rule detail. That is my estimate from v4's files. If he already knows he wants the history, drawing it inside L4 saves those lines, but L4 needs a revised Shape and his word on the No-go.

## Unverified

- (C) whole: the statement was read, not run, and every line count is an estimate.
- Chat's change: counted by reading.
- The two races on (A+B): not rerun. It still writes all four prices in one statement on the same row.
- `make check`, `make test-e2e` on the emulator, and `make llm-prices` on a real stage.

I changed nothing in the tree and removed my container. v4's diffs stand as handed back. The throwaway branches are `ab` (A+B, committed) and `aonly` and `bonly` (both now empty of changes), in `usage-shape-v3`.
