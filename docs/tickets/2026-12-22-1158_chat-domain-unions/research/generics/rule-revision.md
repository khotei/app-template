# The rule on overloads and generics over unions: its redraw

What a workflow of four agents returned on 2026-12-24 (689,702 tokens, 85 tool calls, 25
minutes) on the first draft of [overloads-and-generics.md](overloads-and-generics.md). A
`researcher` (`opus high`) probed which spellings of an answer the compiler holds against
a wrong body, on plain types and in the chat's repositories over L11's fourth draft; a
`researcher` (`opus high`) redrew the rule by the ends of the first draft's findings
(`answer-type-rule-v2.diff`); a `reviewer` (`opus medium`) held it to the rules for rules
and left seven findings; a `researcher` (`opus high`) fixed the seven
(`answer-type-rule-v3.diff`, the draft in force). The runs are the agents', in scratch
copies; the main session read this output whole and reran `git apply --check` of the
third draft at `4a432810c8` (exit 0; six rule files, `signatures.md` new at 116 lines).
Nothing is applied.

Kept beside this file, as the probe built them over L11's fourth draft: the three patches
that spell an answer so that the compiler holds the body, with no cast:
`probe-run-insert-update-extract-no-cast.diff`, `probe-message-getone-extract.diff`,
`probe-decode-unknown-over-a.diff`. Each leaves unit doubles that no longer compile
(47, 14 and, with the first, 10), not rewritten.

Below, as the workflow returned it: the rule blocks as they read after the third draft;
the line counts; what changes if the owner answers that a repository's insert and update
always take one or a list; the seven findings of the check, each fixed; what stays
unverified; what each agent ran; the probe's table and its reading of the repositories;
the second draft's account per finding; what the check found clean.

## answer: diff

answer-type-rule-v3.diff (beside this file)

## answer: rule_texts

*.claude/rules/typescript/signatures.md (new file; its `paths:` are the six globs of typescript.md)*

*TypeScript: a function's signature by its answer, a wrong answer refused, its overloads*

**answer-type-follows-the-argument**
- **Subject:** the signature of a function whose argument comes in more than one form: a union's
  variants, one record or a list of them, a key among several.
- **Requirement:** it is the first signature below whose question is answered yes:
  1. **One union parameter, one answer type:** would the narrowest type each form could be
     answered with, its failure included, be the same for all (a label is a string for every
     status); or, where no form adds an absence or a failure, does no caller outside tests, as it
     stands, read a field only the narrower type has or pass the answer where that type is asked
     for?
  2. **Two named functions:** does one form, which its caller knows it holds, promise an absence
     or a failure the other never has (Effect 4's `Arr.head`, an `Option`, and
     `Arr.headNonEmpty`, the item)?
  3. **One type parameter bound by the union:** is the answer's type written from the argument's:
     the argument with fields added
     (`build<F extends OrderFields>(fields: F, id: OrderId): F & Pick<Order, 'id'>`), the variants
     its discriminant names (`Extract<Order, { status: S }>`, as the guard of Effect 4's tagged
     union answers, `Order.isAnyOf(['shipped'])`), the fields its keys name (`Pick<Order, K>`)?
     - The parameter takes the union as its default where one caller names a variant and another
       names none.
     - It serves one or a list too, with no overload, where the answer is computed from either and
       is itself neither (Effect 4's `Effect.catchTag`, given one tag or a list of tags).
  4. **Overloads**, one per shape, the narrower first (Effect 4's `Arr.filter`, a refinement
     before a predicate): are there two or three shapes that are no variants of one union (one
     record or a list), each passed by a caller outside tests that knows which it holds?
     - A caller that holds either adds a last signature over their union.
     - Where the item is itself a union whose variant the answer follows, each signature carries
       the type parameter of step 3: a signature may be generic and overloaded at once.
  5. **None of these:** over a union's variants, one union parameter and the wide answer, which
     the caller narrows by the union's own match or guard, never a function per variant; over
     other shapes that callers outside tests pass, the one that holds the rest where one function
     must serve them (a repository's one insert takes the list), else a named function for each.

  A signature of step 3 or 4 stands only while no caller checks or casts its answer back to the
  form it passed, or names the type argument by hand (`getOne<'shipped'>(where)`), and while its
  body meets the signature with no cast, or with one predicate or cast on the value it returns;
  else the next question is asked.
- **Applicability:** TypeScript 7. Whether a need is another question than the function answers,
  and whether a function takes a list at all, are outside this rule. A function that finds out
  which variant it was given, by a check that refuses some
  (`ensurePlaced(order: Order): Result.Result<PlacedOrder, OrderShippedError>`) or a read of a
  field only some hold, has one answer type for the whole union: step 1.
- **Purpose:** a caller that names a form gets that form's type with no check or cast of its own,
  one that names none is served by the same function, and a new variant needs no new signature. A
  narrower type no caller reads costs its predicate, its conditional type and its workaround for
  nothing.
- **Tier:** form.

```diff
- getOne: (where: OrderWhere) => Effect.Effect<Order, OrderNotFoundError>   // who asked for a shipped one checks again for its carrier
+ getOne: <S extends Order['status'] = Order['status']>(
+   where: OrderWhere<S>,
+ ) => Effect.Effect<Extract<Order, { status: S }>, OrderNotFoundError>
- insert: (
-   fields: OrderFields | ReadonlyArray<OrderFields>,
- ) => Effect.Effect<Order | ReadonlyArray<Order>>   // who stored one shipped order checks for a list, then for the carrier
+ insert: {
+   <F extends OrderFields>(fields: F): Effect.Effect<F & Pick<Order, 'id'>>
+   <F extends OrderFields>(
+     fields: ReadonlyArray<F>,
+   ): Effect.Effect<ReadonlyArray<F & Pick<Order, 'id'>>>
+ }
- build: <S extends Order['status']>(order: Extract<Order, { status: S }>) => string   // a label is a string for every status
+ build: (order: Order) => string
```

**wrong-answer-is-refused**
- **Subject:** a function whose answer's type follows the form of its argument (a union's variant,
  one record or a list, a key), and a body of it that answers another form's value.
- **Requirement:** such a body is refused: by the compiler, through a spelling of the answer it
  checks, where a right body compiles under one with no cast; elsewhere by a test of the value
  answered to each variant a caller outside tests passes and to each shape an overload takes.

  | The answer's spelling | A body that answers another form's value |
  |---|---|
  | `Extract<Order, { status: S }>`, `S` a type parameter or `F['status']` of one | refused; a right one narrows by the union's guard, `Order.isAnyOf([status])` for a `status: S`; for an `f: F`, whose `f.status` reads as any status, `Order.isAnyOf([f.status])` → `Order.isAnyOf([Struct.get(f, 'status')])` (Effect 4) |
  | the type parameter, alone or with fields added (`F & Pick<Order, 'id'>`) | refused, but for a spread that sets one of `F`'s own fields again |
  | one index or a pick by the type parameter (`Order[K]`, `Pick<Order, K>`, `OrderByStatus[S]`) | refused, but where one value fits every key's type (two text fields); a right one reads the same object, and a decoded value needs a cast |
  | the member itself (`<A>(model: { readonly Type: A }) => A`) | refused |
  | call signatures of an object type, none generic | refused, as is a right one that answers their union |
  | a member read off a type parameter (`M['Type']`, `F['status']`), or by two indexes (`(typeof Order.cases)[S]['Type']`) | accepted |
  | a function's overload declarations, or generic call signatures | accepted where it answers one shape for another |
  | any of these under a cast, behind a predicate of the codebase's own, or through a guard whose status is typed by hand (`Order.isAnyOf<F['status']>(…)`, `const status: F['status'] = …`) | accepted |
- **Applicability:** TypeScript 7. A test's double or helper takes no test of its own.
- **Purpose:** the caller trusts the type with no check of its own, so a wrong value the compiler
  let through fails there or is stored. The body under a function's overload declarations is
  checked only against the union of its answers: a list returned for one record compiles.
- **Tier:** strict: a wrong body refused by one of the two; form: the compiler before a test.

**overloads-are-call-signatures (moved whole from typescript.md with one Applicability item added; as in v2)**
- **Subject:** the type of a function with more than one signature (its overloads).
- **Requirement:** it is the call signatures of one object type, or a function's overload
  declarations; never an intersection of function types, written inline or by their aliases:
  `((id: OrderId) => Order) & ((id: string) => unknown)` →
  `{ (id: OrderId): Order; (id: string): unknown }`.
- **Applicability:** TypeScript 7, where a lint fix sorts the members of a type (Bun 1.5's
  `bun lint --fix` with `@typescript-eslint/sort-type-constituents`); an intersection whose
  members hold no call signature, or one alone, is outside it.
  - Where a library's wrapper keeps one signature alone (Effect 4's `Effect.fn`), a method with
    several is a `function`'s overload declarations, whose body hands each shape to one wrapped
    function.
- **Purpose:** the order of overloads decides which signature `ReturnType` reads; the fix
  reorders an intersection's members, aliases by their names, and the lint passes after it,
  while it leaves an object type's call signatures in place.
- **Tier:** strict.

*.claude/rules/principles/units.md*

**variation-is-a-value**
- **Subject:** a method's interface, when a caller needs a variant of what it already answers. A
  variant is another form of one thing, picked by a value or by a name.
- **Requirement:** the variant is a value the method takes (a filter field, an order, a page, a
  set of keys), never a method name per variant and never one read or delete per key. A different
  question (a count beside a list) is a method of its own, never a flag that switches one method
  between questions.
- **Applicability:** a method that already answers that kind of question. A new question of the
  same kind is a new field of its argument.
  - A write that sets other values on each record is one call per record, and that pass may read
    each record by its key for its own write: the clause binds the read or the delete of a set a
    caller needs, not the read one write needs.
  - Only the signature of a variant whose answer is of another type than the others', or may fail
    where they never do for a caller that knows which it holds, is outside this rule: the
    language's idiom settles it, a method of its own included. A read per key and a flag between
    two questions (`selectMany(where, { count: true })` → `count(where)`) stay refused here.
- **Purpose:** the interface stays deep: few methods to learn, one question each, and a new variant
  adds no name.
- **Tier:** form

(its example is unchanged)

*.claude/rules/data/repositories.md*

**repository-question-is-a-where**
Subject, Requirement, Purpose and Tier are as at HEAD. The Applicability whole:
- **Applicability:**
  - an order or a limit is an option of a read and never changes its return type;
  - a read whose where names a union's variant may answer that variant, which is the model's
    shape; the language's idiom for signatures settles when it does;
  - a value derived for each record (a signed URL) is a field every read fills;
  - a payload few callers need (an object's bytes) gets one method of its own, which returns the
    model extended with it;
  - a totals read returns its read model's row, and a count a number;
  - a table whose rows belong to no user (a catalogue: one row per currency or per product
    offered) takes a where as any table does, a read naming the keys it needs, except for the one
    reader that compares the catalogue whole against its source (a sync from a supplier's price
    list): that read takes no where, and its comparison is no filter after the read;
  - how a select-one reports absence, and who calls it not found, is outside this rule, as are the
    rows a write reaches and the transaction around it.

*Unchanged since the second draft; only the changed item is quoted here, the rest of each block reads as at HEAD*

.claude/rules/effect/functions.md, effect-function-form, the Requirement's second item:
  - `<Holder>` is the class or constant that holds the function, left out where none does;
    `<name>` is the operation as its callers call it. The variable that holds the function takes
    the same name, except a reserved word (`const remove = Effect.fn('OrderRepository.delete')`)
    and, named for its own act, an implementation a builder installs under the operation's name
    (`const recordCharge = Effect.fn('PaymentGateway.charge')`) or a plain function of several
    signatures calls (`const insertMany = Effect.fn('OrderRepository.insert')`).

.claude/rules/principles/choices.md, choice-over-a-closed-set-is-total, the Applicability's combinator item:
  - A combinator of the type that handles both sides in one call (a lone default `??`, a map or a
    flat map that passes the other side on unchanged, a fold to one value) chooses nothing, and a
    ternary on a `null` a library returns, or on which shape of its overloads an argument has, is
    the language's form of that choice; a default for absence is a choice where it stands for a
    case (`Option.isSome(s) ? label(s.value) : 'none'`
    → `Option.match(s, { onNone: …, onSome: … })`).

.claude/rules/typescript/typescript.md: `overloads-are-call-signatures` moved out, `generic-carries-the-variant` removed (steps 1 and 3 replace it), the word "overloads" dropped from the heading.

## answer: line_counts

- .claude/rules/typescript/signatures.md: 116 (new; v2 had 110)
- .claude/rules/typescript/typescript.md: 88 (as in v2)
- .claude/rules/principles/units.md: 87 (v2: 86)
- .claude/rules/data/repositories.md: 114 (v2: 113)
- .claude/rules/effect/functions.md: 120, at the limit (as in v2)
- .claude/rules/principles/choices.md: 59 (as in v2)

## answer: if_the_owner_answers_always

The draft is written for "a narrower signature needs a caller outside tests". If he answers that a repository's insert and update always take one or a list, these lines change (drafted here, not applied or linted):
1. signatures.md, answer-type-follows-the-argument, end of the Applicability, one sentence added: "A repository's insert and update take one record or a list whoever calls them: step 4, which then stands." Changing only step 4's "each passed by a caller outside tests" would not be enough, because step 1 can answer yes first when no caller reads the narrower type.
2. signatures.md, step 5: the parenthesis "(a repository's one insert takes the list)" goes, as it would contradict line 1.
3. repositories.md, repository-question-is-a-where, the Requirement: an item "an insert and an update take one record or a list of them, and answer in kind", since what a repository takes is that rule's to say.
4. units.md, variation-is-a-value: "A write that sets other values on each record is one call per record" contradicts an update over a list of records, so it must leave out a repository's update.
wrong-answer-is-refused stays as written: it already asks for a test of each shape an overload takes, so every such insert and update would owe one test for the record and one for the list, uncalled shapes included. In part 324 he also names delete; parts 330 and 332 name only insert and update. The question should say which he means.


## corrected

- V1 | .claude/rules/typescript/signatures.md:21 (step 2), with :17 (step 1) and .claude/rules/principles/units.md:74 | Step 2 splits every check over a union into two functions. For `ensurePlaced(order: Order)` a shipped order fails and a placed one never does, so step 1 answers no ('its failure included'; 'where no form adds an absence or a failure'). Step 2 then answers yes: 'one form promises a failure the other never has'. The same happens to a value only some variants hold (`carrierOf(order): Option<string>`). Other rules that load on the same files ask for one function there: the check before a move takes the record as read and hands back the variant. The caller of such a check does not yet know the variant, so two functions cannot serve it. | rule: rules-agree-where-they-meet, strict: 'they never ask for different things in one case'. The other side is status-move-is-a-typed-function: 'The check before a move fails with a typed failure named for what refuses (`OrderShippedError`) and hands back the record narrowed to the variant the move takes', and business-rule-is-pure's example `OrderReorder.ensureAllowed(order)`. | The clash is shown by reading steps 1 and 2 in order against business-rules.md. Own probe /private/tmp/claude-501/s/081770698815/scratchpad/ruleV2-rulespass/held/probe/mine.ts: `ensurePlaced(order: Order): Effect<PlacedOrder, OrderShippedError>` and `carrierOf(order: Order): Option<string>` compile as one function each. | fix: Step 2: '**Two named functions:** does one form, which its caller knows it holds, promise an absence or a failure the other never has (…)?' Add to the Applicability: 'A function that finds out which variant it was given, a check that refuses some (`ensurePlaced(order: Order)`) or a read of a field only some hold, has one answer type for the whole union: step 1.' In units.md:74 use the wording of V2.
- V2 | .claude/rules/principles/units.md:74-76 | The new Applicability item takes too much out of variation-is-a-value. It puts the whole variant 'outside this rule' when its answer is of another type. (1) The rule's own second example, `orderIds.map((id) => orders.getOne(id))` → `orders.selectMany({ id: orderIds })`, is such a variant: one record against a list. So the ban on one read per key no longer covers it. (2) A `{ count: true }` flag on a list read also changes the answer's type, so a reader can take it as outside the flag ban. signatures.md leaves 'another question' outside too, and its step 4 would accept the flag as two overload shapes. No rule then refuses it for that reader. | rule: rules-agree-where-they-meet, strict: 'the general rule names the case it leaves by its kind … each example passes every rule loaded with it'; line-read-two-ways-has-an-example, strict. | Read against the rule's Requirement ('never one read or delete per key', 'never a flag that switches one method between questions') and its example. Own probe mine.ts: the count flag written as two call signatures type-checks. | fix: 'Only the signature of a variant whose answer is of another type than the others\', or may fail where they never do for a caller that knows which it holds, is outside this rule: the language\'s idiom settles it, a method of its own included. A read per key and a flag between two questions (`selectMany(where, { count: true })` → `count(where)`) stay refused here.'
- V3 | .claude/rules/data/repositories.md:35 | The new line is unconditional: 'a read whose where names a union's variant answers that variant'. signatures.md step 1 gives the wide `Order` for the same read where no caller outside tests reads a field only the narrower type has. For a read by `{ id, status: 'shipped' }` whose caller uses only the id, one rule asks for the wide type and the other for the variant. The line also states step 3's outcome a second time. | rule: rules-agree-where-they-meet, strict: 'they never ask for different things in one case'; one-home-per-requirement, strict: 'Two rules never state one requirement'. | Read side by side: signatures.md:17-20 and repositories.md:35. Both files load on a repository's file (application/*/*/infra/data/** and application/**/*.ts). | fix: 'a read whose where names a union\'s variant may answer that variant, which is the model\'s shape; when it does is settled by the language\'s idiom for signatures;'. This stays one item, and the file has room at 113 lines.
- V4 | .claude/rules/typescript/signatures.md:14, :16, :18, :42-43 | 'Form' has two senses in one block, and both occur in one sentence. It is the argument's form ('comes in more than one form', 'the same for every form', 'the form it passed') and the signature's form ('takes the first form below', 'A form of step 3 or 4 stands only while no caller checks or casts its answer back to the form it passed'). In step 1, 'where no form adds an absence' can be read as the five forms of the list. | rule: rules-agree-where-they-meet, strict: 'a word keeps one sense across the set'. | Read in the applied copy, lines 14 to 45. | fix: Keep 'form' for the argument. Line 16: 'it is the first signature below whose question is answered yes:'. Line 42: 'A signature of step 3 or 4 stands only while no caller checks or casts its answer back to the form it passed, …; else the next question is asked.'
- V5 | .claude/rules/typescript/signatures.md:17-18 (step 1, first question) | 'Is the answer's type … the same for every form' does not say whether it means the type as declared or the type each form could be given. A wide `getOne: (where) => Effect<Order, …>` as it stands has one declared answer type for every status, so a reviewer answers yes and stops at step 1. The other reading answers no and goes on to the callers. The example's removed getOne line shows the second reading, but only after the block, and the question itself still admits the first. | rule: rule-is-one-trait, strict: 'each judged yes or no from a diff or a text'; line-read-two-ways-has-an-example, strict (the example partly settles it). | claimed: found by trying the rule on the wide getOne; no second agent was run. | fix: '**One union parameter, one answer type:** would the narrowest type each form could be answered with, its failure included, be the same for all (a label is a string for every status); or, …'
- V6 | .claude/rules/typescript/signatures.md:81 and :88 (table, first and last rows) | Row 1 says a right body for `F['status']` narrows by `Order.isAnyOf([status])`. The natural spelling, `Order.isAnyOf([f.status])`, is refused, because the property read widens to the whole union. The table's only sight of that case is the last row's `Order.isAnyOf<F['status']>(…)`, which is unchecked. An agent is thus led to the unchecked spelling and a test, although a checked one compiles: a value typed `F['status']`, with no type argument named. | rule: line-read-two-ways-has-an-example, strict; and the block's own form clause, 'the compiler before a test'. | Own probe mine.ts under effect-tsgo: `Order.isAnyOf([f.status])` gives TS2375 (line 6). `const status: F['status'] = f.status`, then `Order.isAnyOf([status])`, compiles, and so does a parameter typed `F['status']`. | fix: Row 1: 'refused; a right one narrows by the union\'s guard over a value of the parameter\'s own type: `Order.isAnyOf([f.status])` → `const status: F[\'status\'] = f.status`, then `Order.isAnyOf([status])`'.
- V7 | .claude/rules/typescript/signatures.md:39-40 (step 5, other shapes) | Where an insert's overload fails the fit check (a caller casts, or the body needs two casts), step 5 asks for 'a named function for each shape', that is `insertOne` and `insertMany`. The repository rule asks for one method per kind of statement, insert among them. Neither rule names the other's case. It is reached rarely, only after step 4 fails. | rule: rules-agree-where-they-meet, strict: 'the narrower rule states the case it takes in its own Applicability'. The other side is repository-question-is-a-where: 'one method per kind of statement: select one, select many, insert, update, delete, count' (form). | claimed: by reading; no such repository was built. | fix: Step 5: 'over other shapes, the one shape that holds the others (a list) where one function must serve them, else a named function for each shape a caller outside tests passes.'

## unverified

- Whether two agents now read steps 1, 2 and 5 the same way: no second agent was run on the new text.
- The four changed lines for an 'always' answer are drafted only: not applied, not linted, not counted against the limits.
- Step 5's case (an insert whose overload fails the fit check, so it takes the list) was compiled as a signature over a list, not built as a repository.
- `Struct.get` in the run repository was type checked only; no integration case was run, as the limits forbid a database. My unit case shows the guard's behaviour on a small Order model.
- rule_texts quotes only the changed parts of repository-question-is-a-where, effect-function-form and choice-over-a-closed-set-is-total; the diff holds the rest.
- The probes are in /private/tmp/claude-501/s/081770698815/scratchpad/ruleV2-redraw2/probes; to rerun them they go into <copy>/application/probe.
- No integration case was run, as the limits forbid a database. That the integration cases would turn red under each wrong body is by reading them, and so is that the no-cast bodies answer the same values at run time. In support, run.model.test.ts:36-47 (unit, green) shows the whole Run union decodes a row back into the Run of its status.
- Why the compiler accepts a two-index answer and M['Type'] was observed, not read in its source. The results fit one explanation: a literal key read off a generic object is checked against the union of that member over the constraint, while a generic key into a concrete map is checked against the intersection of the map's values. By that reading a map whose variants overlap in shape would refuse less; not probed.
- A spread that overwrites one of F's own fields is accepted for F and for F & Pick<Order, 'id'>, but was refused for F & { readonly at: number } (probes/spread.ts:11-13 and :15). The refusal's message concerns `at`, not the overwritten field, and I found no reason for the difference, so it should not be relied on as a check.
- The whole tree was not brought to exit 0 under Extract. Sources and integration files compile, but the unit doubles that answer one fixed variant do not: 47 errors for insert (the same 47 with update beside it), 39 for update alone, 14 for getOne; 10 for insert and update together after one shared recorder was rewritten. Whether those 10 and the 14 can be rewritten with no cast was not tried.
- The unit figures (63 files, 360 cases) are for the projects application, packages/schema and apps only. Unit runs under Extract variants went ahead although the type check still failed on the doubles, since vitest does not check types.
- Compiler: TypeScript 7.0.2 with effect-tsgo 0.77.1, the project's tsconfig, on HEAD 4e3c6cd871 plus domain-acts-shape-v4.diff; that baseline type checks with exit 0. No other draft (L4, L6, L8) was applied, so the price repository's overloads were not mutated here.
- To rerun: probes/table.ts must be copied into copy/application/probe/ and checked with run.sh table (its output is probes/table-errors.txt); the repository mutations rerun with variants.py. The first two probe files were deleted after table.ts replaced them, so rows marked 'first probe run' have no kept file.
- check | not judged: Whether the rule changes what an agent writes: no run with and without it was made. The trials above are my own reading, not two separate agents.
- check | not judged: The other rule files that load on TypeScript (names.md, steps.md, failures.md, services.md, effect/errors.md, effect/modules.md, tests/doubles.md and the rest) were searched for a few words (`ensure`, `overload`, `narrow`, `Option.none`), not read whole against the examples.
- check | not judged: bun lint and bun fmt were not run over the examples here; the drafter's result is taken as reported.
- check | not judged: Whether the project's code meets wrong-answer-is-refused (RunRepository.insert and update, MessageRepository.getOne): outside this pass, and no integration case was run.
- check | not judged: The drafter's account does not say which sentence changes if the owner answers that a repository's insert and update always take one or a list, though its brief asked for it. By my reading it is step 4's 'each passed by a caller outside tests that knows which it holds', with step 1's caller question, and repositories.md would then state the exception.
- check | not judged: Commit 553660e3b2 was not read: the lookup ran in my copy, which has no history. That F9 agrees with it rests on the brief's words.
- check | not judged: That the diff still applies beside the L4 and L11 rule drafts was not rerun.

## returned_nothing


## other

- V1: done. signatures.md step 2 asks 'does one form, which its caller knows it holds, promise…', and the Applicability sends a function that finds out which variant it was given (a check that refuses some, a read of a field only some hold) to step 1. units.md uses the same wording. One departure from the fix: the example answers `Result.Result<PlacedOrder, OrderShippedError>`, not an Effect, because pure-code-returns-plain-values (effect/modules.md) asks a check that refuses to return a Result, and an Effect there would break a rule loaded on the same files.
- V2: done as proposed. units.md, variation-is-a-value, Applicability: only the signature is outside the rule; a read per key and a flag between two questions stay refused, with `selectMany(where, { count: true })` → `count(where)`.
- V3: done. repositories.md, repository-question-is-a-where, Applicability: the read 'may answer that variant, which is the model's shape; the language's idiom for signatures settles when it does'. It no longer states the outcome of step 3. 114 lines, not the 113 the finding counted.
- V4: done. signatures.md: 'it is the first signature below' and 'A signature of step 3 or 4 stands only while…'. In the rules' prose 'form' now means the argument's form alone; the Tier's word `form` is the set's own.
- V5: done as proposed. Step 1 asks 'would the narrowest type each form could be answered with, its failure included, be the same for all (a label is a string for every status)'. No second agent was run on the new wording.
- V6: done, with another spelling than the one proposed. The proposed `const status: F['status'] = f.status` compiles, but so does `const status: F['status'] = 'shipped'` (probes/v3-accepted.ts, c1), so it is not checked. `Order.isAnyOf([Struct.get(f, 'status')])` compiles with no annotation and no cast, and is refused when handed another order's status (probes/v3-refused.ts, d2: TS2375). Row 1 shows that spelling, and the hand-annotated const joins the last, accepted row. effect/modules.md says the language's property reads 'stay', which permits them and does not forbid `Struct.get`; row 1 gives the reason it is needed.
- V7: done, reworded. Step 5: 'over other shapes that callers outside tests pass, the one that holds the rest where one function must serve them (a repository's one insert takes the list), else a named function for each.' A shape nobody passes thus forces no list.
- git archive HEAD (4a432810c8) into my own copy, git apply of answer-type-rule-v2.diff: exit 0; bun install --frozen-lockfile: 296 packages
- effect-tsgo -b over the copy with all probes (the second draft's, the checker's mine.ts, and new ones): exit 2 with 23 errors, all in probe files and all on lines meant to be refused: refused.ts 13, v6.ts 5, v3-refused.ts 3, mine.ts 1, wrapper.ts 1. right.ts, form.ts (the rule's diff example), more.ts, lambda.ts, accepted.ts, v3-right.ts and v3-accepted.ts compile with no error
- Row 1 on the real run repository, in the copy only: the earlier probe's Extract patch with `Struct.get(fields, 'status')` and `Struct.get(set, 'status')` in place of the hand-named type argument. The repository compiles; 47 errors remain, in the doubles of three unit files (the count the earlier probe gave). With plain `set.status` the repository is refused, TS2322. The file was restored afterwards and the type check then showed no error outside the probes
- bun --bun vitest run --project unit on a small case of my own (in the copy): 1 file, 2 cases passed; both guards answer the variant named and none for another, ensurePlaced succeeds and refuses
- bun lint on v3-right.ts: only no-restricted-imports, for the probe's relative imports; bun fmt --check on it: clean after formatting
- markdownlint-cli2 with the config make doc-lint uses, over the whole copy: exit 0, no output. Control: a line 124 wide added to signatures.md gave MD013 and exit 1; the line was removed
- git -C /Users/v/lab/app-template apply --check --verbose answer-type-rule-v3.diff: exit 0, six files. Applied to a fresh archive of HEAD, the rules equal the linted ones (diff -r)
- The other open rule diffs under the ticket's research, checked over v3: each that applies at HEAD also applies over v3, except answer-type-rule-v1.diff (replaced by this one) and l4/usage-rule-selectmany-options-v9.diff, which v2 already blocks at the same place in repositories.md. l11/domain-acts-rules-v4.diff and l4/usage-instructions-v10-no-history.diff apply
- git status --short in /Users/v/lab/app-template: 0 lines; nothing changed there

## probe: table

- Extract<Order, { status: S }>, S the type parameter itself | `<S extends Status>(s: S): Extract<Order, { status: S }> => shipped` | refused | TS2322 (probes/table.ts:21; the wide Order also, :22; inside an Option or Effect the code is TS2375, :24). A right body compiles with no cast through the union's own guard: Option.filter(Option.some(order), Order.isAnyOf([s])) (:23), and isAnyOf(['shipped']) in its place is refused (:24). The right value looked up by two indexes, Order.cases[s].Type, is refused too, TS2322 (:25), so that body needs a cast or the guard.
- Extract<Order, { status: F['status'] }>, F the argument's type | `<F extends Order>(f: F): Extract<Order, { status: F['status'] }> => shipped` | refused | TS2322 (table.ts:27). Order.isAnyOf([f.status]) does not infer F['status'] and is refused, TS2375 (:28); naming it, Order.isAnyOf<F['status']>([f.status]), compiles with no cast (:29), as does a const annotated F['status'] (probes/real.ts:11, on the real Run). HOLE: isAnyOf<F['status']>(['shipped']) compiles (:30), because F['status'] accepts any status, so the refusal rests on the value handed to the guard.
- Extract, or a map by status, under one cast, or behind an own predicate | `shipped as Extract<Order, { status: S }>;  shipped as By[S];  (o): o is Extract<Order, { status: S }> => o.status !== s` | accepted | No error at table.ts:26 (Extract under a cast), :50 (By[S] under a cast), :63 (shipped as F), :31 (an own predicate with an inverted body). The checked spelling is checked only while no cast or own predicate stands on the way. A cast refuses only an unrelated type: 1 as Extract<...> was TS2352.
- (typeof Order.cases)[S]['Type'] | `<S extends Status>(s: S): (typeof Order.cases)[S]['Type'] => shipped` | accepted | No error (table.ts:33); the same over a real Schema.toTaggedUnion, plain and inside Effect.Effect. Only a value of no variant is refused: 1 gives TS2322 (:35).
- Cases[S]['Type'], a plain interface | `<S extends Status>(s: S): Cases[S]['Type'] => shipped` | accepted | No error (table.ts:34). An inline generic mapped type indexed at once, { [P in K]: Cases[P]['Type'] }[K], is accepted too (first probe run; that file is not kept).
- M['Type'], a member of the type parameter itself | `<M extends Schema.Top>(m: M): M['Type'] => 1` | accepted | No error for M extends { Type: unknown } (table.ts:38), for M bound by a union of cases (:39), or for M extends Schema.Top (:40). With the constraint unknown, any value passes.
- F['status'], one literal key of the type parameter | `<F extends Order>(f: F): F['status'] => 'shipped'` | accepted | No error (table.ts:41). Same family as M['Type']: a literal key read off a type parameter is checked against the constraint's own member.
- T for the member itself, or an inferred conditional over M | `<T>(m: { readonly Type: T }): T => 1;  M extends { readonly Type: infer T } ? T : never` | refused | TS2322 (table.ts:43 and :42). The first compiles its right body with no cast (:44), so it is the checked form of M['Type'] where the argument can be typed by its member.
- By[S], one index into a plain map from status to variant | `interface By { placed: Placed; shipped: Shipped };  <S extends Status>(s: S): By[S] => shipped` | refused | TS2322 (table.ts:46); a map computed over the literal statuses, { [K in Status]: Cases[K]['Type'] }[S], also TS2322 (:47). The right body by[s] compiles (:48), but Order.cases[s].Type (:49, TS2322) and the union's isAnyOf (:51, TS2375) do not, so from a decode or a guard it needs a cast.
- T[K], and Pick<T, K> | `<T, K extends keyof T>(t: T, k: K): T[K] => 1` | refused | TS2322 (table.ts:53; another field's value also, :54); Pick<Shipped, K> given { id } is TS2353 (:56). The right body t[k] compiles (:55).
- F itself | `<F extends Order>(f: F): F => shipped` | refused | TS2322 (table.ts:58). HOLE: ({ ...f, status: 'shipped' as const }) compiled as F (first probe run) and ({ ...f, id: 'other' }) as F compiles (probes/spread.ts:18): a spread that overwrites one of F's own fields is not seen.
- F & Pick<Order, 'id'> | `<F extends { status: Status }>(f: F): F & Pick<Order, 'id'> => shipped` | refused | TS2322 (table.ts:59); the added field left out also (:60), or of a wrong type (spread.ts:17). The right body ({ ...f, id }) compiles with no cast (:61). Same HOLE: ({ ...f, id: 'x', status: 'shipped' as const }) compiles (:62).
- Overload declarations of a function | `function g(o: Placed): Placed; function g(o: ReadonlyArray<Placed>): ReadonlyArray<Placed>; function g(o: Placed | ReadonlyArray<Placed>): Placed | ReadonlyArray<Placed> { return [placed] }` | accepted | No error (table.ts:65-67), nor for another variant of a union (:68-70). Only an implementation related to no signature is refused: answering number gives TS2394 (:71).
- An object type of two call signatures, no type parameter, one arrow | `const h: { (o: Placed): Placed; (o: ReadonlyArray<Placed>): ReadonlyArray<Placed> } = (o) => [placed]  (o annotated as the union)` | refused | TS2322 (table.ts:75). The right body answering the union is refused as well, TS2322 (:76), and with Effect answers too. Of the right bodies tried only <A extends Placed | ReadonlyArray<Placed>>(o: A): A compiles (:77). A cast of the wrong arrow to the object type was refused here, TS2352 (:78).
- Generic and overloaded at once, as declarations | `function i<F extends Order>(f: F): Added<F>; function i<F extends Order>(f: ReadonlyArray<F>): ReadonlyArray<Added<F>>; function i<F extends Order>(f: F | ReadonlyArray<F>): Added<F> | ReadonlyArray<Added<F>> { return [] }` | accepted | A list returned for one record: no error (table.ts:80-82). Another VARIANT is refused, TS2322 (:85), when the implementation carries F and answers in F; with a plain implementation over Order it is accepted (:86-88). The right body compiles with an own list predicate (:89-91), and callers get .carrier from one and from a list (:97).
- Generic and overloaded at once, as an object type of two generic call signatures | `const i: { <F extends Order>(f: F): Added<F>; <F extends Order>(f: ReadonlyArray<F>): ReadonlyArray<Added<F>> } = <F extends Order>(f: F | ReadonlyArray<F>): ReadonlyArray<Added<F>> => []` | accepted | No error (table.ts:92), nor for an Effect.fn that always answers a list (:95). So the check the non-generic object type makes is lost once its signatures carry a type parameter. Another variant is still refused, TS2322 (:93). The right body compiles with no cast (:94).
- A conditional type over S | `<S extends Status>(s: S): S extends 'placed' ? Placed : Shipped => shipped` | refused | TS2322 (table.ts:99). A right body with no cast was not tried.

## probe: repositories

- **RunRepository.insert** | today: <F extends RunFields>(fields: F) => Effect.Effect<(typeof Run.cases)[F['status']]['Type']> (/Users/v/lab/app-template at HEAD, application/core/chat/infra/data/run.repository.ts:34; the copy with the v4 draft, same file :46-48). The unchecked two-index form. Body: decodeUnknownOne(Run.cases[fields.status]) under a WORKAROUND note, draft :92-98. | under Extract: Body unchanged: does not compile, TS2322 at :63, 'types returned by insert(...) are incompatible'. One cast on the returned value: the file compiles. NO CAST also compiles: decode with the whole union, decodeUnknownOne(Run), then Option.filter(made, Run.isAnyOf<F['status']>([fields.status])); without the named type argument it is refused, TS2322. Patch (insert and update together): patches/insert-update-extract-no-cast.diff, lint clean, needs bun fmt; it leaves the WORKAROUND comment, now stale, in place. Under every form that compiles, the only errors left are 47 in three unit files (ask-message, reply-to-message, retry-message), because the doubles answer one fixed variant and today's spelling lets them. With recordRunWrites (chat-repository.test-fake.ts:108) rewritten generically, 10 errors stay for insert and update together. A map by status, RunByStatus[F['status']], needs the cast. | wrong body today: Decoding every insert as Run.cases.queued compiles today: type check exit 0. Under Extract: refused with no cast (TS2322); accepted with the one cast; also accepted if the right isAnyOf filter follows it, where by reading it would die for another status, not answer a wrong variant; also accepted if the filter is handed ['queued'] under the named F['status']. | test of the value: Callers outside tests pass only 'queued' (ask-message.use-case.ts:64, retry-message.use-case.ts:58). Integration, read and not run: application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:147-175 checks the queued value against its fields and getOne; :190-210 checks a failed one by instanceOf and getOne; started ones are inserted at :124, :135 and :328. By reading, the wrong body stays right for 'queued' and would turn the failed and started cases red, as the queued schema refuses those rows. Unit: no case runs the repository; under the wrong body 63 files, 360 cases passed, none red.
- **RunRepository.update** | today: <T extends Run>(set: T, where) => Effect.Effect<(typeof Run.cases)[T['status']]['Type']> (HEAD run.repository.ts:43; draft :54-57). The unchecked two-index form. | under Extract: Body unchanged: does not compile, TS2322 at :63. One cast on the returned value: the file compiles. NO CAST also compiles: decodeUnknownOne(Run), then Option.filter(written, Run.isAnyOf<T['status']>([set.status])); without the named type argument TS2322. Errors left: 39, all in the same three unit files' doubles. Callers keep their types: an update given a StartedRun answers a StartedRun, a union of two its two variants (probes/real.ts:22-24). | wrong body today: Returning `set` unchanged compiles today: exit 0. Under Extract it is refused with no cast (TS2322), and even `return set as Extract<...>` is refused, TS2352. No spelling can tell a stored Run from the given one of the same status once it goes through the guard as a Run. | test of the value: Callers pass a FailedRun (ask-message.use-case.ts:91, retry-message.use-case.ts:71, reply-to-message.use-case.ts:79 and :86), a StartedRun (reply :81, the one whose narrowed answer is needed) and a CompletedRun (reply :146). Integration, read and not run: run.repository.e2e.ts:256-273 covers all three over four arrows (rows :104-140), checking the answer's class at :270 and its equality with the stored Run at :271. By reading, `return set` turns it red, as updatedAt moves by a second; :294-322 would turn red as well. Unit: 63 files, 360 cases passed under the wrong body, none red.
- **MessageRepository.getOne** | today: <A extends Message['author'] = Message['author']>(where: MessageWhere<A>) => Effect.Effect<(typeof Message.cases)[A]['Type'], MessageNotFoundError> (HEAD message.repository.ts:89, its predicate :48; draft :101-103, predicate hasAuthor :60-63). The unchecked two-index form, behind an own predicate given to Schema.refine (:126-128). | under Extract: Body unchanged: does not compile, TS2322 at :114. NO CAST compiles once hasAuthor's own predicate is respelled `message is Extract<Message, { readonly author: A }>`: two lines, lint and format clean, patches/getone-extract-own-predicate.diff. One cast on the returned value compiles too. Errors left: 14, all doubles in three unit files (user-chat-controller 1, reply-to-message 10, title-chat 3). A map by author compiles the same way with its predicate respelled. | wrong body today: All three compile today, exit 0: decoding with Message.cases.assistant; dropping the refine; inverting the predicate. Under Extract with the respelled predicate and no cast the first two are refused (TS2322) and the inverted predicate is still accepted, so the predicate stays unchecked. | test of the value: Callers name author 'user' (reply-to-message.use-case.ts:156) or no author (title-chat.use-case.ts:48, user-chat-controller.ts:149). Integration, read and not run: message.repository.e2e.ts:225-259 checks the 'user' value (:251-252) and MessageNotFoundError for a reply (:247-257); :198-223 checks the value with no author named (:214), for a user's message only. By reading, each of the three wrong bodies turns at least one of these red. No case reads an assistant's message through getOne with no author named, a form two callers can meet by type. Unit: 63 files, 360 cases passed under each wrong body, none red.
- **SchemaRowCodec.decodeUnknownOne** | today: <S extends Schema.Top & { readonly DecodingServices: never }>(model: S) => (row: Option<unknown>) => Effect<Option<S['Type']>> (packages/schema/schema-row-codec.ts:107-110, the same at HEAD). A member of the type parameter: unchecked. | under Extract: Extract does not apply, as no discriminant is involved. The checked spelling is <A>(model: Schema.Top & { readonly DecodingServices: never; readonly Type: A }) answering Option<A>: the file compiles with no cast, and only run.repository.ts then fails (2 errors), as it passes a generic case, Run.cases[fields.status]. With insert and update in the no-cast Extract form above, those errors go: sources and integration files compile, and only the 10 doubles stay. Patch: patches/decode-unknown-over-A.diff, lint and format clean. Schema.Codec<A, unknown> and Schema.Decoder<A> also break chat.repository.ts, where A is inferred unknown. Schema.Schema.Type<S> needs a cast in each function, and under that cast a wrong body compiles. | wrong body today: Answering the undecoded row compiles today: exit 0. Under <A> it is refused, TS2375. | test of the value: Unit, checked and red under the wrong body: packages/schema/__tests__/schema-row-codec.test.ts:88-101, both members of a union by class and equality. Also red: schema-field.test.ts:52-66, run.model.test.ts:36-47, message.model.test.ts:28-39. 5 cases failed of 360. Both halves of the drafted strict clause are met here already.
- **SchemaRowCodec.decodeUnknownMany** | today: <S extends Schema.Top & { readonly DecodingServices: never }>(model: S) => (rows: ReadonlyArray<unknown>) => Effect<ReadonlyArray<S['Type']>> (packages/schema/schema-row-codec.ts:112-115, the same at HEAD). Unchecked, like its sibling. | under Extract: Same as decodeUnknownOne: the <A> spelling compiles with no cast, and its two callers (message.repository.ts:148, chat.repository.ts:86) compile unchanged. | wrong body today: Answering the undecoded rows compiles today: exit 0. Under <A> it is refused, TS2375. | test of the value: Unit, checked and red under the wrong body: packages/schema/__tests__/schema-row-codec.test.ts:120-131, a list with both members in order, by strict deep equality. It is the only case that turned red (1 of 360).

folder: /private/tmp/claude-501/s/081770698815/scratchpad/ruleV2-researcher

## full: second draft (before the check)

diff: answer-type-rule-v2.diff (beside this file)

- F1: done. signatures.md, answer-type-follows-the-argument, step 4, last item ('a signature may be generic and overloaded at once'), and the insert pair of the example: each signature carries F, so one shipped order's fields, alone or in a list, come back with the carrier (callers in probes/right.ts compile).
- F2: done. units.md, variation-is-a-value: its Requirement is as at HEAD; one Applicability item names the case left by its kind (another answer type, or a failure the others never have).
- F3: done. The sentence on removing a type parameter whose last caller goes is cut from step 1.
- F4: done. Step 3's example takes the id: build<F extends OrderFields>(fields: F, id: OrderId): F & Pick<Order, 'id'>.
- F5: done, with another id. signatures.md, wrong-answer-is-refused, strict. The id covers both halves (the compiler first, else a test), so the block states one property. answer-type-follows-the-argument is form.
- F6 with R1: done. The table in wrong-answer-is-refused is written from the probe's table. One caveat is mine, not in the probe's table: one index by a type parameter accepts a wrong body where one value fits every key's type (Same[K] over two text fields, and a map whose variants overlap in shape: no error, probes/more.ts sameTyped and overlapping). The probe had left the overlap case as 'not probed'.
- F7: done. Step 5: over a union's variants, one union parameter and the wide answer, never a function per variant; over other shapes, a named function for each shape a caller outside tests passes.
- F8: done. 'Opposite acts' and Struct.pick/omit are cut; step 1 says 'the answer's type, its failure included'.
- F9 with R2: done. Step 1 asks whether a caller outside tests, 'as it stands', reads a field only the narrower type has or passes the answer where that type is asked for. I added 'where no form adds an absence or a failure', or step 1's second half could answer before step 2 is asked. By reading, MessageRepository.getOne keeps its generic: reply-to-message.use-case.ts passes the answer to a parameter typed UserMessage.
- F10: done. The sentence moved to wrong-answer-is-refused's Purpose and says 'under a function's overload declarations'.
- F11: done. 'names the type argument by hand (getOne<'shipped'>(where))' replaces 'annotates'.
- F12: done. effect/functions.md, effect-function-form: Applicability untouched; the exception is in the Requirement's name item, which also calls the overloaded function 'a plain function', so it is not asked to be Effect.fn. To stay at 120 lines, 'handed to a builder that installs it' became 'a builder installs'. The form itself (declarations over one wrapped function) is stated once, in overloads-are-call-signatures.
- F13: done. data/repositories.md, repository-question-is-a-where, one Applicability item.
- R3: no text, as ended. The main session shows parts 108, 109 and 212 beside the rule.
- Missed, Effect's examples: done, each named as Effect 4's and read in repos/effect/packages/effect/src (4.2.1). Step 3: the tagged union's isAnyOf (Schema.ts:6441) and Effect.catchTag (Effect.ts:2918, 'const K extends Tags<E> | Arr.NonEmptyReadonlyArray<Tags<E>>'). Step 4: Arr.filter (Array.ts:3984, the refinement signature before the predicate one in each pair). Step 2 keeps Arr.head (Array.ts:1139) and Arr.headNonEmpty (:1164).
- Missed, one or a list through one type parameter: done, step 3, second item.
- Missed, a union parameter with a default: done, step 3, first item, and getOne in the example (<S extends Order['status'] = Order['status']>).
- Not among the ended findings, from the checker's 'corrected' lines: choices.md's exemption now covers any shape of a function's overloads, not only one record or a list, since step 4 allows two or three shapes.

## full: check clean / not judged

- clean: Findings of the first draft, ended in this text: F1 (step 4's last item and the insert example), F3 (sentence cut), F4 (`build` takes the id), F5 (a strict block of its own beside a form one), F6 with R1 (table; my run agrees with it, with the wording gap of V6), F7 (step 5 gives the wide answer over variants), F8 (cut, 'its failure included' added), F9 with R2 ('as it stands'), F10 (Purpose names overload declarations only), F11 (type argument named by hand), F12 (Applicability untouched, name exception in the Requirement, 120 lines).
- clean: Ended in part: F2, whose words left the Requirement, but the Applicability now exempts too much (V2). F13, whose line is there but is unconditional and pulls against step 1 (V3). R3 needs no text, as decided.
- clean: The 'missed' lines are in: isAnyOf and Effect.catchTag in step 3, Arr.filter in step 4, one or a list through one type parameter, a union parameter with a default. I read each at repos/effect/packages/effect/src: Schema.ts TaggedUnionUtils.isAnyOf, Effect.ts catchTag, Array.ts filter (refinement before predicate in each pair), head and headNonEmpty. All are as the rule says.
- clean: Trial, a repository's insert of one variant's fields: step 3, `<F extends OrderFields>(fields: F) => F & Pick<Order, 'id'>`, where a caller reads the variant's field; else step 1, the wide type. Readers agree once the callers are known, apart from V5.
- clean: Trial, the same insert for one or a list: step 4 with F on each signature, as the example shows, where callers outside tests pass both shapes. Step 3's question can also be answered yes first, but its second item (the answer is 'itself neither') and the example send the reader on.
- clean: Trial, a read by id that names no status: step 1, the wide model. No difference between readers.
- clean: Trial, a read whose where names a status: signatures.md gives step 3, `Extract<Order, { status: S }>`, or step 1 where no caller reads the narrower type. repositories.md:35 always gives the variant, so two readers differ (V3).
- clean: Trial, a label built from an order of any status: step 1, `(order: Order) => string`. No difference.
- clean: Trial, a pair where one answers an Option and the other fails: step 2, two named functions. No difference for a pair whose caller knows which it wants. A check over a whole union is wrongly caught by the same step (V1).
- clean: Trial, an option flag that turns one question into another: signatures.md leaves it outside and variation-is-a-value asks for a method of its own. Readers can differ where the flag also changes the answer's type (V2).
- clean: Compiled in my own copy of HEAD with the diff applied: the drafter's right.ts, accepted.ts, lambda.ts and more.ts, exit 0. With refused.ts and wrapper.ts added, exit 2 with 14 errors, one per declaration. So the examples compile and each table row behaves as written for the bodies probed. Type check with the probes moved out: exit 0.
- clean: rule-is-one-trait: each of the three blocks in signatures.md holds one property, with fields in order and a Tier. The ordered list and the table sit inside Requirement, as that rule allows.
- clean: rule-reads-whole-alone and line-sits-in-its-layer: none. No project path, symbol or domain word in the new or edited text; examples use Order; TypeScript 7, Effect 4 and Bun 1.5 are named with their versions.
- clean: rule-loads-where-it-can-be-broken: none. The new file has the same six globs as typescript.md, from which its blocks move, and they reach the __tests__ files that the test clause binds.
- clean: instruction-file-within-its-limit: signatures.md 110, typescript.md 88, effect/functions.md 120, units.md 86, choices.md 59, repositories.md 113. markdownlint over the copy with the project's configuration: exit 0.
- clean: choices.md edit: none. The ternary on 'which shape of its overloads an argument has' covers the two or three shapes of step 4 and leaves a choice over a union's variants total.
- clean: effect/functions.md edit: none. The added exception names the overloaded function 'a plain function', and overloads-are-call-signatures gives its form. The shortened words about a builder keep their meaning.
- clean: overloads-are-call-signatures: moved whole. Its new item agrees with the wrapper probe (Effect.fn's result is refused against two call signatures, TS2322). generic-carries-the-variant is named nowhere else in .claude or docs/knowledge.
- clean: Read whole against the new blocks, with no other clash found: typescript.md, simplicity.md, functions.md, arguments.md, effect/schemas.md, tests/cases.md, always.md, rules-for-rules.md. business-rules.md clashes only as in V1, units.md as in V2, repositories.md as in V3 and V7.
- not judged: Whether the rule changes what an agent writes: no run with and without it was made. The trials above are my own reading, not two separate agents.
- not judged: The other rule files that load on TypeScript (names.md, steps.md, failures.md, services.md, effect/errors.md, effect/modules.md, tests/doubles.md and the rest) were searched for a few words (`ensure`, `overload`, `narrow`, `Option.none`), not read whole against the examples.
- not judged: bun lint and bun fmt were not run over the examples here; the drafter's result is taken as reported.
- not judged: Whether the project's code meets wrong-answer-is-refused (RunRepository.insert and update, MessageRepository.getOne): outside this pass, and no integration case was run.
- not judged: The drafter's account does not say which sentence changes if the owner answers that a repository's insert and update always take one or a list, though its brief asked for it. By my reading it is step 4's 'each passed by a caller outside tests that knows which it holds', with step 1's caller question, and repositories.md would then state the exception.
- not judged: Commit 553660e3b2 was not read: the lookup ran in my copy, which has no history. That F9 agrees with it rests on the brief's words.
- not judged: That the diff still applies beside the L4 and L11 rule drafts was not rerun.
