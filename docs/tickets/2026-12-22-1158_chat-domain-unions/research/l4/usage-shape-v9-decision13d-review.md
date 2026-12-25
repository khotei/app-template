# L4's Decision 13, forms (d) and (e): the review, with each finding's end

What a workflow of four `reviewer`s returned on 2026-12-24 for
[usage-shape-v9-decision13d.md](usage-shape-v9-decision13d.md) and its two patches: a Rules pass
(`opus medium`) and a Design pass (`opus high`), each then read by a refuter (`opus medium`); 593,493
tokens, 81 tool calls. Under each finding: its refuter's verdict, then how the main session ended it
(`review.md`, step 4). The owner has picked no form; since this review he asked about two more
(parts 304 and 305 of [request.md](../../request.md)), which the `shaper` draws with these ends.

## The Rules pass

### R1 — form e, `rules-agree-where-they-meet` (strict)

- **Where:** usage-rule-group-v9.diff: names.md:58
- **What:** The edit adds `group` as a repository verb to name-carries-its-role. Six lines above, that rule defines a group as a class that holds only statics. "A word keeps one sense across the set" then fails inside one rule. The decision file files this clash only under the form clause one-concept-one-form.
- **Harm:** The set itself gives one word two senses.
- **Fix asked:** Drop the edit, or pick another verb. If the owner insists, name the bent line in the commit message.
- **What showed it:** names.md:52 and :58; typescript.md:18 has the same definition.
- **Refuter:** stands in part. The clash is real: names.md defines a group as a class of statics, and the edit puts a verb `group` into the same rule's table. The strict harm is overstated. The set already uses 'group' in several plain senses, so a code verb in a verb list is mainly the form-tier pun of one-concept-one-form. The decision file already names that pun and quotes the names.md definition. Its conclusion holds: (e) should not go in without the owner's explicit word. What showed it: .claude/rules/principles/names.md:52 and :58; .claude/rules/typescript/typescript.md:17-19. Other senses already in the set: principles/records.md:45-48 (a group of writes), principles/steps.md:43 (a group of steps), effect/functions.md:22 (a handler group). rules-for-rules/set-and-loading.md:17-28 is strict: 'a word keeps one sense across the set'. usage-shape-v9-decision13d.md, 'The name', last sentence of the `group` bullet.
- **End:** The owner's word of part 304 ("Don't care we will audit glosaryy") takes the clash of the word off the table; the audit of the glossary is a `Later` line. The rule edit his name needs is drawn again by the `shaper`, the meaning written once.

### R2 — form e, `line-read-two-ways-has-an-example` (strict)

- **Where:** usage-rule-group-v9.diff: repositories.md:23, names.md:58
- **What:** "group (the rows each value of one field takes)" can mean every row per value, one row per value, or nested groups. It has no example. The same gloss is written in both files, against one-home-per-requirement (strict).
- **Harm:** The next `group` may answer nested groups or totals, which already have `sum<By>`.
- **Fix asked:** Keep the gloss in repositories.md alone, with a wrong → right example. names.md gets the bare verb.
- **What showed it:** Both hunks read; verb-marks-the-kind-of-work has "`sum<By>` for a grouping".
- **Refuter:** stands. The gloss is written in both files and has no example. It also misdescribes the method: 'the rows each value of one field takes' fits `take: 'all'` only. The one production call, `take: 'latest'`, returns one row per value. What showed it: usage-rule-group-v9.diff, both hunks. .claude/rules/rules-for-rules/layers-and-form.md:76-82 (strict). one-home-per-requirement (strict). verb-marks-the-kind-of-work already has '`sum<By>` for a grouping' (names.md:82).
- **End:** Fix, sent to the `shaper` for the rule diff of the forms it now draws: the meaning in `repositories.md` alone, with a `wrong → right` example of one flat list.

### R3 — form d, `absence-spelled-by-its-kind; one-concept-one-form` (form)

- **Where:** application/supporting/usage/infra/data/llm-price.repository.ts:23,40-43
- **What:** The option is required, with a word for "everything". The owner said "without this return full list". The rule spells a narrowing a caller may leave out as an absent key. Both chat `selectMany` take `options?`.
- **Harm:** A plain `selectMany(where)` does not mean what it means in chat.
- **Fix asked:** Use `options?: { readonly versions: 'latest' }`, absence being every version, chosen by a total match on presence (`UndefinedOr.match`).
- **What showed it:** chat.repository.ts:47-50; message.repository.ts:94-97. Counter-precedent the file misses: usage's `selectOne` requires its options (llm-usage.repository.ts:60-63). A forgotten option stays harmless: `diff` takes the first row of a model (llm-price-changes.ts:29).
- **Refuter:** stands in part. What stands: the required option departs from the owner's 'without this return full list' and from both chat `selectMany`. The decision file already says both, in its table cell and its `Assumed:` line. What falls: absence-spelled-by-its-kind says how to spell a narrowing the caller may leave out, not that this one must be optional. Its strict clause says a value always present is a required field, so (d) meets it. one-concept-one-form counts neighbours in the same folder or module. The only one there, usage's `selectOne`, requires its options, so it favours (d). Optional or required is a question for the owner, not a rule break. The claim that a forgotten option is harmless is right, but only because the read is newest first. What showed it: .claude/rules/effect/schemas.md:54, :58, :77-79; .claude/rules/principles/words.md:39-48. Copy: application/core/chat/infra/data/chat.repository.ts:47-50, message.repository.ts:94-97, application/supporting/usage/infra/data/llm-usage.repository.ts:60-63, domain/llm-price/llm-price-changes.ts:27-28 (`Arr.findFirst`), llm-price.repository.ts:90. request.md, part 295.
- **End:** Stands in part, as its refuter says: no rule makes the option optional, the owner's words do. His part 305 now puts the group keys and the order as options of `selectMany`; the `shaper` draws that option optional, absent meaning every row the where names.

### R4 — form both, `minimal-inside-each-unit` (form)

- **Where:** usage-shape-v9-decision13d.md, "My recommendation"
- **What:** "The only one of the five that departs from no rule in the table" holds because the table omits this rule. By its definition, a branch no production path reads is dead code, and `'all'` has only its test. The file discusses the missing caller only under behaviour-only-as-asked.
- **Harm:** The owner picks without seeing the line his pick bends.
- **Fix asked:** Add the row: (d) and (e) depart until a caller exists. On his yes, the message names this line, its cost and part 295.
- **What showed it:** simplicity.md, Applicability "Dead code is code…"; the only `'all'` call is llm-price.repository.e2e.ts:162-165.
- **Refuter:** stands. No production path reads the `'all'` branch, and the rule calls that dead code. The table has no row for this rule, so 'departs from no rule in the table' is literally true but misleads. It is a matter of disclosure, not a blocker. The file has a whole section, 'The history has no caller', and the owner's pick would settle it. What showed it: .claude/rules/principles/simplicity.md:24-26 and :37-38 (form). In the copy's diff the only call with `versions: 'all'` is llm-price.repository.e2e.ts:162-165; the use case passes 'latest' (refresh-llm-price.use-case.ts:32). The Shape says of past prices 'Nothing reads it yet' (section 'Added behaviour').
- **End:** Fix in the file that replaces this one: the row is added. With the option absent the history is the method's plain read and no arm of its own.

### R5 — form file, `repository-question-is-a-where` (form)

- **Where:** usage-shape-v9-decision13d.md, table, row "the same rule's form clause"
- **What:** The plain "met" for (d) rests on an analogy. The rule makes "an order or a limit" an option, and `versions` is neither: it picks which rows come. The prose says "as a limit would", the cell does not. The strict cell is right: the key stays required.
- **Harm:** A later review can raise it again.
- **Fix asked:** Write "met, reading `versions` as an option like a limit" in the cell. variation-is-a-value supports that reading.
- **What showed it:** repositories.md, first Applicability item; units.md, variation-is-a-value.
- **Refuter:** refuted. The cell is about the form clause 'one method per kind of statement'. (d) meets it as written: there is one select-many method. That does not depend on reading `versions` as a limit. The Applicability line about an order or a limit lists what is an option of a read; it does not forbid others. The return type does not change either. Naming the analogy in the cell would only be a clarification, and the prose already does it. What showed it: .claude/rules/data/repositories.md:22-23, :34, :52-54. Copy: llm-price.repository.ts:40-43, one method and one return type. .claude/rules/principles/units.md:65-70 asks for a value the method takes.
- **End:** Refuted by its refuter; nothing changes.

### R6 — form file, `claim-only-what-was-seen` (strict)

- **Where:** usage-shape-v9-decision13d.md, "It is not chat's kind of option"
- **What:** `SelectOptionsOf` is said to hold an `orderBy` that "never changes which rows come". That is true of chat's `selectMany`, false of usage's `selectOne`, where the order decides which row is answered.
- **Harm:** It hides the nearest precedent for an option that picks the row.
- **Fix asked:** Limit the sentence to chat's `selectMany` and cite `LlmUsageRepository.selectOne`.
- **What showed it:** llm-usage.repository.ts:59-63 ("The first usage `where` selects, in the order `options` names"), :75-77; kernel/data/relations.ts:41-43.
- **Refuter:** stands. The file states it of the type `SelectOptionsOf` in general ('never changes which rows come'). Usage's `selectOne` hands the same type to `findFirst`, where the order decides which row is returned. The error weakens the author's own case, because this is the nearest precedent for (d). What showed it: Copy: application/supporting/usage/infra/data/llm-usage.repository.ts:59-63 and :75-77 (`findFirst({ orderBy, where })`); kernel/data/relations.ts, `SelectOptionsOf`. usage-shape-v9-decision13d.md, bullet 'It is not chat's kind of option'.
- **End:** Stands; the kept file stays as it returned, and the sentence is corrected in the file that replaces it, which cites `LlmUsageRepository.selectOne`.

### R7 — form both, `assertion-sees-what-it-claims` (form)

- **Where:** application/supporting/usage/__tests__/use-cases/refresh-llm-price.use-case.test.ts:25,33,70-72
- **What:** A recorded call is asserted as a bare tuple `[where, options]`, which the rule forbids. The neighbours record `{ options, where }`.
- **Harm:** A failure names a position, not a field.
- **Fix asked:** `selectMany: (where, options) => … Arr.append(all, { options, where })`, and assert named fields.
- **What showed it:** user-chat-controller.test.ts:100,107; chat-context-reader.test.ts:39,73; llm-usage-period-calculator.test.ts:38-47.
- **Refuter:** stands. The assertion compares `[where, options]`, a recorded call as a bare tuple, which is the rule's own example of what not to write. Three neighbours that record the same two arguments use `{ options, where }`, one of them in this module. The harm is small, since each element is an object with named fields. Tier: form. What showed it: .claude/rules/tests/verdicts.md:54-58 and the Tier line. Copy: refresh-llm-price.use-case.test.ts:27, :33-34, :70-72. Neighbours: user-chat-controller.test.ts:88-107, chat-context-reader.test.ts:22-40, llm-usage-period-calculator.test.ts:20-52. (e)'s diff has the same tuple.
- **End:** Fix, sent to the `shaper`: a recorded call is asserted by named fields.

### R8 — form both, `behaviour-only-as-asked` (form)

- **Where:** usage-shape-v9.md:661
- **What:** "No timeout, retry, cap or option is added" turns false with (d) or (e). The list of what moves in the Shape omits this section.
- **Harm:** The plan would deny the option it adds.
- **Fix asked:** Add the section to that list, stating what the app loses without the history (today nothing).
- **What showed it:** usage-shape-v9.md:661; decision file, "what moves in the Shape".
- **Refuter:** stands. The Shape says no option is added, which is false once (d) or (e) is picked. The decision file's list of what moves does not name that section. The rule wants each addition stated with what is lost without it. What showed it: usage-shape-v9.md:661 under 'Added behaviour (`behaviour-only-as-asked`)'. usage-shape-v9-decision13d.md, 'If you pick (d) or (e), what moves in the Shape'. .claude/rules/principles/simplicity.md:78-80 and :94-95 (that part is form).
- **End:** Fix, sent to the `shaper`: the Shape's section on added behaviour and the pick's lines are in the list of what moves.

### R9 — form e, `minimal-inside-each-unit` (form)

- **Where:** usage-shape-v9-read-group.diff, `LlmPricesGroupOptions`
- **What:** `by: 'model'` has one value and chooses nothing, as the file admits. Part 295 asked it of `selectMany`, not of a new method.
- **Harm:** One more concept at every call.
- **Fix asked:** Drop `by`; if the call then reads wrong, the name `group` is at fault.
- **What showed it:** The type and `selectDistinctOn([llmPrices[by]])` in the diff.
- **Refuter:** stands. `by` has one possible value, so it is an argument and an indexed column that choose nothing, and the file admits it. One softening: part 296 does ask for a method 'with where and options' and calls it 'flexible', so some option was asked for, but not a one-valued one. What showed it: usage-shape-v9-read-group.diff: `LlmPricesGroupOptions = { readonly by: 'model'; … }`, `selectDistinctOn([llmPrices[by]])`, `orderBy(llmPrices[by], …)`. Decision file, 'What "flexible" covers', row `by: 'model'`. request.md, parts 295 and 296. simplicity.md:16-19 (form).
- **End:** Moot for (e) as drawn; in the owner's form of part 304 the keys are a list he asks for, typed and judged by the `shaper`.

### R10 — form file, `verb-marks-the-kind-of-work` (form)

- **Where:** usage-shape-v9-decision13d.md, "gives the verb" and "Neither is a database's own verb"
- **What:** This rule is cited for a repository's method, yet it says "A role's own verbs hold for its methods in place of this list". The verdicts stand, through name-carries-its-role.
- **Harm:** The citation does not bind here.
- **Fix asked:** Cite name-carries-its-role. For `aggregate`, also cite the glossary, which lists it to avoid.
- **What showed it:** names.md, verb-marks Applicability; docs/knowledge/glossary.md:212.
- **Refuter:** stands in part. The Applicability does say a role's own verbs hold in place of this list, so name-carries-its-role is the binding citation. But the quoted line is the rule's own 'Data access' bullet, which names `selectOne`, `insert` and `selectMany`. It agrees with the Repository row, so citing it misleads nobody and changes no verdict. The glossary half stands: the file argues against `aggregate` without citing the entry that lists it to avoid. What showed it: .claude/rules/principles/names.md:85-86, :89-90, :58. docs/knowledge/glossary.md:212 ('_Avoid_: aggregate (the verb), total, summarise').
- **End:** Stands in part; the citation is corrected in the file that replaces this one.

### Checked with no finding

- Assumed: (d) order of the rows, by model then newest version: open (taste) for newest or oldest first in the history. By `version`, not `created_at`, is decided: Decision 10 and application/CLAUDE.md "a price's reads order by its `version`". `distinct on` forces the order for 'latest'.
- Assumed: (d) the option is required, and is a word: against intent. The owner's "without this return full list" and the form clause of absence-spelled-by-its-kind both point to an absent option. The file names the departure openly; see R3.
- Assumed: (d) `getOne` stays a statement of its own: decided. name-carries-its-role: "`getOne` for a read of one record whose absence fails"; a fold would need the owner's yes under minimal-inside-each-unit.
- Assumed: (e) the name is `group`, with `by` and `take`: open. The owner offered both words and picked none; without his explicit word the rules decide against it (R1, one-concept-one-form, name-carries-its-role).
- Table, repository-question-is-a-where, strict row: right in all five. (a), (b), (d) and (e) require the model as a list; (c) needs the detail, as the catalogue exception describes one row per product.
- Table, name-carries-its-role: right in all five; `selectLatest` and `group` are not in the Repository row, `selectMany` is.
- Table, name-and-body-say-one-thing: right in all five; neither form writes or sends, so only the form clause applies.
- Table, one-concept-one-form: right for (a), (b), (c) and (e); for (d) right on the verb, with the required option noted as a difference.
- Table, one method per kind of statement: (a), (b), (c) and (e) right; (d) see R5.
- variation-is-a-value: quoted correctly; reading latest and history as one question with one answer type holds. It has no row in the table, and it would count against (a) once a history is added.
- choice-over-a-closed-set-is-total and effect-module-for-the-shape: met in (d) and (e) by Match.value, a Match.when per case and Match.exhaustive.
- behaviour-only-as-asked: part 295 is a question and the owner has picked nothing, so it is not yet a request. The file says so correctly: his pick makes the history asked, and the message must quote it.
- behaviour-lands-with-its-failing-test: the new integration case covers 'all', and the unit case asserts the option. The red runs are claimed by the file; I did not rerun them.
- Integration cases: real Postgres, compared through assertSchemaEquals, a determined order (unique model and version). No case is removed.
- storeVersions: a setup of several calls shared by two cases of one file, which test-support-lives-with-its-users allows; each case runs it on its own TestClock.
- usage-rule-group-v9.diff: applied to a scratch copy, `wc -l` gives 112 for repositories.md and 107 for names.md, both within 120. It holds no project symbol, path or link, so rule-reads-whole-alone is met but for the ambiguity in R2. line-earns-its-place: a judgement, no replay run.
- docs/knowledge/ai.md and database.md: the changed lines say what the code does, in (d) and in (e). No `selectLatest` is left in the copy outside docs/tickets.
- Drizzle at the pin: DBQueryConfig has columns, where, extras, orderBy, offset, limit, with, then strategy and comment; no distinct on or group by. RAW exists; aggregate.ts holds count, avg, sum, max and min.
- Part 299: LlmPriceChanges.diff leaves out a model whose prices equal its latest stored ones; neither form changes it.
- Rules read with no finding: arguments, choices, units, steps, functions, words, typescript, effect/functions, effect/modules, comments, tests/{backend,cases,doubles,effect,levels,source,verdicts}, always/*, rules-for-rules/*; .claude/CLAUDE.md and application/CLAUDE.md. Exceptions are the findings above.

### Not judged

- Form (e) as built code: only its diff was read; the copy holds (d).
- The gates, test counts and red runs the decision file reports: claimed, nothing was run.
- These loaded rule files were opened only in part or by their headings, so they are inconclusive: data/models, data/tables, effect/errors, effect/layers, effect/schemas, principles/{deliveries,failures,flows,imports,module-edges,module-flows,modules,writes}. principles/{services,records,business-rules} were read with long lines cut.
- The name `LlmPricesOptions` against argument-shapes-derive-from-the-model: its naming clause speaks of a filter's types, and whether it reaches a read's options is unclear.
- case-owns-its-environment, "a clock is moved only in a case about a delay or an expiry": the ninth already moves the clock in these cases; (d) and (e) only move it into storeVersions.
- How an agent acts on the edited rule lines: no replay was run.
- The ninth revision itself, beyond the units these two forms touch.

### Its recommendation

I would take (d), because it is the owner's own description, uses a verb the rules list, needs no rule edit, and keeps the model required in the where; (e) does the same work under a word the rules already use for something else. The option should be optional, its absence meaning every version: that is what he said (\"without this return full list\"), it is how both chat `selectMany` read, and a forgotten option costs extra rows, not a wrong price, since the comparison takes the first and newest row of each model. If he does not want a history branch before something calls it, (a) is the form to keep, at the cost of one form departure on its verb.

### The refuter on the rest

- **checkedClean: order by `version` is 'decided':** stands in part. The pick is sound, but one of its two grounds is circular. The quoted CLAUDE.md line is written by the Shape itself and is not in the project's file today. What decides it is Decision 10, resting on the owner's yes to the `version` guard. He asked about createdAt again in part 297, then said in part 299 that he had meant something else. What showed it: `a price's reads order by its `version`` is at application/CLAUDE.md:106 of the copy. A case-insensitive grep for 'price|version' over /Users/v/lab/app-template/application/CLAUDE.md, and a git grep for the line at the copy's HEAD~1, found nothing. request.md, parts 297 and 299.
- **checkedClean: the other cells for (d) and (e):** stands. I went through both columns. The strict where row, name-carries-its-role, name-and-body-say-one-thing, one-concept-one-form, the statements, the callers and the rule-edit row match the diffs and the rules. The sizes add up. An empty list of models matches no row. The Drizzle claims hold at the pin. What showed it: `git diff --numstat` in the copy sums to +99 −62, source +21 −8. `git apply --numstat` on form (e)'s diff sums to +95 −58, source +27 −14. repos/drizzle/drizzle-orm/src/relations.ts:659-708 and :1617. sql/functions/aggregate.ts:19-127 has only count, avg, sum, max, min and their distinct forms. sql/expressions/conditions.ts:298-303 renders an empty list as `1 = 0`. Gates, test counts and red runs: unverified, I ran none.
- **recommendation:** stands in part. I agree with (d) if the owner wants the history now: it is the form he described, it keeps the models required in the where, it uses a listed verb and it needs no rule edit, while (e) adds a misleading word and a one-valued option; if he does not, (a) is the leaner form, as the reviewer says. I do not agree that the rules make the option optional: his words and chat pull that way, usage's own `selectOne` and a call that says what it reads pull the other, so it should be put to him as its own yes-or-no question. What showed it: request.md, part 295. Copy: llm-usage.repository.ts:60-63 against chat.repository.ts:47-50. effect/schemas.md:54 and :58.

### What the refuter found missed

- /private/tmp/claude-501/s/081770698815/scratchpad/l4v9d-check/application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:35,38 (forms d and e) — case-owns-its-environment, strict: 'A clock is moved only in a case about a delay or an expiry, inside that case' (.claude/rules/tests/verdicts.md:45). The new 'every version' case moves the clock through `storeVersions` and is about neither. The reviewer put this under 'not judged' and said the forms only move existing clock steps into the helper, but they add one more case that moves it. The ninth revision already does this in the `getOne` case (:113-115) and the old `selectLatest` case. Plainer fix: store the earlier Sonnet row with an explicit `createdAt`, as line 34 of the same helper already does for the `gone` row. Otherwise the rule needs a detail for a case about the order of stored times. Shown by reading; no test run.
- /private/tmp/claude-501/s/081770698815/scratchpad/l4v9d-check/application/supporting/usage/infra/data/llm-price.repository.ts:23 (d), and `LlmPricesGroupOptions` in usage-shape-v9-read-group.diff (e) — argument-shapes-derive-from-the-model, form: a type that no derivation gives is 'named as that unit's filter is, with the method in place of `Where`' (.claude/rules/principles/arguments.md:32-34). `LlmPricesOptions` names no method. The reviewer left it unjudged as unclear, but the rule's Subject is 'the type of an object that a … repository takes', which covers an options object. The nearest existing name is the kernel's `SelectOptionsOf`. The decision file has no `Assumed:` line for the type's name, for `versions` or for its two words, and shows no neighbour or search, which one-concept-one-form asks of a name proposed in a plan (.claude/rules/principles/words.md:61-62).
- /private/tmp/claude-501/s/081770698815/scratchpad/l4v9d-check/application/supporting/usage/infra/data/llm-price.repository.ts:36-39 (d; the same in e) — the doc comment loses a stated behaviour. The ninth's `selectLatest` said 'a model with none left out'; the new text does not say that a named model with no price is missing from the answer. `LlmPriceChanges.diff` relies on it to give version 1 (llm-price-changes.ts:27-30). Small; shown by the removed line in the diff. Fix: keep the clause.
- usage-rule-group-v9.diff, repositories.md hunk (e) — listing `group` as a kind of statement beside 'select many' gives one kind two methods: with `take: 'all'` the statement is a plain `select … where … order by`. The decision file says so in its name-and-body-say-one-thing cell ('a plain ordered read') but not in the 'one method per kind of statement' cell, which only says `group` is not among the kinds. The rule edit would therefore not end the departure for `'all'`.
- usage-shape-v9-decision13d.md, 'what moves in the Shape' (d and e) — besides the 'Added behaviour' section (R8), the list omits the places that state and ask the pick: 'My pick: (a)' and its cost (usage-shape-v9.md:146-147), and question 5's option list with 'Do we take (a)?' (from :630). Left as they are, the Shape would recommend (a) while drawing (d). Shown by reading those lines.

## The Design pass

### D1 — form both, `minimal-inside-each-unit` (Strong)

- **Where:** docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v9-decision13d.md:16-32 and :157-164 (the table and the recommendation)
- **What:** The note says (d) is "the only one of the five that departs from no rule in the table", but the table leaves out this rule's form clause: "Dead code is code ... that no production path, caller of the API or operator reads and no published interface offers on purpose. It goes with its tests". The `'all'` arm and its test case match that text. Only the owner's pick makes the arm 'offered on purpose'.
- **Harm:** The owner chooses on a claim of no departure, and a later whole-code review can delete the arm.
- **Fix asked:** Add a table row: (a), (b) and (c) meet the clause; (d) and (e) stand on the owner's word. The commit's `Decision:` names the clause as well as part 295.
- **What showed it:** Shown: `git grep selectMany` in the copy finds one production caller, refresh-llm-price.use-case.ts:32, with 'latest'. A grep for `minimal-inside` and `dead code` in both v9 notes finds nothing.
- **Refuter:** stands in part. Stands: the table has no row for the dead-code clause of `minimal-inside-each-unit`, and the `'all'` arm fits its text until the owner picks it. A row, and the clause named in the commit, are fair. Falls: the harm is overstated. The note says "no rule in the table", so its claim is literally true. It also tells the owner several times that the history has no caller, and names `behaviour-only-as-asked` for it. Once he picks (d), his word is recorded in the message, so a later review has a basis to keep the arm. This is a form clause and an omission in the note, not `Strong`. What showed it: /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v9-decision13d.md: the lead ("Its cost is the history branch, which nothing in the app calls yet"), the table row "The history of a price", the section "The history has no caller", and the recommendation. The rule's Tier reads "form: the plainest body, and dead code removed". `grep 'minimal-inside\|dead code' usage-shape-v9*.md` finds nothing. In the copy the only production caller is refresh-llm-price.use-case.ts:32, with 'latest'.
- **End:** As R4.

### D2 — form d, `design` (Strong)

- **Where:** application/supporting/usage/infra/data/llm-price.repository.ts:22-23 (form d)
- **What:** Keep the option required. With an optional `{ latest: true }`, a caller that forgets it still compiles. For today's caller that costs extra rows only: `diff` walks `listed` and takes the first stored row of a model, and rows come newest first, so there is no wrong price and no doubled insert. The safety rests on the row order alone. (1) If the order were also turned round, with v1=2000, v2=2010 and the page at 2000, `diff` equals v1 and stores nothing, so 2010 stays billed. With the page at 2010 it asks for version 2 again and is refused with LlmPriceVersionTakenError on every rerun. (2) A later caller that builds a map by model, last row winning, gets the oldest price.
- **Harm:** A default of 'all' is harmless today and a silent wrong price for the next caller.
- **Fix asked:** Take (i) as drawn. In the note, limit "extra rows, not a wrong price" to this caller.
- **What showed it:** Shown by lines read: llm-price-changes.ts:27-36 (`filterMap` over `listed`, `findFirst` over `stored`); the repository's `orderBy(model, desc(version))`. Cases (1) and (2) are reasoned, not run.
- **Refuter:** stands in part. The reasoning is right, both cases included. `diff` takes the first row of a model, so an oldest-first full list would compare with version 1: either it stores nothing, or it asks for version 2 again and is refused on every rerun. But this is no defect of the patch. Form (d) already draws the option required, and form (ii) is not built. The note's sentence is already limited to the refresh ("the refresh takes the first row of a model"), so the asked fix is at most a clarification. `Strong` (cost already in the diff) is the wrong rating. It is an argument for (i). What showed it: /private/tmp/claude-501/s/081770698815/scratchpad/l4v9d-check/application/supporting/usage/domain/llm-price/llm-price-changes.ts:26-36 (`Arr.findFirst(stored, …)`, `version: row.version + 1`); infra/data/llm-price.repository.ts:23 (`versions` required) and :90 (the order). Decision file, section "Why this form of the option in (d)", bullet "The case for (ii)". By reading; the two cases were not run.
- **End:** Kept as the case for a required option, put to the owner with the form of part 305: an absent option costs today's caller extra rows, and a later caller a wrong price only if the order is also turned.

### D3 — form e, `behaviour-only-as-asked` (Strong)

- **Where:** usage-shape-v9-read-group.diff, llm-price.repository.ts: `LlmPricesGroupOptions` and `db.selectDistinctOn([llmPrices[by]])`
- **What:** `by` has one value and chooses nothing, yet the body indexes the table with it. Widening the type by one word (`by: 'model' | 'inputNanousd'`) should compile and answer nonsense: the highest version among all rows of one input price, across models. `take: 'all'` is a plain ordered read, so a later `selectMany({ model })` would be the same question under a second name.
- **Harm:** The flexibility is only apparent, and it opens a mistake the type check accepts.
- **Fix asked:** Drop (e). If it is kept, write `llmPrices.model` in the body and drop `by`.
- **What showed it:** Shown: the patch's body. The nonsense answer is reasoned from `distinct on` with `order by <by>, version desc`; not compiled.
- **Refuter:** stands in part. The design point stands, and is now shown rather than reasoned: with `by` widened to `'model' | 'inputNanousd'` the same chain passes the type check and renders `distinct on (inputNanousd)`, one row per input price across models. Falls: the rule cited. `behaviour-only-as-asked` is not broken by `by: 'model'`, since part 295 says "grouby model name" and part 296 "Flexible aggreate or group". The note already says `by` "has one value, so it chooses nothing today". Nothing is wrong in the patch as drawn; the mistake needs a later edit. What showed it: My probe /private/tmp/claude-501/s/081770698815/scratchpad/l4v9d-design-refute/probe.ts, against the pinned drizzle-orm 1.0.0-rc.6 and effect 4.2.1. `tsc --noEmit --strict` reports no error on the widened chain. Its one error is the control on line 18, a match with the 'latest' arm missing. The rendered SQL: `select distinct on ("llm_prices"."inputNanousd") … order by "llm_prices"."inputNanousd", "llm_prices"."version" desc`. The table there is a three-column stand-in, not the kernel's.
- **End:** Shown by its refuter's probe. Sent to the `shaper`: how far the types refuse a group key or an order that answers nonsense.

### D4 — form both, `design` (Strong)

- **Where:** application/supporting/usage/infra/data/llm-price.repository.ts:36-39
- **What:** Both patches drop a promise from the method's comment: "a model with none left out". `diff` relies on it: an absent model becomes version 1. It matters more beside `getOne`, which fails on absence.
- **Harm:** A caller no longer learns that the answer may be shorter than its list.
- **Fix asked:** Before: `The prices of the models `where` names, in the versions `options` asks for, ...`. After: the same, plus `a model with none left out`.
- **What showed it:** Shown: `git diff` in the copy removes the sentence and the new comment lacks it.
- **Refuter:** stands. Both patches delete "a model with none left out", and neither new comment says it another way. It is an open case the type does not show, which `comment-says-why` allows a doc to state, and `diff` depends on it (`onNone` gives version 1). The fix is one phrase. The weight is small: `diff` handles absence whatever the comment says. What showed it: `git diff` in the copy, llm-price.repository.ts: the removed line is `/** The latest version of the price of each model `where` names, a model with none left out. */`; the new doc is at :36-39. The same line is removed in usage-shape-v9-read-group.diff, whose new doc begins "The prices of the models `where` names in one list, group after group". Also llm-price-changes.ts:30.
- **End:** Fix, sent to the `shaper`: the doc comment keeps "a model with none left out".

### D5 — form both, `design` (Worth exploring)

- **Where:** application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:110-123
- **What:** "Latest version of a model" is written in two statements: `getOne` (what the meter bills) and the read of many (what a refresh compares). No case asserts that they agree. Each has its own case with a clock running backwards, so an order by `created_at` in either turns its own case red. The risk is low.
- **Harm:** If they disagreed, a refresh would compare with one price while the meter bills another.
- **Fix asked:** Have the `getOne` case store its rows through the new `storeVersions` and expect `latestSonnet`. Both reads are then held to one set of rows and four duplicated setup lines go. Keep `getOne` a statement of its own.
- **What showed it:** Shown: e2e file :110-123 and :138-154; user-llm-usage-meter.ts:67. The red runs are the shaper's claim.
- **Refuter:** stands in part. True: `getOne` and the read of many state "latest" in two statements, and the `getOne` case repeats setup that `storeVersions` now holds. Falls: the harm. Each statement has its own case that expects version 2 over a clock running backwards, so a drift in either is already caught; one shared set of rows adds no detection. What is left is removing duplicate setup in a test. The two statements are also older than both patches: form (a) has them. The "seen red" runs are unverified by me. What showed it: The copy's application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:110-123 (`getOne`, expects `latest`) and :138-153 (`'latest'`, expects `[onlyHaiku, latestSonnet]`); `storeVersions` at :30-41; the repository's :49-62 and :80-93.
- **End:** `Worth exploring`: sent to the `shaper` as its call; no `Later` line of its own.

### D6 — form d, `variation-is-a-value` (Worth exploring)

- **Where:** application/supporting/usage/infra/data/llm-price.repository.ts:40-43
- **What:** One method is the deeper interface here: `'latest'` is a limit of one per model over the same rows, order and type. What it hides is the promise "at most one row a model", which the return type does not carry: `{ versions: 'all' }` passed to `LlmPriceChanges.diff` compiles, and the unit case alone objects. A real history page would be served for one model as it stands, since a model gains a row only per price change. "The price on a date" would not: it needs a bound in the where, on a `createdAt` that Decision 10 distrusts.
- **Harm:** Low: the arm shares its where, order and decode with the live one, so little can rot apart from it.
- **Fix asked:** Keep the assertion on the option in the use case's first unit case. Add no limit, range or paging now.
- **What showed it:** Shown: types read; assertion at refresh-llm-price.use-case.test.ts:70-72. "36 integration cases stay green with 'all'" is the shaper's claim.
- **Refuter:** stands in part. The observation is right: `{ versions: 'all' }` and `'latest'` have one return type, so handing the full list to `diff` compiles and only the unit case objects. The note says the same ("the unit case alone holds the option"). The finding asks for no change, so it is a confirmation, not a finding. One part is too kind: `versions` is not a limit in the rule's words. `repository-question-is-a-where` allows "an order or a limit", and the note reaches `versions` only by analogy ("as a limit would"). That reading should be put to the owner as a reading. The claim that all 36 integration cases stay green is unverified. What showed it: llm-price.repository.ts:40-43 (`ReadonlyArray<LlmPrice>` for both); llm-price-changes.ts:22-25 (`stored: ReadonlyArray<LlmPrice>`); __tests__/use-cases/refresh-llm-price.use-case.test.ts:70-72; .claude/rules/data/repositories.md, Applicability: "an order or a limit is an option of a read and never changes its return type".
- **End:** A confirmation; nothing to change.

### D7 — form e, `repository-question-is-a-where` (Speculative)

- **Where:** application/supporting/usage/domain/llm-price/llm-price-changes.ts:27
- **What:** The one honest `group` answers groups: `Effect<Record<string, NonEmptyArray<LlmPrice>>>`, by `Arr.groupBy(rows, (price) => price.model)` after the full read. The use case gains almost nothing. Before: `Arr.findFirst(stored, (row) => row.model === price.model)`. After: `Record.get(stored, price.model)`, then the head of the group.
- **Harm:** It costs a second answer shape (the form clause "the one shape every read returns"), reads the whole history for one row a model, and groups in code, not in SQL.
- **Fix asked:** Do not build it. A page that shows several models' histories can group the flat list itself.
- **What showed it:** Shown: `groupBy` at repos/effect/packages/effect/src/Array.ts:3190; the comparison read. Candidate not built.
- **Refuter:** stands in part. The conclusion (do not build a grouped answer) is sound, and it does cost a second answer shape. But the finding describes a form nobody drew, so there is nothing to fix. One stated cost is wrong as a general claim: a grouped answer need not read the whole history, because `Arr.groupBy` can run over the `distinct on` rows when only the latest is asked for. Only `take: 'all'` reads the history. What showed it: `export const groupBy` at /Users/v/lab/app-template/repos/effect/packages/effect/src/Array.ts:3190 takes any iterable of rows; the 'latest' arm in usage-shape-v9-read-group.diff already returns one row a model. The form clause "the one shape every read returns" is in the Tier of `repository-question-is-a-where`.
- **End:** `Speculative`: not built.

### Checked with no finding

- Type of the chain in (d): `select()` and `selectDistinctOn(on)` with no fields both return `PgEffectSelectBuilder<undefined, TEffectHKT>` (repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:92, :147), so the Match gives one builder type, not a union. The clean type check itself is the shaper's claim; I ran none.
- Postgres's rule on `distinct on`: the dialect renders `distinct on (<columns>)` (pg-core/dialect.ts:509-512) and the order by leads with the same column, `llmPrices.model`. Both statements are correct.
- The unique index (model, version desc nulls first) decides correctness by its uniqueness: no two rows of a model tie, so 'latest' is one definite row and the 'all' order is total. Its null order matches Drizzle's bare `desc` (sql/expressions/select.ts:43-45), which Postgres sorts nulls first; `version` is not null, so that affects only whether the index can serve the sort.
- drizzle-where-is-its-filter, storage-crossed-in-one-place, stored-record-declared-once: both forms pass the where through `Where.encode` and `DbFilter.encode` and decode with `SchemaRowCodec.decodeMany`; no shape is written by hand.
- repository-question-is-a-where, strict part: `model` stays required as a list, so no where matches every row.
- choice-over-a-closed-set-is-total: an exhaustive Match over calls, no default arm.
- write-names-its-rows, invariant-held-by-the-database, drizzle-descending-index-states-its-null-order: neither patch touches a write, a table or an index.
- unit-keeps-one-purpose, wrap-or-compose-by-who-needs-it: (d) adds one more variant of the same read; no wrap is due.
- Tests of (d), before and after: no case dropped. The repository file gains one; the 'latest' case now asserts the stated order instead of sorting first, which is stronger; the use case's unit case asserts the where and the option.
- Behaviour beyond the read: none in (d) or (e). ai.md and database.md follow the new call, and no `selectLatest` is left in the copy.
- Part 299 (no insert when nothing changed): held by `LlmPriceChanges.diff` and its cases; untouched by either patch.
- The copy's working diff has the same changed lines as usage-shape-v9-read-options.diff.
- Drizzle's relational options hold no `distinct on` and no `group by` (relations.ts:659-708), as the note says.

### Not judged

- No test, type check, lint or SQL was run; every 'run' in the note stays the shaper's claim.
- Query plans of the two statements on Postgres 18: not measured.
- Form (c) and usage-rule-repositories-v9.diff, and form (b)'s patch: judged only from the note's table.
- The rest of the ninth revision (commits 1 to 7, Decisions 1 to 12 and 14 to 16), beyond the lines the read touches.
- How an agent would act on usage-rule-group-v9.diff: no replay.
- Whether (e)'s patch applies to the ninth: the diff was read, not applied.

### Its recommendation

Take (d): it is the form the owner described, its verb is already in the repositories' list, both statements are correct at the pinned Drizzle, and the unused history arm shares everything but its first step with the live one. If the owner would rather hold no code without a caller, take (a), and do not take (e), whose `by` chooses nothing and whose answer is not grouped. The option should be required: an optional one costs today's refresh only extra rows, but it lets the next caller that forgets it compile and pick an old price, and requiring it bends the owner's words "without this return full list", so he should be asked to accept that.

### The refuter on the rest

- **recommendation:** stands. I agree with (d) and the required option: it is the form the owner described, both of its statements are correct, the match is refused when an arm is missing, and (e) offers the same two answers under a word that promises groups. The reviewer is right that requiring the option bends his "whthout this return full list" and needs his yes, with (a) the leaner choice; I would add that (d) also departs from chat's optional `options?`, so "departs from no rule" should be softened before he reads it. What showed it: /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/request.md, Parts 295 and 296; my probe's type check and rendered `distinct on ("llm_prices"."model")`; chat.repository.ts:47-50.
- **checkedClean:** stands in part. The doubtful cells I opened hold: one builder type for the chain, the leading `distinct on` column, the copy's diff equal to the patch, the where required, and part 299 untouched. The gap is that no clean cell covers `one-concept-one-form` for (d), and the note's cell for it is too favourable (see missed). Cells resting on the shaper's test runs stay unverified. What showed it: The probe's only type error is the control. The changed lines of `git diff` in the copy and of usage-shape-v9-read-options.diff compare identical, and `git apply --check -R` of that patch passes in the copy. repos/drizzle/drizzle-orm/src/pg-core/effect/db.ts:92 and :147; pg-core/dialect.ts:509-512; packages/db/db-filter.ts (a filter with no condition gives `false`). The note's sizes match: (d) +99 −62, (e) +95 −58, the rule edit +2 −2.

### What the refuter found missed

- /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v9.md:661 — both forms. The Shape's section "Added behaviour (`behaviour-only-as-asked`)" says "No timeout, retry, cap or option is added." With (d) or (e) an option is added, so the line becomes false. The note's list "If you pick (d) or (e), what moves in the Shape" does not name this section. The rule asks the plan to state for each addition what the system loses without it, so the section needs a bullet for the history. Fix: add it to the list, with that bullet. Shown by reading :659-668 against the note's list.
- /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v9-decision13d.md, table row `one-concept-one-form`, cell (d) — form (d). The cell says "favours it … but the option is required". The rule asks a new function to take its neighbours' form, and chat's two `selectMany` agree on an optional `options?` (application/core/chat/infra/data/chat.repository.ts:47-50, message.repository.ts:94-97). With it left out they answer every row the where names; no option of theirs changes which rows come, as the note itself says ("It is not chat's kind of option"). So the cell is mixed at best, and "the only one of the five that departs from no rule in the table" is too strong. The clause is of the form tier, so the owner's word is enough, but the cell should say `departs in part`. The reviewer repeats the claim's substance without testing this cell.
- /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-rule-group-v9.diff, the added words in `data/repositories.md` and `principles/names.md` — form (e). (1) The meaning of `group` ("the rows each value of one field takes") is written in both rules, where `count` and `sum` stand as bare verbs in names.md; `one-home-per-requirement` (strict) wants it once. (2) The text does not say that the answer is one flat list of the model or that only the latest may be taken, so an agent could read it as a record of groups, the shape the reviewer's D7 warns against. Fix, if (e) is kept: the bare verb in names.md, the meaning with its flat answer in repositories.md. By reading; no replay run.
- /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v9.md:512 and the paragraph under "Docs and instructions" — both forms, minor. The table of removed cases names "the `selectLatest` case" as the proof that replaces the old reads, and the docs paragraph lists what each patch changes in `ai.md` and `database.md` for (b) and (c) alone. Both go stale with (d) or (e), and the note's list of what moves names neither. Shown by `grep selectLatest usage-shape-v9.md`.

## The ends of what the refuters found missed

- **A clock moved in a case that is about neither a delay nor an expiry** (`case-owns-its-environment`, strict; it binds the ninth revision's own cases too): fix, sent to the `shaper`: the earlier row is stored with an explicit `createdAt`.
- **The options type names no method** (`argument-shapes-derive-from-the-model`, form): fix, sent to the `shaper`, with an `Assumed:` line for the name.
- **The doc comment loses "a model with none left out":** fix, as D4.
- **`group` listed as a kind of statement beside select many:** moot for (e) as drawn; the rule edit of the owner's form is drawn again.
- **The Shape's lines that state and ask the pick, its "Added behaviour" section, its table of removed cases and its docs paragraph:** each is in the list of what moves, sent to the `shaper`.
- **The cell of `one-concept-one-form` for (d) too favourable:** corrected in the file that replaces this one; with the option optional the departure from chat's `options?` goes.
