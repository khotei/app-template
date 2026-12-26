**Answer.** The formatter is already nearly as strict as it usefully gets: of its options, only `jsdoc` (rewraps doc comments at the 100-column width) is worth turning on. The real gains are four import rules of `bun lint` that hold what `bun fmt` leaves open. They cost one edit in one test file. Both open roadmap items on `make fmt` have an answer below.

Everything was run on copies of dc94660669 with Bun 1.5.0. Option names come from `bun fmt --help --all`, `bun lint --explain <rule>` and the docs in `node_modules/.bun/bun-types@1.5.0/node_modules/bun-types/docs`. Formatter counts are over 420 files, because that copy left out `docs/tickets` (3 json files).

## Decisions for the owner

1. **Group A, imports: turn on four rules and one option?** Recommended: yes.
2. **Group B, doc comments wrapped by the formatter: turn on?** Recommended: yes, as its own commit (90 files, mechanical).
3. **Group C, `make fmt` stops rewriting `==`: change the recipe?** Recommended: yes, one flag.
4. **Groups D, E and F: leave off?** Recommended: yes.

## Group A: imports, what `bun fmt` does not hold

`bun fmt` groups, sorts and merges imports. On a planted file it did not move an import that sits below code, did not add the blank line after the last import, and did not move anything past a side-effect import (`import './x'`).

| Candidate | Refuses | Findings | Fixes itself | Recommendation |
|---|---|---|---|---|
| `@typescript-eslint/no-import-type-side-effects` | `import { type A } from 'x'` where every name is a type | 0 | yes | on |
| `no-duplicate-imports` | two import statements for one module | 1, `application/core/chat/__tests__/controllers/user-chat-controller.test.ts:5` | no | on, one hand edit |
| `import/first` | an import below other code | 0 | yes | on |
| `import/newline-after-import` | code right under the last import | 0 | yes | on |
| option `fixStyle = "inline-type-imports"` of `consistent-type-imports` | nothing new; the fix writes `import { type A, b }` instead of splitting it in two | 0 | is the fix | on, with the row above |
| `import/no-unassigned-import` | `import './setup'` | 1 false: the type-only `import type {}` at `runtime/__tests__/testing/e2e/e2e.test-setup.ts:13`; 0 with an `allow` list | no | optional, see group C |

Together they fix today's de facto form: `import type { A }` when all names are types, `import { type A, b }` when mixed. The chat already writes it so (`application/core/chat/controllers/user-chat-controller.ts:7-8`). No rule under `.claude/rules/` states this.

**Do not take `import/no-duplicates` with `prefer-inline` instead.** It fixes itself, but its fix merged `import '#/cls'` with `import type { Reg } from '#/cls'` and dropped the side-effect import. The planted program printed `registered: true` before the fix and `false` after. `no-duplicate-imports` only reports that pair.

## Group B: doc comments

`jsdoc = { capitalizeDescriptions = false, commentLineStrategy = "keep" }` in `[fmt]` rewraps `/** … */` comments at 100 columns.

- It changes 90 files, +330 −300 lines, and a second run changes nothing.
- With the option's defaults it changes 91 files; compared word by word, the only change was "floci's" to "Floci's". That is why capitalising is turned off. I did not repeat the word comparison on the "keep" variant.
- Doc-comment lines over 100 columns drop from 48 to 20. The leftovers I looked at are 101-103 columns, for example `runtime/apps/workers.app.ts:19`.
- It does not touch `//` comments, and it leaves the `comment-says-why` forms alone. The tree's docs have no tags, lists or code fences for it to reorder.

Example:
```diff
- * A chat as `chats` holds it, read with its newest Run: an update writes its title and its
- * context both, as read, and `updatedAt`; no json variant holds `context`.
+ * A chat as `chats` holds it, read with its newest Run: an update writes its title and its context
+ * both, as read, and `updatedAt`; no json variant holds `context`.
```
Cost: one wide diff now; later, editing a word reflows its paragraph, which authors do by hand today.

Nothing else can hold 100 columns in code. `max-len` is refused by `bun lint` ("is a formatting rule, bun fmt does that"), and `bun fmt` never breaks a string. 196 code or string lines are over 100, mostly test titles and prompts.

**Groups A and B together** (run with `no-duplicates` in place of `no-duplicate-imports`, before I found its bug): `make fmt` changed 91 files, then `make lint` and `make typecheck` passed, and all 598 unit tests passed. `bun lint` took 2.0-2.7 s against 2.2-3.1 s before; `bun fmt --check` stayed at 0.04-0.07 s.

## Group C: the two open items of "From bun-lint"

**1. `make fmt` rewrites `x == undefined` to `===`. Confirmed.** No option of `eqeqeq` prevents it: I tried `always`, `smart`, `allow-null` and all three `null` values. The rewrite is a suggestion, so plain `--fix` leaves the line and `--fix-suggestions` changes it. The tree has no `==` today.

- **Option 1 (recommended):** add `--rule 'eqeqeq: off'` to the `bun lint --fix` call of the `fmt` recipe. The planted lines stayed as written, and `make lint` still reports them. Cost: `typeof x == 'string'` is then also fixed by hand.
- **Option 2, in addition:** `@typescript-eslint/no-unnecessary-condition`. It has 0 findings in the tree and refuses `x === undefined` where `x` is `string | null`, which is the wrong result of that rewrite; `tsc` accepts it. It does not catch the rewrite when the type includes both `null` and `undefined`.

```diff
// Makefile, target fmt
- bun fmt; bun lint --fix --fix-suggestions; status=$$?; bun fmt && exit $$status
+ bun fmt; bun lint --fix --fix-suggestions --rule 'eqeqeq: off'; status=$$?; bun fmt && exit $$status
```

**2. `consistent-type-imports` can drop a module's load. True under Vite, not under Bun.** I planted a class imported plainly and used only as a type:

| Runner | Module loaded before the fix | After the fix |
|---|---|---|
| `bun` and `bun build` | no | no |
| Vite 8.3.4 | yes | no |

- So the fix makes the two agree, and Bun already ignored such an import.
- Vite also loads the module for `import { type Reg }`, which is what `no-import-type-side-effects` refuses.
- The tree has no side-effect imports. The safe way to write one is a bare `import 'x'`, which this fix keeps.
- Recommended: close the item with group A. If the owner wants side-effect imports banned outright, `import/no-unassigned-import` with an `allow` list has 0 findings.

## Group D: more sorting, leave off

| Candidate | Findings | Why off |
|---|---|---|
| `member-ordering`, interfaces and type literals A-Z | 90 in 49 files, no fix | refuses the chat's service contract, listed create, list, get, rename, delete: `user-chat-controller.ts:48`, `:55`, `:64` |
| the same, interfaces only | 24 in 15 files, no fix | refuses `application/core/chat/domain/chat-context/chat-context-cutter.ts:14` |
| `member-ordering`, class members A-Z | 60 in 32 files, no fix | refuses `application/core/chat/domain/message/message-factory.ts:41` |
| `member-ordering`, default groups | 14 in 6 files, no fix | treats a static arrow function as a method, so it mixes our static fields and functions; for example `kernel/llm/llm-call.ts:34` |
| `sort-imports` | 731 in 275 files | contradicts the order `bun fmt` prints |
| `import/order` | 24 in 22 files | same: `application/core/chat/domain/chat/chat.model.ts:5` |
| `import/consistent-type-specifier-style` | 207 or 146, by style | either style refuses `user-chat-controller.ts` (line 7 or line 8) |
| `import/group-exports`, `import/exports-last` | 315 and 100 | refuse the chat's `export` on each declaration |
| `json/sort-keys` | not run | needs an `eslint.config.js`; the owner wants no linter config outside bunfig.toml |
| `react/jsx-sort-props` | 0 | no JSX in the tree |

**Named exports have no native sorter.** By my own script, 4 of 30 export lists are out of order: `application/core/chat/index.ts:1`, `:10` and `:14`, and `apps/queues/index.ts:1`. 8 files have `export … from` statements out of order. Only `eslint-plugin-perfectionist` would sort these; the owner decided against it, and I found no new reason to reopen that.

## Group E: other formatter options, leave at their defaults

| Option | Files changed | Why |
|---|---|---|
| `objectWrap = "collapse"` | 56 | one form for short objects, but it splits calls into chains where it cannot: `chat-context-summariser.ts:39`, `title-chat.use-case.ts:53` in the chat |
| `printWidth` 80 / 90 / 120 | 299 / 226 / 226 | 100 matches the docs lint; 80 and 90 also fail their own second check |
| `sortImports` with a type group first / last | 60 / 54 | separates a module's types from its values |
| `sortImports`, default groups | 197 | drops the owner's groups |
| `newlinesBetween = false` | 299 | drops the blank lines between groups |
| `semi`, `trailingComma` none / es5, `arrowParens` avoid, no `bracketSpacing` | 387, 327 / 280, 159, 381 | taste only |
| `experimentalTernaries`, `experimentalOperatorPosition = "start"` | 21, 5 | marked experimental |
| `quoteProps = "consistent"` | 2 | adds quotes to plain keys |
| `singleAttributePerLine` | 1 | one html file |
| `sortScripts`, `sortSideEffects`, `partitionByComment`, `ignoreCase` default, `sortTailwindcss`, `bracketSameLine`, `jsxSingleQuote`, `htmlWhitespaceSensitivity`, `embeddedLanguageFormatting`, `quoteProps` preserve | 0 | no effect on this tree |

`bun/format` (the formatter as a lint rule) has 0 findings and only repeats `bun fmt --check`.

## Group F: file kinds not formatted

- **Markdown:** 73 of 85 files would change. It also moved the continuation of multi-line code spans to column 0 and rewrote `*x*` to `_x_`. The bun-lint lab excluded it, and markdownlint holds it.
- **Shell (2 files), Makefile, husky hooks:** `bun fmt` answers "No parser could be inferred". A shell formatter such as shfmt would be a new tool, for two files.
- **SQL migrations, `openapi.json`, `api.generated.ts`:** generated, rightly ignored.

## Unverified

- Whether Alchemy's Lambda bundle (it uses rolldown, `repos/alchemy/packages/alchemy/src/Bundle/Bundle.ts:12`) treats type-only imports as Vite does or as Bun does.
- The exact final set of group A with B as one run: `no-duplicate-imports` was tested on the tree and on planted files, but the full typecheck and unit run used `import/no-duplicates`.
- The e2e tests, which the brief excludes.
