# bun lint at Bun 1.5.0: every rule against this tree

Scratch copy of `chore/strict-checks` at HEAD (tracked files, `repos/` left out, 361 files linted). Findings are from one run with every category on as `warn`, the current `[lint.rules]` kept except `require-await` and `unbound-method` (removed so the categories turn them on), and 74 uncategorised non-deprecated rules named one by one (`import/enforce-node-protocol-usage` skipped: it needs an option). `bun lint --doctor`: 683 rules on (131 with the current config). Raw: `max.json` (11,198 findings), `max_tab.json`, `bunfig.max.toml`, beside this file.

Columns: total, outside tests, in tests (`__tests__/`, `__e2e__/`, `apps/e2e/`), category (from `bun lint -A all -D <category> --print-config`; `-` = no category, turned on only by name), T = needs types.

## 1. Bug-catching, zero findings

Off today, 0 findings in the maximal run; my reading of each rule's `--explain` text put it here. Marked: **TS** = the rule's own `--explain` says TypeScript reports the same mistake (turning it on in TS files double-reports); **TS?** = I expect tsc to refuse it too, unverified; **Effect** = overlaps an Effect language-service diagnostic in `tsconfig.base.json`.

| Rule | Cat | T | Note | What it catches |
|---|---|---|---|---|
| `bun/fast-check-no-unseeded-random` | - |  |  | Disallow Math.random() and fc.sample() inside a fast-check property |
| `bun/no-cast-to-brand` | - |  |  | Disallow casts to a branded type outside the module that declares it |
| `bun/no-cwd-dependent-path` | - |  |  | Disallow relative paths that depend on the directory the process was started in |
| `bun/no-eager-native-addon` | - |  |  | Disallow loading a .node native addon as soon as the module is loaded |
| `bun/no-env-at-module-scope` | - |  | Effect: Effect `processEnv` (error, application/ and two apps only) | Disallow reading environment variables as soon as the module is loaded |
| `bun/no-literal-temp-dir` | - |  |  | Disallow hard-coded temporary directories such as /tmp in favor of os.tmpdir() |
| `bun/no-negative-repeat-count` | - |  |  | Disallow a repeat() count that comes from a subtraction and can be negative |
| `bun/no-unhandled-emitter-errors` | - |  |  | Require an error listener on event emitters that Node.js functions return |
| `bun/no-unportable-commands` | - |  |  | Disallow starting a process with a command that does not work the same on every |
| `eslint/no-octal-escape` | - |  |  | Disallow octal escape sequences such as \251 in strings |
| `eslint/require-atomic-updates` | - |  |  | Disallow assignments that use a value read before an await or a yield |
| `import/no-deprecated` | - |  | Effect: `@typescript-eslint/no-deprecated` | Disallow importing and using names that are marked @deprecated |
| `import/no-unused-modules` | - |  |  | Disallow exports that no other file imports, and files that export nothing |
| `typescript/no-invalid-this` | - |  |  | Disallow this where its value is undefined |
| `typescript/no-unsafe-enum-assignment` | - | T |  | Disallow giving a plain number or string to a place typed as an enum |
| `eslint/constructor-super` | correctness |  | TS | Require super() to be called exactly once in the constructor of a derived class |
| `eslint/getter-return` | correctness |  | TS | Require getters to return a value |
| `eslint/no-class-assign` | correctness |  | TS | Disallow assigning to the name of a class |
| `eslint/no-const-assign` | correctness |  | TS | Disallow reassigning const, using and await using variables |
| `eslint/no-dupe-keys` | correctness |  | TS | Disallow two keys with the same name in an object literal |
| `eslint/no-eval` | correctness |  |  | Disallow eval() |
| `eslint/no-func-assign` | correctness |  | TS | Disallow assigning to the name of a function declaration |
| `eslint/no-import-assign` | correctness |  | TS | Disallow assigning to imported bindings |
| `eslint/no-new-native-nonconstructor` | correctness |  | TS | Disallow new Symbol() and new BigInt() |
| `eslint/no-obj-calls` | correctness |  | TS | Disallow calling Math, JSON, Reflect, Atomics, Intl and Temporal as functions |
| `eslint/no-setter-return` | correctness |  | TS | Disallow returning a value from a setter |
| `eslint/no-this-before-super` | correctness |  | TS | Disallow this and super.x before super() in a constructor |
| `eslint/no-unsafe-negation` | correctness |  | TS | Disallow negating the left operand of in and instanceof |
| `eslint/no-with` | correctness |  | TS | Disallow with statements |
| `import/default` | correctness |  | TS? | Require a default import to match a default export in the imported file |
| `import/namespace` | correctness |  | TS? | Require each property read from an import * as namespace to be exported by that |
| `oxc/bad-char-at-comparison` | correctness |  |  | Disallow comparing a single character with a longer string |
| `oxc/bad-comparison-sequence` | correctness |  |  | Disallow chained comparisons such as a < b < c |
| `oxc/bad-match-all-arg` | correctness |  |  | Require the g flag on a regular expression passed to matchAll() |
| `oxc/bad-min-max-func` | correctness |  |  | Disallow Math.min and Math.max combinations that always give the same result |
| `oxc/bad-object-literal-comparison` | correctness |  |  | Disallow comparing a value with {} or [] |
| `oxc/bad-replace-all-arg` | correctness |  |  | Require the g flag on a regular expression passed to replaceAll() |
| `oxc/const-comparisons` | correctness |  |  | Disallow comparisons that are always true, always false, or repeated |
| `oxc/double-comparisons` | correctness |  |  | Disallow two comparisons of the same values that one operator can express |
| `oxc/erasing-op` | correctness |  |  | Disallow operations with 0 that erase the other operand |
| `oxc/missing-throw` | correctness |  |  | Require throw before a new Error() that is not used |
| `oxc/number-arg-out-of-range` | correctness |  |  | Disallow out-of-range arguments to toString, toFixed, toExponential, and |
| `oxc/only-used-in-recursion` | correctness |  |  | Disallow parameters that are only passed on to the function's own recursive |
| `oxc/uninvoked-array-callback` | correctness |  |  | Disallow array methods with a callback directly on new Array(n) |
| `promise/no-callback-in-promise` | correctness |  |  | Disallow calling a callback inside then() or catch() |
| `promise/no-new-statics` | correctness |  |  | Disallow new on static Promise methods such as Promise.all |
| `promise/valid-params` | correctness |  |  | Require the right number of arguments for Promise methods |
| `typescript/no-dupe-class-members` | correctness |  | TS | Disallow two class members with the same name |
| `typescript/no-loss-of-precision` | correctness |  | TS? | Disallow number literals that cannot be stored exactly as written |
| `typescript/no-meaningless-void-operator` | correctness | T |  | Disallow void in front of an expression that has no value to discard |
| `typescript/no-unnecessary-parameter-property-assignment` | correctness |  |  | Disallow assigning a constructor parameter property to itself |
| `typescript/no-unused-private-class-members` | correctness |  |  | Disallow private class members that are never used |
| `typescript/no-useless-default-assignment` | correctness | T |  | Disallow default values that can never be used |
| `typescript/require-array-sort-compare` | correctness | T |  | Require a compare function in calls to sort and toSorted on arrays |
| `unicorn/no-await-in-promise-methods` | correctness |  |  | Disallow await on the elements of the array passed to Promise.all() and similar |
| `unicorn/no-invalid-fetch-options` | correctness |  |  | Disallow a body in fetch() and new Request() when the method is GET or HEAD |
| `unicorn/no-new-array` | correctness |  |  | Disallow new Array() with a single argument |
| `unicorn/no-single-promise-in-promise-methods` | correctness |  |  | Disallow an array with one item in Promise.all(), Promise.any(), and |
| `unicorn/no-thenable` | correctness |  |  | Disallow a then property on objects, classes, and module exports |
| `unicorn/no-unnecessary-await` | correctness |  |  | Disallow await on a value that cannot be a promise |
| `vitest/expect-expect` | correctness |  |  | Require every test to make at least one assertion |
| `vitest/no-conditional-expect` | correctness |  |  | Disallow expect inside if, catch and other code that only runs sometimes |
| `vitest/no-conditional-tests` | correctness |  |  | Disallow test and describe inside an if statement |
| `vitest/no-disabled-tests` | correctness |  |  | Disallow skipped tests such as test.skip and describe.skip |
| `vitest/no-standalone-expect` | correctness |  |  | Disallow expect outside of a test or it block |
| `vitest/require-awaited-expect-poll` | correctness |  |  | Require expect.poll and expect.element assertions to be awaited or returned |
| `vitest/require-to-throw-message` | correctness |  |  | Require toThrow() to say which error it expects |
| `vitest/valid-describe-callback` | correctness |  |  | Require describe to get a title and a callback with no parameters and no return |
| `vitest/valid-expect` | correctness |  |  | Require expect to get a value, end in a called matcher, and be awaited when it |
| `vitest/valid-expect-in-promise` | correctness |  |  | Require a promise chain that contains expect to be awaited or returned from the |
| `eslint/no-undef` | nursery |  | TS? | Disallow variables that are not declared anywhere |
| `eslint/no-unreachable-loop` | nursery |  |  | Disallow loops with a body that can only run once |
| `import/export` | nursery |  | TS? | Disallow exporting the same name twice, and export * from a file with no named |
| `import/named` | nursery |  | TS | Require each named import to match a named export in the imported file |
| `promise/no-return-in-finally` | nursery |  |  | Disallow return in a finally() callback |
| `eslint/accessor-pairs` | pedantic |  |  | Require a getter for every setter in objects and classes |
| `eslint/no-constructor-return` | pedantic |  |  | Disallow returning a value from a constructor |
| `eslint/no-promise-executor-return` | pedantic |  |  | Disallow returning a value from the function passed to new Promise |
| `eslint/radix` | pedantic |  |  | Require the radix argument of parseInt() |
| `typescript/no-deprecated` | pedantic | T |  | Disallow using code marked as @deprecated |
| `typescript/no-loop-func` | pedantic |  |  | Disallow functions in loops that use a variable the loop changes |
| `typescript/no-mixed-enums` | pedantic | T |  | Disallow enums that have both number and string members |
| `typescript/prefer-nullish-coalescing` | pedantic | T |  | Require ?? instead of || or a ternary to give a default for null or undefined |
| `typescript/related-getter-setter-pairs` | pedantic | T |  | Require the type of a getter to be assignable to the type of its setter |
| `typescript/return-await` | pedantic | T |  | Enforce consistent use of await when an async function returns a promise |
| `typescript/strict-boolean-expressions` | pedantic | T | Effect: Effect `strictBooleanExpressions` (error); 4 findings in the two `.mjs` files when named in [lint.rules] | Disallow nullable numbers, strings, and booleans, any, and always-true values in |
| `typescript/switch-exhaustiveness-check` | pedantic | T |  | Require a switch on a union or an enum to have a case for every member |
| `unicorn/no-instanceof-array` | pedantic |  |  | Require Array.isArray() instead of instanceof Array |
| `unicorn/no-negation-in-equality-check` | pedantic |  |  | Disallow ! on the left side of ===, !==, ==, and != |
| `unicorn/no-new-buffer` | pedantic |  |  | Require Buffer.from() or Buffer.alloc() instead of the deprecated new Buffer() |
| `vitest/no-conditional-in-test` | pedantic |  |  | Disallow if, switch, ? :, &&, || and ?? inside a test |
| `eslint/no-implicit-globals` | restriction |  |  | Disallow declarations and assignments that create global variables by accident |
| `eslint/no-param-reassign` | restriction |  |  | Disallow assigning to function parameters |
| `eslint/no-proto` | restriction |  |  | Disallow the __proto__ property |
| `eslint/no-sequences` | restriction |  |  | Disallow the comma operator |
| `node/no-path-concat` | restriction |  |  | Disallow joining __dirname and __filename to a path with + or a template |
| `oxc/bad-bitwise-operator` | restriction |  |  | Disallow & and | where && and || were probably meant |
| `promise/catch-or-return` | restriction |  |  | Require a promise chain to end with catch() or to be returned |
| `typescript/no-dynamic-delete` | restriction |  |  | Disallow delete with a computed property key |
| `typescript/no-non-null-asserted-nullish-coalescing` | restriction |  |  | Disallow ! on the left side of ?? |
| `typescript/use-unknown-in-catch-callback-variable` | restriction | T |  | Require the parameter of a promise rejection callback to be typed unknown |
| `eslint/block-scoped-var` | suspicious |  |  | Disallow using a var outside the block it is declared in |
| `eslint/no-extend-native` | suspicious |  |  | Disallow adding properties to the prototypes of built-in objects |
| `eslint/no-new` | suspicious |  |  | Disallow new when the created object is thrown away |
| `eslint/no-unmodified-loop-condition` | suspicious |  |  | Disallow loop conditions that test variables the loop never changes |
| `import/no-absolute-path` | suspicious |  |  | Disallow importing a module by an absolute file system path |
| `import/no-named-as-default` | suspicious |  |  | Disallow naming a default import after a named export of the same module |
| `import/no-named-as-default-member` | suspicious |  |  | Disallow reading a property of a default import that is also a named export of |
| `import/no-self-import` | suspicious |  |  | Disallow a module from importing itself |
| `oxc/misrefactored-assign-op` | suspicious |  |  | Disallow a += a + b, where the target is repeated on the right |
| `oxc/no-this-in-exported-function` | suspicious |  |  | Disallow this in exported functions |
| `promise/always-return` | suspicious |  |  | Require every then() callback to return a value or throw |
| `promise/no-multiple-resolved` | suspicious |  |  | Disallow paths that call resolve or reject more than once in a new Promise() |
| `promise/no-promise-in-callback` | suspicious |  |  | Disallow promises inside error-first callbacks |
| `typescript/no-confusing-non-null-assertion` | suspicious |  |  | Disallow a non-null assertion ! right before =, ==, ===, in or instanceof |
| `unicorn/no-accessor-recursion` | suspicious |  |  | Disallow a getter or setter that uses its own property on this |
| `unicorn/no-array-fill-with-reference-type` | suspicious |  |  | Disallow filling an array with one object, array, or class instance |
| `unicorn/no-array-reverse` | suspicious |  |  | Require toReversed() instead of reverse(), which changes the array |
| `unicorn/no-confusing-array-with` | suspicious |  |  | Disallow a negative index and .length as the index of Array#with() |
| `unicorn/no-instanceof-builtins` | suspicious |  |  | Disallow instanceof with built-in constructors such as Array, String, and |

120 rules. Also 0 findings, bug-catching but with nothing in this tree to apply to: `bun/axios-no-unbounded-requests` (axios), `bun/jsx-no-forbidden-nesting` (JSX), `bun/react-no-latest-value-ref` (React), `bun/react-no-local-render-helpers` (React), `bun/react-prefer-updater-function` (React), `bun/zod-prefer-lazy-schema` (zod), `eslint/no-caller` (arguments.callee), `eslint/no-iterator` (legacy __iterator__), `node/no-exports-assign` (CommonJS), `oxc/bad-array-method-on-arguments` (arguments), `oxc/no-async-endpoint-handlers` (Express), `unicorn/no-document-cookie` (browser cookie), `unicorn/no-invalid-remove-event-listener` (DOM events), `unicorn/require-post-message-target-origin` (window.postMessage), `vitest/hoisted-apis-on-top` (vi.mock), `vitest/require-local-test-context-for-concurrent-snapshots` (snapshots).

Zero findings and a misfire on Effect code all the same: `@typescript-eslint/unbound-method` reports `const { greet } = yield* Greeter` when the service shape declares `greet(name: string): Effect<string>` by method signature (probe in the scratch copy); the tree today declares every service member as a property, hence 0. See group 3.

## 2. Bug-catching, with findings

| Rule | Total | Src | Tests | Cat | T | Verdict |
|---|---|---|---|---|---|---|
| `typescript/no-unsafe-type-assertion` | 12 | 11 | 1 | suspicious | T | near-bug: `as` casts the compiler cannot check, e.g. `JSON.parse(state.textContent) as Renderer.State` (apps/web/app/main.ts:17), `... as unknown as {…}` (packages/config/config-fields.ts:43); some are type-level plumbing of Effect requirements (packages/aws/queue/queues.ts:108) |
| `import/no-extraneous-dependencies` | 1 | 1 | 0 | - |  | near-bug: kernel/data/drizzle.config.ts:1 imports `drizzle-kit`, which kernel/package.json does not list; it resolves today only through the root package.json, which does |
| `typescript/no-unnecessary-type-arguments` | 12 | 8 | 4 | suspicious | T | form: `Redacted.Redacted<string>` where `string` is the default (identity.model.ts:20, database.client.ts:48) |
| `typescript/no-shadow` | 36 | 11 | 25 | suspicious |  | form: a callback parameter reusing an outer name, `onNonEmpty: (messages) => messages` (chat-context-builder.service.ts:85), `({ model, usage, stopReason }) =>` (user-llm-usage-meter.service.ts:38) |
| `typescript/promise-function-async` | 17 | 5 | 12 | restriction | T | form: thunks handed to `Effect.promise(() => body.transformToByteArray())` (s3.client.ts:150) and `() => import(...)` (app.stack.ts:128) |
| `typescript/no-unnecessary-condition` | 1 | 0 | 1 | nursery | T | form: a redundant `?.` in a test, `prices[0]?.inputNanousd` (llm-price-page.client.test.ts:68) |
| `typescript/no-unnecessary-type-parameters` | 1 | 1 | 0 | suspicious | T | form: `<const Id extends string, …>` used once (aurora-database.template.ts:93) |
| `typescript/no-use-before-define` | 1 | 1 | 0 | restriction |  | form: `activeRunStatuses` read inside the Drizzle extra-config callback at run.table.ts:90, declared at :98; whether Drizzle calls that callback before line 98 runs is unverified |
| `typescript/require-await` | 2 | 0 | 2 | pedantic | T | form: async `fetch` stubs in two web tests (api.client.test.ts:17, health-panel.test.ts:47), the reason bunfig.toml gives for turning it off |
| `typescript/no-confusing-void-expression` | 3 | 1 | 2 | pedantic | T | form: `Effect.map(() => assert.deepStrictEqual(...))` (db.client.e2e.ts:48), `assert.deepStrictEqual(` returned from a shorthand arrow (schema.test-util.ts:21) |
| `unicorn/consistent-function-scoping` | 5 | 1 | 4 | suspicious |  | form: helpers declared inside a test or script that capture nothing (rule-filters.mjs:36, run.repository.e2e.ts:199) |
| `bun/no-console-window-flash` | 3 | 0 | 3 | - |  | form (Windows only): `Bun.spawn`/`Bun.spawnSync` without `windowsHide` in three tests |
| `bun/prefer-url-for-sibling-files` | 1 | 1 | 0 | - |  | form: `join(import.meta.dirname, "migrations")` (kernel/data/data-migrations.ts:4) for a bundler that is not used |
| `typescript/class-methods-use-this` | 4 | 4 | 0 | restriction |  | form: `override get message()` on error classes (user.model.ts:13, scripts-confirm.ts:13) |
| `eslint/no-duplicate-imports` | 5 | 3 | 2 | style |  | form: a type import and a value import of one module on two lines (chat.entity.ts:7, llm-price-policy.ts:4) |
| `import/no-duplicates` | 2 | 2 | 0 | style |  | form: same as no-duplicate-imports (chat.entity.ts:6) |
| `unicorn/prefer-set-has` | 1 | 1 | 0 | perf |  | form (perf): a 3-element array `ABSENT` used with includes (.misc/lint/markdownlint-cli2.mjs:42) |
| `import/no-unassigned-import` | 1 | 0 | 1 | suspicious |  | form: `import type {} from "@app-template/packages/aws/testing/e2e"` (e2e.test-setup.ts:13), a deliberate type-only load |
| `import/no-empty-named-blocks` | 1 | 0 | 1 | suspicious |  | form: same line as import/no-unassigned-import |
| `unicorn/require-module-specifiers` | 1 | 0 | 1 | suspicious |  | form: same line as import/no-unassigned-import |
| `typescript/require-array-sort-compare` | 1 | 1 | 0 | correctness | T | 0 in TS files; 1 in .mjs when named in [lint.rules]: `readdirSync(...).sort()` of strings (rule-filters.mjs:40), form |

No finding in groups 1 or 2 is a bug that would change behaviour today; the closest are the unchecked `as` casts and the undeclared `drizzle-kit` dependency.

Named in `[lint.rules]`, a type-aware rule also runs on the two `.misc/lint/*.mjs` files, which `typeAware` and the categories leave alone: with every type-aware rule named, `no-unsafe-member-access` 22, `no-unsafe-call` 21, `no-unsafe-assignment` 20, `no-unsafe-argument` 9, `strict-boolean-expressions` 4, `require-array-sort-compare` 1 appeared, all in those two files (`bug_tab.json`).

## 3. Conflicts with Effect (and with the project's own idioms or platform)

| Rule | Total | Src | Tests | Cat | Idiom refused, with lines |
|---|---|---|---|---|---|
| `typescript/no-redeclare` | 37 | 36 | 1 | pedantic | refuses the Effect schema idiom of a value and a type of one name: `export const ChatEntity = Schema.Struct(...)` + `export type ChatEntity = typeof ChatEntity.Type` (chat.entity.ts:15, chat.model.ts:19) |
| `typescript/no-misused-spread` | 32 | 6 | 26 | correctness | refuses copying a `Schema.Class` instance into its constructor: `new Chat({ ...chat, ...set })` (chat-store.service.ts:77), `new AskedMessage({ ...message, run })` (chat-aggregator.service.ts:98) |
| `typescript/consistent-return` | 12 | 12 | 0 | suspicious | refuses `return yield* new RunActiveError(...)` in an `Effect.fnUntraced(function* ...)` that otherwise falls off the end (chat-policy.ts:12, run-limit-policy.ts:10); a probe with `Effect.fn("q")(function* (n) { if (n > 1) { return yield* Effect.fail(...) } })` gave the same finding |
| `typescript/strict-void-return` | 3 | 3 | 0 | pedantic | refuses `.pipe(BunRuntime.runMain)` at every entry (api.main.ts:20, workers.main.ts:29, scripts/main.ts:33) |
| `typescript/no-invalid-void-type` | 6 | 2 | 4 | restriction | refuses `void` as an Effect type argument: `FiberSet.make<void, never>()` (queue-poll.ts:161), `Deferred.makeUnsafe<void>()` (chat.test-util.ts:11), `Logger.make<unknown, void>` (log.test-fake.ts:30) |
| `unicorn/no-useless-undefined` | 4 | 0 | 4 | pedantic | refuses `Deferred.succeed(reached, undefined)` (chat.test-util.ts:14 and 3 more); `Deferred.succeed` is dual, so dropping the argument by its fix would turn the call into the data-last form (unverified by a run) |
| `eslint/no-undefined` | 4 | 0 | 4 | restriction | same 4 lines as unicorn/no-useless-undefined |
| `unicorn/no-array-sort` | 2 | 2 | 0 | suspicious | refuses `Arr.sort(byKey)` of `effect/Array`, which returns a new array (config-writer.ts:70); the other finding is `.sort()` on a fresh `readdirSync` result (rule-filters.mjs:40), form |
| `unicorn/throw-new-error` | 10 | 10 | 0 | style | refuses `Schema.TaggedError<ChatNotFoundError>()(...)` in a class heritage clause, read as an Error called without `new` (chat.model.ts:31, message.model.ts:13, run-limit.model.ts:10); all 10 findings are such classes |
| `unicorn/no-array-method-this-argument` | 156 | 58 | 98 | style | refuses Effect's data-first `Arr.map(rows, (row) => ...)` as an array method with a `thisArg` (message.repository.ts:43, chat-context-tokenizer.ts:60) |
| `unicorn/no-array-callback-reference` | 1 | 1 | 0 | pedantic | refuses a function reference passed to an Alchemy `Output.map(Redacted.value)` (app.stack.ts:68) |
| `eslint/new-cap` | 327 | 264 | 63 | style | refuses capitalised Effect constructors called without `new`: `Schema.Struct({...})` (chat.entity.ts:11), `Context.Service<...>()` (chat.repository.ts:17) |
| `eslint/func-names` | 618 | 179 | 439 | style | style; refuses the anonymous generator of `Effect.gen(function* () {...})` and `Effect.fnUntraced(function* (...) {...})` (chat.repository.ts:33, chat-assistant.llm.ts:95) |
| `promise/prefer-await-to-callbacks` | 16 | 13 | 3 | style | style; reads Effect callbacks as Node callbacks: `Effect.catch((error) => ...)` (chat-messager.service.ts:86), `Effect.catchTag("ChatNotFoundError", (error) => ...)` (chat-replier.service.ts:84) |
| `typescript/prefer-readonly-parameter-types` | 918 | 485 | 433 | pedantic | refuses parameters whose type is an Effect `Schema` type or a destructured Effect result, which are not deeply readonly: `(chat: ChatColumns) => Effect.Effect<void>` (chat.repository.ts:20), `Effect.map(({ text, usage, content }) => ...)` (chat-assistant.llm.ts:127) |
| `import/no-internal-modules` | 1271 | 647 | 624 | - | refuses Effect's subpath modules (`effect/ai`, chat-assistant.llm.ts:3) and the project's `#part/...` and `@app-template/<ws>/<part>` entries (chat.entity.ts:6) |
| `import/no-relative-parent-imports` | 583 | 179 | 404 | restriction | misfires on the project's aliases, which resolve to a parent folder: `#chat/domain/message/message.model` (assistant-reply.model.ts:3), `@app-template/application/usage/domain` (chat-assistant.llm.ts:5); none of the 583 is a written relative path, which no-restricted-imports already refuses |
| `typescript/no-extraneous-class` | 65 | 65 | 0 | suspicious | refuses the project's classes of statics only, `export class ChatStatement {` (chat.entity.ts:24), `class ChatAssistantPrompt {` (chat-assistant.llm.ts:18); a project idiom, not Effect's |
| `bun/no-side-effects-on-import` | 7 | 5 | 2 | - | refuses an entry that runs its program at import: `Effect.gen(function* () {...}).pipe(BunRuntime.runMain)` (api.main.ts:13), `HtmlHydrate.hydrate(` (apps/web/app/main.ts:13) |
| `import/no-unresolved` | 1 | 1 | 0 | - | refuses the Vite virtual module of Effect's UI, `virtual:effect/ui/document` (apps/web/server/main.ts:4) |
| `node/no-unsupported-features/node-builtins` | 32 | 3 | 29 | - | refuses `import.meta.dirname` and `import.meta.main` against a default Node range `>=16.0.0`; the project runs on Bun (data-migrations.ts:4, rule-filters.mjs:35) |
| `node/no-unsupported-features/es-syntax` | 3 | 2 | 1 | - | refuses `Error` `cause` and `.at()` against Node `>=16.0.0` (s3.client.ts:300) |
| `@typescript-eslint/unbound-method` | 0 | 0 | 0 | correctness | method-signature service shape, see group 1 |
| `@typescript-eslint/no-floating-promises` (on now) | 0 | 0 | 0 | correctness | not a misfire but a gap: a dropped `Effect.log("lost")` statement inside `Effect.gen` is not reported (probe); only Promises are |

## 4. Style and form (counts only)

| Rule | Total | Src | Tests | Cat |
|---|---|---|---|---|
| `eslint/one-var` | 1494 | 442 | 1052 | style |
| `eslint/sort-imports` | 641 | 284 | 357 | style |
| `import/no-named-export` | 578 | 488 | 90 | style |
| `typescript/naming-convention` | 501 | 270 | 231 | - |
| `typescript/no-magic-numbers` | 494 | 85 | 409 | style |
| `typescript/explicit-function-return-type` | 311 | 144 | 167 | restriction |
| `import/group-exports` | 278 | 223 | 55 | style |
| `typescript/explicit-member-accessibility` | 272 | 269 | 3 | restriction |
| `typescript/array-type` | 234 | 101 | 133 | style |
| `oxc/no-rest-spread-properties` | 227 | 72 | 155 | restriction |
| `import/consistent-type-specifier-style` | 195 | 151 | 44 | style |
| `unicorn/max-nested-calls` | 183 | 32 | 151 | style |
| `typescript/explicit-module-boundary-types` | 117 | 87 | 30 | restriction |
| `import/prefer-default-export` | 113 | 101 | 12 | style |
| `vitest/prefer-lowercase-title` | 113 | 0 | 113 | style |
| `vitest/no-importing-vitest-globals` | 104 | 1 | 103 | style |
| `eslint/max-lines-per-function` | 95 | 16 | 79 | pedantic |
| `vitest/prefer-expect-assertions` | 67 | 0 | 67 | style |
| `vitest/require-test-timeout` | 67 | 0 | 67 | restriction |
| `unicorn/numeric-separators-style` | 64 | 7 | 57 | style |
| `unicorn/no-null` | 56 | 0 | 56 | style |
| `import/exports-last` | 55 | 45 | 10 | style |
| `eslint/curly` | 50 | 49 | 1 | style |
| `eslint/no-ternary` | 49 | 25 | 24 | style |
| `vitest/prefer-describe-function-title` | 44 | 0 | 44 | style |
| `eslint/require-unicode-regexp` | 41 | 32 | 9 | pedantic |
| `eslint/camelcase` | 38 | 7 | 31 | - |
| `eslint/id-length` | 38 | 8 | 30 | style |
| `eslint/max-statements` | 37 | 7 | 30 | style |
| `oxc/no-optional-chaining` | 35 | 1 | 34 | restriction |
| `eslint/no-underscore-dangle` | 31 | 1 | 30 | suspicious |
| `import/max-dependencies` | 28 | 7 | 21 | pedantic |
| `import/no-namespace` | 27 | 23 | 4 | style |
| `eslint/capitalized-comments` | 25 | 19 | 6 | style |
| `eslint/no-magic-numbers` | 24 | 24 | 0 | - |
| `eslint/func-style` | 21 | 8 | 13 | style |
| `eslint/max-classes-per-file` | 21 | 17 | 4 | pedantic |
| `import/order` | 18 | 2 | 16 | - |
| `node/no-sync` | 16 | 11 | 5 | style |
| `oxc/no-barrel-file` | 14 | 8 | 6 | restriction |
| `typescript/member-ordering` | 14 | 14 | 0 | - |
| `eslint/no-void` | 13 | 0 | 13 | restriction |
| `eslint/prefer-named-capture-group` | 12 | 11 | 1 | style |
| `eslint/max-lines` | 12 | 2 | 10 | pedantic |
| `import/no-nodejs-modules` | 10 | 7 | 3 | style |
| `import/no-default-export` | 10 | 9 | 1 | restriction |
| `vitest/require-hook` | 8 | 4 | 4 | style |
| `unicorn/prefer-string-replace-all` | 7 | 7 | 0 | pedantic |
| `typescript/consistent-type-definitions` | 7 | 6 | 1 | style |
| `typescript/parameter-properties` | 7 | 7 | 0 | style |
| `eslint/no-inline-comments` | 6 | 2 | 4 | pedantic |
| `unicorn/number-literal-case` | 6 | 6 | 0 | style |
| `vitest/require-top-level-describe` | 4 | 0 | 4 | style |
| `typescript/consistent-indexed-object-style` | 4 | 4 | 0 | style |
| `eslint/no-bitwise` | 4 | 0 | 4 | restriction |
| `import/dynamic-import-chunkname` | 4 | 4 | 0 | - |
| `unicorn/import-style` | 3 | 3 | 0 | restriction |
| `unicorn/prefer-string-raw` | 3 | 0 | 3 | style |
| `promise/prefer-await-to-then` | 3 | 1 | 2 | style |
| `oxc/no-async-await` | 3 | 0 | 3 | restriction |
| `eslint/no-continue` | 2 | 2 | 0 | style |
| `vitest/consistent-test-it` | 2 | 0 | 2 | style |
| `unicorn/prefer-export-from` | 2 | 1 | 1 | style |
| `vitest/no-hooks` | 2 | 0 | 2 | style |
| `unicorn/prefer-query-selector` | 2 | 2 | 0 | pedantic |
| `unicorn/prefer-native-coercion-functions` | 2 | 1 | 1 | pedantic |
| `eslint/no-nested-ternary` | 1 | 1 | 0 | style |
| `unicorn/no-nested-ternary` | 1 | 1 | 0 | style |
| `import/no-anonymous-default-export` | 1 | 1 | 0 | style |
| `eslint/no-console` | 1 | 1 | 0 | restriction |
| `typescript/prefer-destructuring` | 1 | 1 | 0 | style |
| `typescript/no-empty-function` | 1 | 0 | 1 | restriction |
| `node/no-process-env` | 1 | 0 | 1 | restriction |
| `unicorn/prefer-code-point` | 1 | 1 | 0 | pedantic |
| `typescript/method-signature-style` | 1 | 1 | 0 | style |
| `eslint/prefer-arrow-callback` | 1 | 1 | 0 | style |
| `typescript/no-empty-interface` | 1 | 1 | 0 | style |
| `typescript/no-inferrable-types` | 1 | 0 | 1 | style |

Also on in the maximal run with 0 findings and read as form (290): `bun/consistent-directive-prefix`, `bun/format`, `bun/no-array-just-to-count`, `bun/no-eager-dynamic-import`, `bun/no-redundant-catch-type`, `bun/no-restricted-text`, `bun/no-useless-spread-fallback`, `bun/prefer-builtin-sleep`, `bun/prefer-local-module`, `bun/prefer-timeout-signal`, `bun/react-no-namespace-hooks`, `eslint/arrow-body-style`, `eslint/complexity`, `eslint/consistent-this`, `eslint/default-case`, `eslint/default-case-last`, `eslint/func-name-matching`, `eslint/grouped-accessor-pairs`, `eslint/guard-for-in`, `eslint/id-denylist`, `eslint/id-match`, `eslint/logical-assignment-operators`, `eslint/max-depth`, `eslint/max-nested-callbacks`, `eslint/no-alert`, `eslint/no-await-in-loop`, `eslint/no-div-regex`, `eslint/no-else-return`, `eslint/no-eq-null`, `eslint/no-extra-bind`, `eslint/no-extra-label`, `eslint/no-implicit-coercion`, `eslint/no-inner-declarations`, `eslint/no-label-var`, `eslint/no-labels`, `eslint/no-lone-blocks`, `eslint/no-lonely-if`, `eslint/no-multi-assign`, `eslint/no-multi-str`, `eslint/no-negated-condition`, `eslint/no-new-func`, `eslint/no-new-wrappers`, `eslint/no-object-constructor`, `eslint/no-plusplus`, `eslint/no-restricted-exports`, `eslint/no-restricted-globals`, `eslint/no-restricted-properties`, `eslint/no-return-assign`, `eslint/no-script-url`, `eslint/no-template-curly-in-string`, `eslint/no-undef-init`, `eslint/no-unneeded-ternary`, `eslint/no-useless-call`, `eslint/no-useless-computed-key`, `eslint/no-useless-concat`, `eslint/no-useless-rename`, `eslint/no-useless-return`, `eslint/no-warning-comments`, `eslint/object-shorthand`, `eslint/operator-assignment`, `eslint/prefer-exponentiation-operator`, `eslint/prefer-numeric-literals`, `eslint/prefer-object-has-own`, `eslint/prefer-object-spread`, `eslint/prefer-regex-literals`, `eslint/prefer-template`, `eslint/strict`, `eslint/symbol-description`, `eslint/unicode-bom`, `eslint/vars-on-top`, `eslint/yoda`, `import/extensions`, `import/first`, `import/newline-after-import`, `import/no-amd`, `import/no-dynamic-require`, `import/no-import-module-exports`, `import/no-mutable-exports`, `import/no-named-default`, `import/no-relative-packages`, `import/no-useless-path-segments`, `import/no-webpack-loader-syntax`, `import/unambiguous`, `node/callback-return`, `node/exports-style`, `node/global-require`, `node/handle-callback-err`, `node/no-mixed-requires`, `node/no-new-require`, `node/no-process-exit`, `node/no-top-level-await`, `node/no-unsupported-features/es-builtins`, `oxc/approx-constant`, `oxc/branches-sharing-code`, `oxc/no-accumulating-spread`, `oxc/no-const-enum`, `oxc/no-map-spread`, `promise/avoid-new`, `promise/no-nesting`, `promise/no-return-wrap`, `promise/param-names`, `promise/prefer-catch`, `promise/spec-only`, `typescript/adjacent-overload-signatures`, `typescript/ban-tslint-comment`, `typescript/ban-types`, `typescript/class-literal-property-style`, `typescript/consistent-generic-constructors`, `typescript/consistent-type-assertions`, `typescript/consistent-type-exports`, `typescript/default-param-last`, `typescript/dot-notation`, `typescript/init-declarations`, `typescript/max-params`, `typescript/no-generated-empty-object-type`, `typescript/no-import-type-side-effects`, `typescript/no-require-imports`, `typescript/no-restricted-types`, `typescript/no-unnecessary-boolean-literal-compare`, `typescript/no-unnecessary-qualifier`, `typescript/no-unnecessary-template-expression`, `typescript/no-unnecessary-type-conversion`, `typescript/no-useless-constructor`, `typescript/no-useless-empty-export`, `typescript/no-var-requires`, `typescript/non-nullable-type-assertion-style`, `typescript/prefer-enum-initializers`, `typescript/prefer-find`, `typescript/prefer-for-of`, `typescript/prefer-function-type`, `typescript/prefer-includes`, `typescript/prefer-literal-enum-member`, `typescript/prefer-optional-chain`, `typescript/prefer-readonly`, `typescript/prefer-reduce-type-parameter`, `typescript/prefer-regexp-exec`, `typescript/prefer-return-this-type`, `typescript/prefer-string-starts-ends-with`, `typescript/prefer-ts-expect-error`, `typescript/unified-signatures`, `unicorn/catch-error-name`, `unicorn/consistent-assert`, `unicorn/consistent-date-clone`, `unicorn/consistent-empty-array-spread`, `unicorn/consistent-existence-index-check`, `unicorn/consistent-template-literal-escape`, `unicorn/custom-error-definition`, `unicorn/empty-brace-spaces`, `unicorn/error-message`, `unicorn/escape-case`, `unicorn/explicit-length-check`, `unicorn/explicit-timer-delay`, `unicorn/filename-case`, `unicorn/new-for-builtins`, `unicorn/no-anonymous-default-export`, `unicorn/no-array-for-each`, `unicorn/no-array-reduce`, `unicorn/no-await-expression-member`, `unicorn/no-console-spaces`, `unicorn/no-empty-file`, `unicorn/no-hex-escape`, `unicorn/no-immediate-mutation`, `unicorn/no-length-as-slice-end`, `unicorn/no-lonely-if`, `unicorn/no-magic-array-flat-depth`, `unicorn/no-negated-condition`, `unicorn/no-object-as-default-parameter`, `unicorn/no-process-exit`, `unicorn/no-static-only-class`, `unicorn/no-this-assignment`, `unicorn/no-typeof-undefined`, `unicorn/no-unnecessary-array-flat-depth`, `unicorn/no-unnecessary-array-splice-count`, `unicorn/no-unnecessary-slice-end`, `unicorn/no-unreadable-array-destructuring`, `unicorn/no-unreadable-iife`, `unicorn/no-useless-collection-argument`, `unicorn/no-useless-error-capture-stack-trace`, `unicorn/no-useless-fallback-in-spread`, `unicorn/no-useless-iterator-to-array`, `unicorn/no-useless-length-check`, `unicorn/no-useless-promise-resolve-reject`, `unicorn/no-useless-spread`, `unicorn/no-useless-switch-case`, `unicorn/no-zero-fractions`, `unicorn/prefer-add-event-listener`, `unicorn/prefer-array-find`, `unicorn/prefer-array-flat`, `unicorn/prefer-array-flat-map`, `unicorn/prefer-array-index-of`, `unicorn/prefer-array-some`, `unicorn/prefer-at`, `unicorn/prefer-bigint-literals`, `unicorn/prefer-blob-reading-methods`, `unicorn/prefer-class-fields`, `unicorn/prefer-classlist-toggle`, `unicorn/prefer-date-now`, `unicorn/prefer-default-parameters`, `unicorn/prefer-dom-node-append`, `unicorn/prefer-dom-node-dataset`, `unicorn/prefer-dom-node-remove`, `unicorn/prefer-dom-node-text-content`, `unicorn/prefer-event-target`, `unicorn/prefer-global-this`, `unicorn/prefer-import-meta-properties`, `unicorn/prefer-includes`, `unicorn/prefer-keyboard-event-key`, `unicorn/prefer-logical-operator-over-ternary`, `unicorn/prefer-math-min-max`, `unicorn/prefer-math-trunc`, `unicorn/prefer-modern-dom-apis`, `unicorn/prefer-modern-math-apis`, `unicorn/prefer-module`, `unicorn/prefer-negative-index`, `unicorn/prefer-node-protocol`, `unicorn/prefer-number-coercion`, `unicorn/prefer-number-properties`, `unicorn/prefer-object-from-entries`, `unicorn/prefer-optional-catch-binding`, `unicorn/prefer-prototype-methods`, `unicorn/prefer-reflect-apply`, `unicorn/prefer-regexp-test`, `unicorn/prefer-response-static-json`, `unicorn/prefer-set-size`, `unicorn/prefer-single-call`, `unicorn/prefer-spread`, `unicorn/prefer-string-slice`, `unicorn/prefer-string-starts-ends-with`, `unicorn/prefer-string-trim-start-end`, `unicorn/prefer-structured-clone`, `unicorn/prefer-ternary`, `unicorn/prefer-top-level-await`, `unicorn/prefer-type-error`, `unicorn/relative-url-style`, `unicorn/require-array-join-separator`, `unicorn/require-module-attributes`, `unicorn/require-number-to-fixed-digits-argument`, `unicorn/switch-case-braces`, `unicorn/switch-case-break-position`, `unicorn/text-encoding-identifier-case`, `vitest/consistent-each-for`, `vitest/consistent-test-filename`, `vitest/consistent-vitest-vi`, `vitest/max-expects`, `vitest/max-nested-describe`, `vitest/no-alias-methods`, `vitest/no-commented-out-tests`, `vitest/no-duplicate-hooks`, `vitest/no-identical-title`, `vitest/no-import-node-test`, `vitest/no-interpolation-in-snapshots`, `vitest/no-large-snapshots`, `vitest/no-mocks-import`, `vitest/no-restricted-matchers`, `vitest/no-restricted-vi-methods`, `vitest/no-test-prefixes`, `vitest/no-test-return-statement`, `vitest/no-unneeded-async-expect-function`, `vitest/padding-around-after-all-blocks`, `vitest/padding-around-test-blocks`, `vitest/prefer-called-exactly-once-with`, `vitest/prefer-called-once`, `vitest/prefer-called-times`, `vitest/prefer-called-with`, `vitest/prefer-comparison-matcher`, `vitest/prefer-each`, `vitest/prefer-equality-matcher`, `vitest/prefer-expect-resolves`, `vitest/prefer-expect-type-of`, `vitest/prefer-hooks-in-order`, `vitest/prefer-hooks-on-top`, `vitest/prefer-import-in-mock`, `vitest/prefer-importing-vitest-globals`, `vitest/prefer-mock-promise-shorthand`, `vitest/prefer-mock-return-shorthand`, `vitest/prefer-snapshot-hint`, `vitest/prefer-spy-on`, `vitest/prefer-strict-boolean-matchers`, `vitest/prefer-strict-equal`, `vitest/prefer-to-be`, `vitest/prefer-to-be-falsy`, `vitest/prefer-to-be-object`, `vitest/prefer-to-be-truthy`, `vitest/prefer-to-contain`, `vitest/prefer-to-have-been-called-times`, `vitest/prefer-to-have-length`, `vitest/prefer-todo`, `vitest/require-mock-type-parameters`, `vitest/valid-title`, `vitest/warn-todo`.

## 5. The 62 type-aware rules

| Rule | On now | Findings (max run, TS files) |
|---|---|---|
| `typescript/await-thenable` | yes | 0 |
| `typescript/consistent-return` |  | 12 |
| `typescript/consistent-type-exports` |  | 0 |
| `typescript/dot-notation` |  | 0 |
| `typescript/no-array-delete` | yes | 0 |
| `typescript/no-base-to-string` | yes | 0 |
| `typescript/no-confusing-void-expression` |  | 3 |
| `typescript/no-deprecated` |  | 0 |
| `typescript/no-duplicate-type-constituents` | yes | 0 |
| `typescript/no-floating-promises` | yes | 0 |
| `typescript/no-for-in-array` | yes | 0 |
| `typescript/no-generated-empty-object-type` |  | 0 |
| `typescript/no-implied-eval` | yes | 0 |
| `typescript/no-meaningless-void-operator` |  | 0 |
| `typescript/no-misused-promises` | yes | 0 |
| `typescript/no-misused-spread` |  | 32 |
| `typescript/no-mixed-enums` |  | 0 |
| `typescript/no-redundant-type-constituents` | yes | 0 |
| `typescript/no-unnecessary-boolean-literal-compare` |  | 0 |
| `typescript/no-unnecessary-condition` |  | 1 |
| `typescript/no-unnecessary-qualifier` |  | 0 |
| `typescript/no-unnecessary-template-expression` |  | 0 |
| `typescript/no-unnecessary-type-arguments` |  | 12 |
| `typescript/no-unnecessary-type-assertion` | yes | 0 |
| `typescript/no-unnecessary-type-conversion` |  | 0 |
| `typescript/no-unnecessary-type-parameters` |  | 1 |
| `typescript/no-unsafe-argument` | yes | 0 |
| `typescript/no-unsafe-assignment` | yes | 0 |
| `typescript/no-unsafe-call` | yes | 0 |
| `typescript/no-unsafe-enum-assignment` |  | 0 |
| `typescript/no-unsafe-enum-comparison` | yes | 0 |
| `typescript/no-unsafe-member-access` | yes | 0 |
| `typescript/no-unsafe-return` | yes | 0 |
| `typescript/no-unsafe-type-assertion` |  | 12 |
| `typescript/no-unsafe-unary-minus` | yes | 0 |
| `typescript/no-useless-default-assignment` |  | 0 |
| `typescript/non-nullable-type-assertion-style` |  | 0 |
| `typescript/only-throw-error` | yes | 0 |
| `typescript/prefer-destructuring` |  | 1 |
| `typescript/prefer-find` |  | 0 |
| `typescript/prefer-includes` |  | 0 |
| `typescript/prefer-nullish-coalescing` |  | 0 |
| `typescript/prefer-optional-chain` |  | 0 |
| `typescript/prefer-promise-reject-errors` | yes | 0 |
| `typescript/prefer-readonly` |  | 0 |
| `typescript/prefer-readonly-parameter-types` |  | 918 |
| `typescript/prefer-reduce-type-parameter` |  | 0 |
| `typescript/prefer-regexp-exec` |  | 0 |
| `typescript/prefer-return-this-type` |  | 0 |
| `typescript/prefer-string-starts-ends-with` |  | 0 |
| `typescript/promise-function-async` |  | 17 |
| `typescript/related-getter-setter-pairs` |  | 0 |
| `typescript/require-array-sort-compare` |  | 0 |
| `typescript/require-await` |  | 2 |
| `typescript/restrict-plus-operands` | yes | 0 |
| `typescript/restrict-template-expressions` | yes | 0 |
| `typescript/return-await` |  | 0 |
| `typescript/strict-boolean-expressions` |  | 0 |
| `typescript/strict-void-return` |  | 3 |
| `typescript/switch-exhaustiveness-check` |  | 0 |
| `typescript/unbound-method` |  | 0 |
| `typescript/use-unknown-in-catch-callback-variable` |  | 0 |

## 6. Engine, listing, config keys, defaults

- Bun's own native linter, not an Oxlint binary. `bun lint --env-info`: "Bun version: 1.5.0 / ESLint version: 10.12.0 (the version bun lint is compatible with) / TypeScript version: 7.1.2". Shipped docs (`node_modules/.bun/bun-types@1.5.0/node_modules/bun-types/docs/`): `guides/lint/migrate-from-oxlint.mdx:7,145` "reports the same problems as oxlint 1.87 ... The rules are oxlint 1.87's"; `guides/lint/migrate-from-eslint.mdx:139` "ESLint 10.12, typescript-eslint 8.71, eslint-plugin-react 7.37, react-hooks 7.1, import 2.32, n 18.4"; `:145` "No `jsdoc/*` or `vue/*` rules".
- List: `bun lint --rules` (1,048 names, 1 per line); `bun lint --explain <rule>` (default, fixable, needs types, options, examples); `bun lint --print-config <file>` (effective config as JSON); `bun lint --doctor` (rule count by plugin). `docs/lint/rules/index.mdx:8` "1,048 rules built in".
- By plugin (`--rules` prefix): eslint 218, unicorn 138, typescript 137, react 135, vitest 73, bun:test 65, jest 60, import 46, jsx_a11y 36, bun 29, oxc 27, nextjs 21, markdown 21, promise 16, node 15, json 6, react_perf 4, prettier 1. 31 deprecated, 62 need types.
- Categories (`docs/runtime/bunfig.mdx:550-582`, `[lint.categories]` or `-A/-W/-D`): rules in a category, counted with `-A all -D <cat> --print-config` in a project listing vitest/react/jest/next: correctness 232, suspicious 62, pedantic 114, perf 15, style 266, restriction 98, nursery 10 (797 with a category; 251 without: bun:test 65, eslint 55, react 50, bun 29, markdown 21, import 13, typescript 7, json 6, node 4, prettier 1). `all` sets 787 of them (10 nursery rules not). Framework plugins (react, jsx-a11y, next, jest, vitest) join a category only if package.json lists the package; vitest does here, react and jest do not.
- `[lint]` keys (`docs/runtime/bunfig.mdx:659-702`): rules, plugins, categories, overrides (files, excludeFiles, rules, globals, settings), globals, settings, ignorePatterns, typeAware, typeCheck, tsconfig, inferGlobals, maxWarnings, denyWarnings, quiet, verbose, silent, format, all, threads, inlineConfig, reportUnusedDisableDirectives, reportUnusedInlineConfigs, fixType, config, configLookup, disableNestedConfig, allowUnsupported, nativePluginRules, parserOptions, ext, ignore, ignorePath, warnIgnored, errorOnUnmatchedPattern, passOnNoPatterns, exitOnFatalError, suppressionsLocation, passOnUnprunedSuppressions. No `env` key (`--env` is "ESLint 8" compatibility only).
- Defaults with no `[lint.rules]` (`docs/lint/index.mdx:67-92`, `--explain` status lines): 97 rules "on by default" (40 error, 57 warn): ESLint recommended, typescript-eslint recommended, 6 bun:test, 4 react (react ones only with react in package.json). In TS files 16 ESLint rules (plus `import/named`) say in their `--explain` that TypeScript reports the same mistake, and 13 of them are off there by default: constructor-super, getter-return, no-class-assign, no-const-assign, no-dupe-keys, no-func-assign, no-import-assign, no-new-native-nonconstructor, no-obj-calls, no-setter-return, no-this-before-super, no-unsafe-negation, no-with. `--doctor` on the current config: 131 rules on (eslint 75, @typescript-eslint 44, bun:test 6, import 3, react 1, unicorn 1, vitest 1).
- `typeAware = true` adds 23 rules, each saying "bun lint --type-aware turns this rule on in TypeScript files": await-thenable, no-array-delete, no-base-to-string, no-duplicate-type-constituents, no-floating-promises, no-for-in-array, no-implied-eval, no-misused-promises, no-redundant-type-constituents, no-unnecessary-type-assertion, no-unsafe-argument, no-unsafe-assignment, no-unsafe-call, no-unsafe-enum-comparison, no-unsafe-member-access, no-unsafe-return, no-unsafe-unary-minus, only-throw-error, prefer-promise-reject-errors, require-await, restrict-plus-operands, restrict-template-expressions, unbound-method (2 turned off in bunfig.toml).
- JS plugins: `[lint] plugins = ["./path.js", "eslint-plugin-x"]` or `{ name, specifier }`, or `--plugin`; rules then set as `"<meta.name>/<rule>"` (`docs/lint/plugins.mdx:37-117`). Shown working: a 10-line local plugin in `plugtest/` beside this file reported `a.ts:1:1: no TODO [Error/local/no-todo]`, exit 1; `--doctor` "1 rule runs in JavaScript". Type info for JS rules is minimal (`plugins.mdx:232`).

## 7. Cost (`/usr/bin/time -l bun lint -f json`, scratch copy, 10 cores, 32 GB)

| Config | Wall, 4 runs | Max RSS | Peak footprint |
|---|---|---|---|
| current bunfig.toml | 2.50 (cold), 1.29, 1.33, 1.32 s | 869-944 MB | 712-806 MB |
| bug-catching upper bound (`bunfig.bug.toml`: correctness, suspicious, pedantic, perf, nursery + every type-aware and bun/* rule by name) | 1.93, 3.02, 1.95, 1.81 s | 972-1020 MB | 813-866 MB |
| everything (`bunfig.max.toml`) | 2.81, 2.55, 1.74, 1.76 s | 972-1014 MB | 825-845 MB |

## 8. Overlap with other gates

- TypeScript (strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, noFallthroughCasesInSwitch, noImplicitOverride): 15 rules whose `--explain` says TypeScript reports the same (marked TS in group 1) are off in TS files by default and would come back with `correctness`.
- Effect language service (`tsconfig.base.json` plugins): `strictBooleanExpressions` error ~ `@typescript-eslint/strict-boolean-expressions` (0 TS findings, consistent with the Effect gate already holding); `processEnv`/`processEnvInEffect` (application/, apps/rest-api, apps/queues) ~ `node/no-process-env`, `bun/no-env-at-module-scope`; `globalConsoleInEffect` ~ `no-console` (inside Effect only); `unsafeEffectTypeAssertion` ~ part of `no-unsafe-type-assertion`; `promiseAllInEffect` ~ nothing in lint. `import/no-deprecated` duplicates `@typescript-eslint/no-deprecated`.
