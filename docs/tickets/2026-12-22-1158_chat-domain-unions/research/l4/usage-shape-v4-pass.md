# L4's Shape: the owner's answers of part 274 and the audit's three cases

What L4's `shaper` (`opus high`) returned on 2026-12-24 (235,468 tokens, 29 tool calls for
this pass) after the owner answered the Shape in part (`request.md`, part 274). It changes
[usage-shape-v3.md](usage-shape-v3.md) only as its section 3 says. `usage-shape-v4.diff`,
kept beside this file, replaces `usage-shape-v3.diff`; `usage-instructions-v3.diff` stands
(the v4 file the report names is byte-identical to it and is not kept). Where the report
names a path in the session's scratchpad, the file name alone is written here. Kept as
returned.

---

The three test changes are in. All three land in commit 4, which already rewrites both test files over the new repository. The code diff is new; the instructions diff has no changed line, so v3 stays.

## 1. Diffs

- **Code and tests, new** (63 files): `usage-shape-v4.diff`
- **Instructions, docs and rules, unchanged:** `usage-instructions-v3.diff`. The `usage-instructions-v4.diff` beside it is byte-identical, so you need not keep it.
- **The copy:** branch `v4` of `usage-shape-v3`, six commits.

`git apply --check` on the tree's `HEAD` (`7b5f08ede6`) passes for each and for both together.

## 2. The three test changes, seen failing

I broke `services/user-llm-usage-meter.ts` as the audit names and ran usage's 59 unit cases. With v3's meter test, every one of these breaks stayed green.

| Broken | The one case that went red |
|---|---|
| `bytes: 0` handed to the pricing | "…writes a request cut by a timeout as an estimated timeout…" |
| `maxTokens: 0` | the same |
| both | the same |
| `usages.insert(…)` followed by `Effect.catchCause(() => Effect.void)` | "of an answered request whose usage is refused dies with the refusal" |

**The dropped row** is still proven by "builds a new period at now when none is open" in `llm-usage-period-state.test.ts`. I changed the start `buildCurrent` gives when none is open, and that case went red.

No source behaviour changes, so neither rule you cite strictly asks for these runs: one binds a change of behaviour, the other a check such as a lint rule.

## 3. Sections of the Shape that change

**Decision 2**
> **2. A reach outside `usage`: one reader of a setting behind a toggle.** `ConfigToggle.build(toggle, setting)` in `packages/config` serves usage's two settings and chat's `user-run-limit.ts`. It ends the roadmap item on the three copies. Decided by the owner (part 274: "You could change it here"): the lab skill's rail 5, at most one module a step, is lifted for `ConfigToggle`.

**Decision 8**
> **8. `LlmPriceRepository.update` keeps `update(set, where)`, answering `updatedAt` alone.** Decided by the owner (part 274: "why? we could pass in set anyting what we want? Leave as it is, and just refactor repository as we have on chat."). Not taken: `update(price: LlmPrice): Effect<LlmPrice>`.

**Counts**
> `open`: Decisions 5 and 6 (questions 1 and 2). `decided`: Decisions 1 to 4 and 8, question 3 with its cut, and the first six `Assumed` lines. For the owner to strike: the last `Assumed` line (one type, `LlmPriceFields`).

**Tests**, two bullets replaced and one added
> - **`user-llm-usage-meter.test.ts`:**
>   - The price double is a stub of the case's one price. The two-models case also asserts the recorded where, `[{ model }]`.
>   - The two rows of the first table compare the stored usage whole, its cost included. The timeout's is 240,276,000 nanousd: the request's 92 bytes at 3,000 and its 16,000 `max_tokens` at 15,000.
>   - New case: a usage insert that dies makes the billed call die with the same defect. The file's meter double takes an optional `insert` for it.
> - **`user-llm-usage-calculator.test.ts`** takes the shared `oneUsd`. The policy test's own constant and the e2e's expected zero totals stay.
> - **`llm-usage-period-calculator.test.ts`** is one case, the open period of the user's first usage and the where it reads by. The row "a new period at now when none is open" goes; `llm-usage-period-state.test.ts` proves it.

**"Waiting for the owner's answer on the tests' audit"** goes.

**Question 3**
> **3. Answered: yes (part 274).** The Intent's No-go on instruction lines is lifted for L4. Each `CLAUDE.md` line changes in the commit that makes it false. The details of questions 1 and 2 land in commit 5, as those questions are answered. The cut in `principles/simplicity.md:65` and `data/models.md:33-34` is allowed and is commit 6 alone.

The "If your answer is no" paragraph goes, and so does its line under `Unverified`.

**Commits**, items 4 and 6
> 4. **`LlmUsageRepository` over the model:** rows 3 and 6, its readers, the fixture; its Store and entity go. The meter's test gains the timeout's cost and the insert that dies, and the period calculator's test loses its repeated row. It holds a transitional meter, which reads the new `LlmUsageRepository` and still `LlmPriceStore`, its test holding two stored prices of its own; commit 5 rewrites both.
> 6. **The cut** of question 3 alone, as the owner allowed.

**Size**, the tests row
> | Tests | 29 | 1,000 | 1,431 |

- `usage`'s tests go from 2,167 lines to 1,725. The other two rows stay.
- The row grew mostly in counting: git no longer sees the shortened period calculator's test as a move, so it counts as one file removed and one added.

## 4. If `LlmPriceSet` took the form of `ChatSet`

This is not in the diffs. I tried it as a throwaway to see what it needs.

- **Row 8:** `LlmPriceSet = RequireAtLeastOne<Pick<LlmPrice, keyof LlmTokenPrices>>`. The method's body stays.
- **Row 7 changes too.** With the type alone, the type check refuses the call of `makeUpdate`, because `LlmPrice`'s update variant requires all four prices. Each price field then needs `Model.fieldEvolve({ update: () => Schema.optionalKey(…) })`. Chat needs none of this, as `title` and `context` have defaults.
- **Row 11, the use case:** no change. It still passes all four prices of a changed row.
- **Tests:** none has to change; with both edits the type check printed no error and usage's 59 unit cases passed. The repository's e2e would gain one case: an update of one price leaves the other three as stored.
- **Question 2's rule detail** is still needed, as the use case still writes prices that did not change.
- **What it costs:** the type would then allow a caller to write one price alone, which is the mix the races showed. Today's type refuses that.

## 5. What I ran

| Commit | Type check, lint, format, doc-lint | Unit cases |
|---|---|---|
| 4 | clean | 543 passed |
| 5 | clean | 539 passed |
| 6 | clean | 539 passed |

The unit counts equal v3's, as one case came and one row went. Commits 1 to 3 are v3's own.

**L6 still applies.** `user-identity-commit1-v3`, `commit1-docs-v3`, `commit2-v3`, `commit2-docs-v4` and `rule-v3` apply in that order over my two diffs. The full stack is clean on the same four checks, with 544 unit cases passed. I did not run its e2e.

I changed nothing in the tree.

## 6. Unverified

- The e2e on v4: not rerun. Only two unit test files differ from v3, whose e2e passed at each commit.
- `make check` whole, `make test-e2e` on the emulator, `apps/e2e`, and `make llm-prices` against the live page.
- Question 1's option (c), and the rule texts as instructions to an agent (no replay).
- Section 4's form on Postgres.
