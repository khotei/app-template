# L26, the check of its Shape

One read-only workflow over `c0aa794b74` drew the Shapes of L25 and L26 together: for each a `shaper`
(`opus high`) drafted it from the research of part 476, a Rules reviewer (`opus medium`) and a Design
reviewer (`opus high`) read it, each applying its diff in a copy and planting breaks, and the `shaper`
revised it. Eight agents for the two steps, 1,939,989 tokens; the machine slept from about 00:37 to
07:57 of 2026-12-26 while it ran. Its answer for this step:
L26 selectors: 19 findings from 2 of 2 checkers; second draft written as selectors-shape-v2.md; taken 19, declined 1; questions for the owner: 2. The second draft is the step's Shape in
`lab.md`; its diff is `selectors-v2.diff`, one diff a commit under `commits/`.

## The findings

- R1 [rules] static-calls-static-by-class-name — strict bunfig.toml, no-restricted-syntax: MethodDefinition[static=true] ThisExpression:not(ClassBody ClassBody ThisExpression) — The narrowing drops every `this` two classes deep, statics included: `static make() { return class { static readonly max = 3; static isOpen(n: number) { return n < this.max } } }` passes bun lint and make typecheck, though a static method names `this`. Decisions 3 and 6 do not say so. — shown — fix: Use `MethodDefinition[static=true] ThisExpression:not(MethodDefinition[static=true] ClassBody ThisExpression), MethodDefinition[static=true] ClassBody MethodDefinition[static=true] ThisExpression`; seen refusing the inner statics, passing inner instance methods, 0 findings on the tree.

- R2 [rules] overloads-are-call-signatures — strict bunfig.toml, no-restricted-syntax: TSIntersectionType > TSFunctionType ~ TSFunctionType — An intersection of a function type with an object type that holds a call signature passes, and `bun lint --fix` swaps its members: `{ (id: string): unknown } & ((id: number) => string)` came back reordered and green, the harm the rule names. Decision 6 lists aliases alone. — shown — fix: Use `TSIntersectionType > :is(TSFunctionType, TSTypeLiteral:has(> TSCallSignatureDeclaration)) ~ :is(TSFunctionType, TSTypeLiteral:has(> TSCallSignatureDeclaration))`; seen refusing it, passing a function type beside a plain object type, 0 findings on the tree. Or name the gap in Decision 6.

- R3 [rules] one-home-per-requirement — strict docs/knowledge/tooling.md:30-33 as the diff leaves it; Shape Decision 1 — "An exception is a line above its own …, never an `overrides` entry for its file" is a requirement written only in a doc for people, which binds no agent; no rule or CLAUDE.md holds it (read-key-order-is-stated covers sort-keys alone). Decision 1 says no rule or CLAUDE.md line changes. — shown — fix: A Decisions entry for the owner: in comment-says-why (principles/comments.md, which loads on bunfig.toml, .misc/**/*.mjs and the code; the root CLAUDE.md is at its 120 lines) replace "Linter and compiler directives are code, not comments." by "Linter and compiler directives are code, not comments; one that silences a lint rule frees one line and says why, `// eslint-disable-next-line <rule> -- <why>`, never an `overrides` entry for the file, which replaces the rule's whole list." tooling.md keeps the explanation alone. — for the owner

- R4 [rules] static-calls-static-by-class-name — strict Shape Decision 4 (where a ban is wider than its clause) — The static `this` ban also refuses `this` of an object literal built in a static method (`{ n, get double() { return this.n * 2 } }`), where `this` is the object, not the class; the message's advice would be wrong there. Decision 4 does not list it. — shown — fix: Add the case to Decision 4's list of places that take a disable; the tree has none.

- R5 [rules] claim-only-what-was-seen — strict (the brief: a ban that restates no clause is a finding) Shape, The bans: both no-restricted-imports rows for AnthropicClient — The cited kernel/CLAUDE.md:3-4 says what the kernel holds and forbids no import elsewhere; application/CLAUDE.md bars @effect/* from services, use cases, controllers and infra/data only. The ban also refuses type imports and tests. Decision 4 does not list it as wider. — shown — fix: Say the ban rests on the owner's order (part 479) and the roadmap's item, that no clause states it, and list it in Decision 4. No new instruction line, as the check prints the fix (line-earns-its-place).

- R6 [rules] red-test-questions-the-code-first — strict Shape Decisions 4 and 5; the it.effect/it.live only, skip, skipIf, runIf row — The rule's Subject is a test a change turns red. A new case under `it.effect.skipIf(<condition>)`, a `runIf`, or a skip of a test never red is outside it, so the ban is wider there; Decision 5 admits a missing clause for `only` alone. — shown — fix: Say in Decision 5 that `only`, `skipIf`, `runIf` and a skip of a test never red have no clause and rest on the owner's pick.

- R7 [rules] claim-only-what-was-seen — strict Shape, The bans: the throw / try / extends Error row — `try` with a `catch` is held to effect/modules.md:41-42, "success or failure as data `Result`", which names a module for a value and does not ban `try`; a try/catch that recovers without making such a value is refused by the gate and by no quoted clause. — shown — fix: List `try` in Decision 4 as wider than its clause.

- R8 [rules] The brief: every docs line the diff makes false docs/knowledge/tooling.md:27-30 as the diff leaves it — "one selector a form" is false (one entry holds throw, try and the class). "reads the text and no types, so three pass it" has a wrong count and a wrong cause: more forms pass (annotateLogs, a list mapped elsewhere, a function type beside an object's call signature), and a static arrow passes because the selector names MethodDefinition alone. — shown — fix: Write "one entry a form or a group of one kind" and "It does not see, among others: …", with the reason dropped.

- R9 [rules] claim-only-what-was-seen — strict Shape question 2 (vitest/no-disabled-tests) — The stated cost leaves out that the rule also refuses a case with a title and no function: `it('a')` gives "Test is missing function argument". — shown — fix: Add it to the cost the owner weighs in question 2.

- D1 [design] design: duplicate of a library check no-restricted-syntax: Effect.Do; no-restricted-properties: Object.* (bunfig.toml:50-53,64) — The pinned Effect language service's effectDoNotation and preferEffectRecord, part of group 4 which the owner also picked, refuse everything these five lines refuse and also the aliased forms they pass (Do imported, E.Do, Effect['Do'], const O = Object). All give 0 findings in the tree. The Shape never mentions group 4. allOfMapToForEach and extendsNativeError overlap in part: the selectors alone see Effect.all(Arr.map(...)) and extends TypeError. — shown — fix: Drop the Effect.Do selector, the four Object.* entries and the Object.fromEntries disable, leaving them to group 4's step; keep the Effect.all, Error and Math lines. Or keep both and state the overlap in Decisions. — for the owner

- D2 [design] false green no-restricted-imports: the Anthropic client (bunfig.toml:43-44; roadmap.md:923-925) — Generated.make of @effect/ai-anthropic, and the subpath /Generated, build a client whose requests write no usage row and pass the ban; the draft sends this to the roadmap although one entry in this step's own no-restricted-properties refuses it with 0 findings. — shown — fix: Add { object = "Generated", property = "make" } to no-restricted-properties and the /Generated subpath to the import ban; write the package bans as exact `paths` names instead of regex patterns; shorten the roadmap item to import() and a renamed Generated.

- D3 [design] false red no-restricted-syntax: this in a static method (bunfig.toml:69) — The selector refuses `this` inside an object literal's method or getter, or an inner function with its own `this`, when it sits in a static method; there `this` is not the class. — shown — fix: Append :not(MethodDefinition > FunctionExpression FunctionExpression ThisExpression); seen passing the three sound forms and still refusing this.max in the body, in an arrow and in a default parameter, 0 findings in the tree.

- D4 [design] false green no-restricted-syntax: it.effect only/skip (bunfig.toml:71) — A skip or an only given as an option, describe('x', { skip: true }, ...), it('x', { skip: true }, ...) or it.effect('x', fn, { skip: true }), passes the lint, the typecheck and the unit run; the project already writes the options form for { concurrent: false }. — shown — fix: Add a selector on an only or skip property in the options object of it, it.effect and describe (not probed), or name the gap in Decision 6 and tooling.md.

- D5 [design] false red Question 1: a ban on switch (commits/Q-switch.diff) — The ban refuses a total switch with no default over a literal union, which tsc accepts and the strict half of choice-over-a-closed-set-is-total allows; no commit in the repository's history contains a switch. — shown — fix: Answer (b), no: leave it to review. — for the owner

- D6 [design] ban wider than its clause no-restricted-syntax: it.effect skipIf/runIf (bunfig.toml:71) — red-test-questions-the-code-first binds a test that a change turns red; a new case run only under a condition is outside it, yet skipIf and runIf are refused. Decision 4 does not list this, and vitest/no-disabled-tests of question 2 allows skipIf by its own page. — shown — fix: Drop skipIf and runIf from the selector, or add the line to Decision 4 with its cost. — for the owner

- D7 [design] message does not say what to write messages of the throw/try/Error selector and of the client ban (bunfig.toml:43,67) — The message on throw names neither Effect.fail nor Effect.die, as one text covers three forms; the message on the client never names LlmClient.layerClientFromConfig. — claimed — fix: Split the selector into three entries with a message each; end the client's message with the static to take.

- D8 [design] false statement in a doc docs/knowledge/tooling.md:29 — "so three pass it" is a closed count, and many more forms pass: import aliases, computed members, the options form, extends globalThis.Error, object types intersected. — shown — fix: Write that a form reached by another name passes, with the three as examples.

- D9 [design] nit: overlap not stated Decision 9 and the architecture.md row for AnthropicClient — Outside application/ and kernel/ the import is TS2307 already, and L23's zones 4 and 13 cover most of a module; the ban is alone only in infra/adapters, infra/queues, infra/settings, the other kernel parts and tests. — shown — fix: Say so in one line of the Decision.

- D10 [design] earns no catch selectors with no use in the history: Effect.Do, enum, it.effect only/skip/skipIf/runIf, Math.max — git log -S over the source folders up to c0aa794b74 finds no commit that ever wrote these forms, so the bans are unlikely to catch anything here; enum and Effect.Do are the plainest cases. — shown — fix: Keep them by the owner's order at one line each, or let him drop enum and Effect.Do knowing this. — for the owner

## Taken

- R1: reproduced on the first draft (0 findings); the selector now refuses a static method of a class built inside another. Three classes deep still passes, and Decision 9 names it.
- R2: reproduced, and `bun lint --fix` seen swapping the two members; the selector now takes object types with a call signature.
- R3, in part: the docs line is now a fact, not a requirement. The rule line itself is declined, with its old and new text in Decision 1 for the owner.
- R4: solved in the selector with D3, so `this` of an object literal passes and needs no line in the list of wider cases.
- R5: Decision 8 says the client's ban rests on the owner's order and the roadmap's item, that no clause states it, and that types and tests are refused too.
- R6: `skipIf` and `runIf` are dropped (Decision 4); `only` is said to have no clause (Decision 8); a skip of a case never red is listed as wider (Decision 7).
- R7: `try` is listed as wider than its clause (Decision 7) and marked so in the table.
- R8: tooling.md now says one entry a form, no count, and gives its examples as 'among others'. 'They read the text and resolve no name' stays as the reason a form reached another way passes.
- R9: the cost is in question 2, seen (`it('a')` refused); the pick is now our own selector, which does not refuse it.
- D1: rerun with the four diagnostics at error. Effect.Do and the four Object.* entries are left to L25, as question 1 with a ready diff for keeping both. Two forms pass there that ours refuse: `const { keys } = Object` and `.misc/**/*.mjs`.
- D2: reproduced; `Generated.make` and the `/Generated` path are banned, the package bans are exact `paths`, and the roadmap item names only `import()` and a renamed `Generated`.
- D3: reproduced on three forms; all pass now, and the body, an arrow and a default parameter are still refused.
- D4: reproduced, with the unit run green. The gap is named in Decision 9 and tooling.md, and question 2's pick closes it by a selector seen refusing each form.
- D5: the question on `switch` is dropped (Decision 5); no commit ever wrote one (rerun).
- D6: `skipIf` and `runIf` are dropped from the selector (Decision 4).
- D7: throw, try and the class are three entries with a message each; the client's message names LlmClient.layerClientFromConfig.
- D8: the closed count in tooling.md is gone.
- D9: rerun, TS2307 in eight folders outside application/ and kernel/; zones 4 and 13 read in L23's second draft; one sentence in Decision 12.
- D10: rerun; Decision 13 says enum, Math.max and the Effect only/skip were never written here, and leaves the owner to drop any.

## Declined, whole or in part

- R3, the new line in `comment-says-why`: `check-change-seen-failing` (strict, loads on bunfig.toml, checks.md) already binds whoever writes an override to see every other ban over the same files fail again, and its Purpose names this harm. The proposed 'never an `overrides` entry' would also contradict the `sort-keys` override for `kernel/data/**/*.table.ts` in bunfig.toml. Old and new text stand in Decision 1 if the owner wants it.

## Unverified and not judged

- - `make check` whole and the e2e run were not run.
- That a `require()` of the client passes rests on the rule's page; an `import()` was seen passing.
- That a double must `throw` somewhere one day (Decision 7) is a guess; the tree has none.
- That L25 will carry the two diagnostics of question 1: its Shape is not written yet; only its shaper's trial configuration was seen naming them.
- Carried from the first draft, not rerun now: the `make fmt` run on `== undefined`; `make fmt` rewriting nothing for the three rules; TS2683 and TS2339 on `this` in a static field's `function`.
- How the linter behaves in CI's runner; the times (1.34 to 1.37 s before, 1.32 to 1.36 s after, load 16 to 18) were taken on this machine, under other agents' load.
- rules not judged: `make check` whole and the e2e run (barred); the merges over the L23 and L24 drafts; the lint's timings; the Shape's claim that Bun's transpiled output is byte-identical; the counts of findings per selector on the bare c0aa794b74, seen only as a green tree with the six comments in; workflow/pull-requests.md and the commit bodies, which do not exist yet; vi.mock, sort-keys and it.only not planted again.
- design not judged: make check and the e2e run (barred here); make fmt over `== undefined` (the draft's probe was not rerun); the draft merged over L23's and L24's diffs (read, not run); the selector proposed in candidate 4 (not probed); the wording of the docs beyond tooling.md:29.
