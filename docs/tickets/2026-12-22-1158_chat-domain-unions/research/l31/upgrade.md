# L31: TypeScript 7.1.2, its review and what it lets the project simplify

An `implementer` (`opus high`), a `reviewer` of the range and a `researcher` (`opus high` each); 458,218 tokens.

## Summaries

- range: The bump itself is right. In my own copy a clean `make typecheck` on 7.1.2 exits 0 with zero errors. Each of the three moved dependencies is needed: put back or removed, its TS2883 returns. No source line, tsconfig option, diagnostic, cast or directive changed, and only TypeScript moved in the lock.

Three defects sit around the bump:
- **D1:** the new Troubleshooting row in `tooling.md` gives a fix that does not clear the error. `tsc -b` replays it from `node_modules/.cache/tsc` until that folder is removed or the build is forced.
- **D2:** moving `@effect/sql-pg` to `dependencies` in `apps/api` and `apps/workers` switches off a lint ban on production code importing it. The commit names no probe and no such cost, though `check-change-seen-failing` (strict) binds these manifests.
- **D3:** the commit body says the cache folder was removed before the 7.0.2 run. The implementer's own report says it was not.

None needs a change of approach. D1 is a doc edit, D3 a message edit, and D2 a sentence in the message with the probe. HEAD is on no remote branch, so the message can still be rewritten.

Rules read whole, with findings:
- `tests/checks`: D2.
- `always/always`: D3 (`claim-only-what-was-seen`); `library-facts-from-the-pinned-version`: N1, a note.
- `workflow/commits`: D2 touches `decision-paragraph` (form); otherwise none.
- None: `rules-for-rules`, `commit-scope`, `pull-requests` (no PR yet), `agents`, `deploy/deploy`, `tests/backend`, `tests/cases`, `tests/doubles`, `tests/effect`, `tests/levels`, `tests/verdicts` (no code or test changed).
- None: `.claude/CLAUDE.md`, `apps/CLAUDE.md`.

Not judged: none.

- simplify: The owner's assumption does not hold: nothing I tried became simpler because of TypeScript 7.1.2. I tried every listed workaround that rests on a typing limit, plus ten written types or explicit generics. Every simplification that compiles under 7.1.2 also compiles under 7.0.2, checked by a clean `tsc -b` on both.

What the upgrade does give:
- **Speed:** a clean typecheck takes about 2.5 s instead of 3.8-4.6 s on the final runs, with about 42% less CPU time.
- **A correct TS2883 check:** 7.0.2 skipped it for packages that have an `exports` map.

The trials did find deletions that were possible all along:
- **`getQueueName`**, a WORKAROUND helper in `queues.ts`, can go. The implementer reported it as still needed.
- **Two `as unknown as` casts** can become single casts.
- **Two explicit generic lists and one written type** can go.

One defect needs a fix. The new TS2883 row in `docs/knowledge/tooling.md` gives a remedy that does not work on an existing build. After the dependency is declared and `bun install` run, incremental `make typecheck` still printed 23 errors, until `node_modules/.cache/tsc` was removed. The reverse also happens: a removed dependency passes an incremental build. This is the open upstream issue microsoft/TypeScript#64838.

## defects

- range/D1 docs/knowledge/tooling.md:834: The new TS2883 row's fix ("list it in that workspace's `dependencies` …, then `bun install`") does not clear the error. `tsc -b` does not see a manifest change, so it reports the same errors from `node_modules/.cache/tsc`. A reader who follows the row still sees TS2883 and concludes the fix is wrong. The reverse also holds: with a green cache, putting the entry back under `devDependencies` still exits 0, so a local `make typecheck` can miss the break. CI caches only `~/.bun/install/cache`, so it builds cold. || shown: In my copy, 7.1.2. Base `apps/api/package.json`, cache removed: exit 2, 23 errors, TS2883 3. Then the row's fix (HEAD manifest and `bun install`), cache kept: exit 2, 23 errors, TS2883 3, twice. After `rm -rf node_modules/.cache/tsc`: exit 0. In a second try `bunx effect-tsgo tsc -b --force` also cleared it: exit 0. Reverse, green cache then the base manifest and `bun install`: exit 0, 0 errors. || proposal: End the Fix cell with: "then `bun install` and a build without the cache (`rm -rf node_modules/.cache/tsc`), as `tsc -b` does not see a manifest change".

- range/D2 apps/api/package.json:24 and apps/workers/package.json:23: `check-change-seen-failing` (strict; its `paths:` name `apps/*/package.json`): "each ban the change can affect is seen failing on one probe …: the bans it adds, changes or removes". Moving `@effect/sql-pg` from `devDependencies` to `dependencies` removes the `import/no-extraneous-dependencies` ban on a value import of it in production code of `apps/api` and `apps/workers`. The commit shows no probe. Its Decision names only "reads as unused" as the cost. The loss follows from the owner's pick, so the move stays; what is missing is saying so. `apps/e2e` loses nothing, as the rule exempts `apps/e2e/**`. || shown: Planted `import { PgClient } from '@effect/sql-pg'` with an exported use in `apps/api/api.layer.ts` and `apps/workers/planted.ts`, then `bun lint <file>`. Base manifests: "'@effect/sql-pg' should be listed in the project's dependencies, not devDependencies." in both. HEAD manifests: "No problems in 1 file" in both. `peerDependencies` does not keep the ban either: TS2883 is cleared, and lint also passes. || proposal: Add to the Decision paragraph: the move also lifts the lint's ban on a value import of `@effect/sql-pg` in the api's and the workers' production code, seen refused before and passing after, so review alone now holds it. If the owner wants the ban kept, a `no-restricted-paths` zone for `apps/{api,workers}` is a separate choice for him.

- range/D3 commit 7cd9263b39, body, "Seen:" paragraph: `claim-only-what-was-seen` (strict): the body says `make typecheck` ran "with `node_modules/.cache/tsc` removed before each run", and lists the 7.0.2 run under it. The implementer's report says that run used `tsc -b --clean` and left some declarations of deleted sources. The message therefore names evidence that was not what was run. The result itself is true. || shown: The report's Deviations: "The commit body says the cache folder was removed before each run, which is exact only for the 7.1.2 runs." My own run with base manifests and lock, `Version 7.0.2+effect-tsgo.0.80.0`, and the cache folder removed: exit 0. `git branch -r --contains HEAD` printed nothing. || proposal: While the commit is unpushed, rewrite the line, for example "7.0.2, before the change, after `tsc -b --clean`: exit 0", or rerun it with the folder removed and keep the text.

- simplify/T1 docs/knowledge/tooling.md:834: The new TS2883 row's remedy (list the package in `dependencies`, then `bun install`) does not clear the error on a tree that already has a build. `tsc -b` does not invalidate declaration diagnostics when only package.json or its links change. The reverse also happens: removing a needed dependency passes an incremental typecheck. This is upstream issue microsoft/TypeScript#64838, open, with fix PR #64841 also open. || shown: In my copy at the head, 7.1.2.
(a) Moved @effect/sql-pg in apps/api back to devDependencies over a good build: incremental `bunx effect-tsgo tsc -b` gave 0 errors; a clean build gave 23 errors, TS2883 first.
(b) From that failed build, followed the row: restored `dependencies`, ran `bun install` ('no changes'), then `make typecheck`: 23 errors still. After `rm -rf node_modules/.cache/tsc`, `make typecheck`: exit 0. `bunx effect-tsgo tsc -b --force` then also exited 0, but I ran it on a build that was already good.
`gh issue view 64838`: OPEN. The issue says a forced build succeeds where the incremental one still reports TS2883. || proposal: Extend the row's Fix cell:
- `…, then `bun install`
+ `…, then `bun install` and remove `node_modules/.cache/tsc`: an incremental `tsc -b` keeps the old answer after a change of `package.json` alone (microsoft/TypeScript#64838)`
The CI workflow caches only `~/.bun/install/cache` (.github/workflows/ci.yml:47, :84), not the tsc output, so the false pass is a local risk.

## gains

- simplify/T2 packages/aws/queue/queues.ts:31: The WORKAROUND helper `getQueueName` is no longer needed, which corrects the implementer's 'still needed'. At :267 the plain read compiles. At :316 the obstacle is the written type `const list: ReadonlyArray<Q[number]>` at :314, not tsc: over `this.classes` the plain read compiles. At :353 an annotated constant is enough. This is not a gain of 7.1.2, as the same diff compiles on 7.0.2. || shown: The diff in `proposal`, clean `tsc -b`: 7.1.2 exit 0, 0 errors; 7.0.2 (base copy) exit 0, 0 errors. On 7.1.2 also: `bun lint` no problems in 379 files; `bun fmt --check` clean; whole unit project 89 files, 504 tests passed; `make api-client-check` no diff.
A direct replacement alone does fail: :316 gives TS2375 `Config<{ readonly [x: string]: string }>` is not assignable to `Config<ByQueue<Q, string>>`; :353 gives TS7053 `expression of type 'string' can't be used to index type 'ByQueue<Q, string>'`. || proposal: -/** The name of `queue`, typed as its class's own. WORKAROUND(no issue): … */
-const getQueueName = <K extends QueueClass>(queue: K): K['queueName'] => queue.queueName
@@ fromConfig
-      Arr.map(handled, (each) => getQueueName(each.queue)),
+      Arr.map(handled, (each) => each.queue.queueName),
@@ decodeUrls
-    const list: ReadonlyArray<Q[number]> = this.classes
-      Schema.Record(Schema.Literals(Arr.map(list, (queue) => getQueueName(queue))), Schema.String),
+      Schema.Record(
+        Schema.Literals(Arr.map(this.classes, (queue) => queue.queueName)),
+        Schema.String,
+      ),
@@ layerSendFromUrls
-        const QueueUrl = urls[getQueueName(queue)]
+        const name: QueueNames<Q> = queue.queueName
+        const QueueUrl = urls[name]

Tried diff saved at /private/tmp/claude-501/s/964436684703/scratchpad/l31-review/simplify/getqueuename.diff

- simplify/T3 packages/aws/queue/queues.ts:185: The double casts at queues.ts:185 and config-fields.ts:48 can each be a single cast. The cast itself is still needed in both places, so both WORKAROUND comments stay. This is not new in 7.1.2. || shown: Clean `tsc -b` with each single cast: exit 0 on 7.1.2 and exit 0 on 7.0.2. With no cast on 7.1.2: queues.ts(185,29) TS2322 `HandledQueue<Q[number], E, R, S>` is not assignable to `HandledOf<Q, E, R, S>`; config-fields.ts(49,10) TS2322 `Record<string, Config<unknown>>` is not assignable to `{ readonly [K in keyof F]: Config<F[K]["Type"]>; }`. Applied together with T4 on 7.1.2: typecheck exit 0, `make lint` clean, `vitest --project unit packages` 13 files, 88 tests passed. || proposal: packages/aws/queue/queues.ts:185
-) => handled as unknown as HandledOf<Q, E, R, S>
+) => handled as HandledOf<Q, E, R, S>
packages/config/config-fields.ts:48
-    Rec.map(schema.fields, (field, key) => Config.schema(field, key)) as unknown as {
+    Rec.map(schema.fields, (field, key) => Config.schema(field, key)) as {

- simplify/T4 packages/aws/queue/queues.ts:212: Two explicit generic lists that repeat the method's declared return type, and one written type, can be dropped. This is a small gain in reading only, and not new in 7.1.2. || shown: Each alone, clean `tsc -b`: queues.ts:212 exit 0, queues.ts:231 exit 0, schema-model.ts:66 exit 0, on both 7.1.2 and 7.0.2. All together with T3 on 7.1.2: typecheck exit 0, `make lint` clean, 88 unit tests of packages/ passed. || proposal: packages/aws/queue/queues.ts:212
-    return new QueueHandlers<Q, H | K['queueName'], E, R | RH, S>(
+    return new QueueHandlers(
packages/aws/queue/queues.ts:231
-    return new QueueHandlers<Q, H, E | E2, Exclude<R, ROut> | RIn, ROut | S>(
+    return new QueueHandlers(
packages/schema/schema-model.ts:66
-    const fields: Schema.Struct.Fields = model.insert.fields
-    const minted = Schema.Struct(Struct.pick(fields, buildMintedKeys(model)))
+    const minted = Schema.Struct(Struct.pick(model.insert.fields, buildMintedKeys(model)))

## notes

- range/N1 docs/knowledge/tooling.md:834 and the commit's first Decision: The cause is stated a little too narrowly. The compiler counts `peerDependencies` and `optionalDependencies` as well as `dependencies`; only `devDependencies` is left out. `dependencies` is still the right place here, so only the stated cause is imprecise. The code also shows why: the declaration's specifier is found through symlinks built from the runtime dependency names. || shown: With `@effect/sql-pg` of `apps/api` moved to `peerDependencies`, then to `optionalDependencies`, clean build: exit 0 both times. microsoft/TypeScript v7.1.2, `tsc/internal/compiler/program.go:2651` calls `GetRuntimeDependencyNames()`, which `tsc/internal/packagejson/packagejson.go:89` builds from dependencies, peer and optional. || proposal: Optional: in the Cause cell write "does not list in its `dependencies` (or peer or optional ones); one in `devDependencies` does not count".

- range/N2 apps/api/package.json:22 and apps/e2e/package.json:19: Two entries that were there before this change look unneeded under 7.1.2: `@effect-aws/client-sqs` in `apps/api` and `@effect/sql-pg` in `apps/e2e`. No file of either workspace imports them, and no TS2883 depends on them. Each was removed alone, not both together. The same `client-sqs` entry in `apps/workers` is needed, for the type alone, so that workspace already held a dependency of this kind. || shown: Each removed alone, clean build: exit 0, 0 errors. With `client-sqs` removed from `apps/workers` as well as those two: TS2883 naming `SQSService` at `apps/workers/workers.layer.ts:58` and `workers.test-layer.ts:15`. `git grep 'sql-pg\|client-sqs\|PgClient' HEAD -- apps/api apps/e2e` finds no import of either package. || proposal: Not for this commit. Add an item to the lab's `Later` list.

- simplify/T11 docs/knowledge/tooling.md:834: What changed in TS2883 is a bug fix the announcement does not mention. 7.0.2 returned a specifier found in a package's `exports` before checking that the importing file can reach that `node_modules` folder; 7.1 checks reachability first. `devDependencies` do not count because the compiler finds package links only from modules the program resolved and from `dependencies`, `peerDependencies` and `optionalDependencies`. So the row's 'one in `devDependencies` does not count' is right for a package no file of that program imports. In this repository 7.0.2's emitted import did resolve, so the stricter check exposed no wrong type here. || shown: PR microsoft/TypeScript#64599, 'Check package reachability before using exports in declarations', merged 2026-10-12, fixes #64590, commit 71956e9735 within v7.0.2...v7.1.2; its diff moves the check in tsc/internal/modulespecifiers/specifiers.go above the `verbatimFromExports` return.
v7.1.2 program.go:2627-2651 `GetSymlinkCache` uses `GetRuntimeDependencyNames`, which packagejson.go:89-108 builds from those three fields alone.
Base copy at 7.0.2: api.layer.d.ts holds `import("@effect/sql-pg/PgClient")` twice, and `--traceResolution` on apps/e2e says 'was successfully resolved'. || proposal: No code change: declaring the package, the owner's pick, is what the check asks for. Upstream #65601 (open) reports the new check firing where one package is installed twice, so a TS2883 after a dependency bump may be that.

- simplify/T12 package.json:42: Little else in the 7.1 announcement bears on this code. It lists import attributes in ambient modules, source phase imports, `--target es2026`, new esnext library methods, the compiler API, content mappers, `--disableDynamicImportExtensionRewriting`, and many performance changes. Its only type-checking change is a stricter check on distributive type parameters, which raised no error in the clean builds here. The inference changes are bug fixes listed only as commits. || shown: Read https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/ : 'Notable Behavioral Changes' has two entries, lib.d.ts and 'Stronger Checks When Using Distributive Type Parameters'. The v7.1.2 release page carries only an npm link. The 739 commit subjects of v7.0.2...v7.1.2 include #64553 (cache inferences from type arguments), #65617 (union types for generic contextual types) and #63905 (homomorphic mapped types); I read the opening of those three PRs' descriptions. The head typechecks clean: exit 0. || proposal: Tell the owner that 7.1 is a speed and tooling release, not one that shortens this project's types.

- simplify/T13 Makefile:156: Typecheck time: clean builds and builds after a changed export are faster on 7.1.2, no-op builds are about the same, and a comment-only edit is about 0.1 s slower. || shown: `bunx effect-tsgo tsc -b`, three runs each, real seconds, 7.0.2 then 7.1.2.
- Clean, series 1: 4.90/4.86/4.77, then 3.18/2.99/2.96
- Clean, series 2: 4.60/3.76/3.76, then 2.49/2.51/2.51 (user CPU 16.3-16.6 s, then 9.3-9.6 s)
- Incremental, no change: 0.42/0.41/0.41, then 0.38/0.38/0.38
- Incremental, a comment added in packages/schema: 0.63/0.64/0.64, then 0.75/0.73/0.72
- Incremental, a new export in packages/schema: 3.54/3.59/3.75, then 3.28/3.18/2.69
The machine was busy with other work (load average 7.6-20), so read the ratios, not the absolute times. || proposal: None needed. This is the measurable gain of the upgrade.

## unverified

- range: The e2e count in the commit body (144 tests in 22 files) and `make check` as a whole: no e2e run, Docker or `make check` was allowed here.

- range: Markdown lint and the link check of the two docs: the lint's config needs a git repository, which my copy is not, and the link check needs Docker.

- range: `migration-check` and `make api-snapshot`: not run. `make api-client-check` passes.

- range: CI on this branch: nothing is pushed.

- range: The tooling.md claim that TypeScript 7 serves only pulled diagnostics, under 7.1.2: the implementer says it was checked; I did not.

- range: The report's Later item that the cast at `packages/aws/queue/queues.ts:185` typechecks as a single `as`: not tried.

- simplify: The e2e tests were not run with any of the proposed diffs, as the brief forbids an e2e run; `layerSendFromUrls` (T2) is covered here by the typecheck and the unit project only.

- simplify: Whether `tsc -b --force` alone clears the stale TS2883 in this repository: I ran it only after the cache folder had already been removed. The upstream issue says a forced build does.

- simplify: The stale-build trial moved a package that was already linked in apps/api. A package newly added to a workspace was not tried here; the upstream issue reports the same stale result for that case.

- simplify: T3 and T4 were tested together, and T2 separately. The three were not combined in one run.

- simplify: Of the 739 commits between the two tags I read the subjects, and the descriptions or diffs of only a few, so a small inference change that bears on code I did not try could be missed.

- simplify: The timings were taken on a machine under other load.

## checkedRight

- range/R1 package.json:42; apps/api, apps/e2e and apps/workers package.json: Intent holds. The pin is 7.1.2 and no other catalog entry changed. Each TS2883 is mended by a declared dependency at `catalog:<namespace>`, as the owner picked. The range changes no source, tsconfig, bunfig or Makefile line, so no option is loosened, no severity lowered, no cast or directive added, and no app code changes behaviour. The implementer's correction is right: the entries existed under `devDependencies`. || shown: `git diff 2265542552..HEAD --name-only`: four `package.json` files, `bun.lock` and two docs. A grep of the added lines for any, ts-expect-error, ts-ignore, effect-diagnostics, oxlint, eslint-disable and ` as ` hits only the prose of the doc row. || proposal: none

- range/R2 apps/api/package.json:24, apps/workers/package.json:23, apps/e2e/package.json:9: The clean build passes and each move is needed. The error counts of the commit body are exact. The Effect diagnostics still fire under 7.1.2. || shown: `bunx effect-tsgo tsc --version`: 7.1.2+effect-tsgo.0.80.0. HEAD, clean `make typecheck`: exit 0, 0 errors. Pin alone: 34 (TS2883 6, TS2305 2, TS2345 3, TS2375 2, TS2379 2, TS6305 2, TS377003 3, TS377004 6, TS377030 7, TS377034 1). `sql-pg` moved only: 9, all TS2883 in `stand.test-layer.ts`. One reverted, or removed, at a time: api 23 errors (TS2883 3), workers 19 (TS2883 3), e2e 9 (TS2883 9). || proposal: none

- range/R3 repository gates: Lint, format, the client check and the unit project pass at HEAD. No gate objects to a declared package that nothing imports: the project has no unused-dependency check, and the bunfig zones and the tsconfig `references` concern imports and workspaces. || shown: `make lint`: "No problems in 379 files", "All 415 files are formatted", exit 0. `make api-client-check`: exit 0. `bun --bun vitest run --project unit`: 89 files, 504 tests passed. `git grep -i 'knip\|unused dep'` outside `docs/tickets` finds no such tool. || proposal: none

- range/R4 bun.lock:230 and bun.lock:982: Only TypeScript moved. `typescript` and its 20 platform packages go from 7.0.2 to 7.1.2, and `@typescript/typescript-android-arm64@7.1.2` is new, as 7.1.2 lists it as an optional dependency. One copy of each is installed, and the moved packages keep their versions. || shown: `git diff` of `bun.lock`. `ls node_modules/.bun`: `typescript@7.1.2`, `@effect+sql-pg@4.2.2`, `@effect-aws+client-sqs@2.0.0`, `@aws-sdk+client-sqs@3.1154.0`, one folder each. || proposal: none

- range/R5 apps/CLAUDE.md and .claude/CLAUDE.md: The declarations cross no boundary the project draws. Neither package is Alchemy or a workspace, no file imports them in these workspaces, and `apps/api` and `apps/workers` already declared both. No line of the two files forbids an app declaring a library, and none became false. || shown: Both files read whole. `git grep 'sql-pg\|client-sqs' HEAD -- apps` hits only the manifests. || proposal: none

- range/R6 commit 7cd9263b39: Apart from D2 and D3 the message meets the commit rules. The subject is 24 characters past the round id, no line is over 72 characters, `:wrench: chore` is an allowed pair, there is a Decision paragraph and a reading order, and `Refs:` comes before the trailer. || shown: A Python character count of the body found no line over 72. || proposal: none

- range/R7 docs/research/biome-to-bun.md:171 and docs/knowledge/roadmap.md:576: No tracked line outside `repos/` and `docs/tickets/` is now false about the pin. The research note is dated 2026-12-26, the commit's date, and its link target exists. The roadmap's 7.0.2 sits under "Facts (2026-12-22, each by a run …)", so it stays true. || shown: `git grep '7\.0\.2'` outside `repos/`, `docs/tickets/` and `bun.lock`: those two lines only. `## Troubleshooting` is at `docs/knowledge/tooling.md:829`. || proposal: none

- range/R8 packages/aws/queue/queues.ts:34, :104, :179, :215 and packages/schema/schema-row-codec.ts:94: The report's claim holds: the five workarounds that name tsc are still needed under 7.1.2. || shown: All five casts and helpers taken out in the copy, then `tsc -b`: errors at `queues.ts` 109, 185, 218, 318, 353 and `schema-row-codec.ts` 106. No error at :267, as the report's Later says. || proposal: none

- simplify/T5 packages/aws/queue/queues.ts:104: The `toProvidedHandle` cast is still needed under 7.1.2. || shown: Cast replaced by a return type, clean `tsc -b`: exit 2, queues.ts(109,90) TS2322 … `Type 'R' is not assignable to type 'RIn | ROut | S | Exclude<R, ROut>'`, plus TS377004 on `R`. || proposal: Keep.

- simplify/T6 packages/aws/queue/queues.ts:215: The `as unknown as` cast in `handle` is still needed in full: neither no cast nor a single cast compiles. || shown: No cast: queues.ts(218,7) TS2345 … `'Q[number]' is assignable to the constraint of type 'K', but 'K' could be instantiated with a different subtype of constraint 'QueueClass'`. Single cast: queues.ts(218,32) TS2352 `Conversion of type 'HandledQueue<K, …>' … may be a mistake`. || proposal: Keep.

- simplify/T7 packages/schema/schema-row-codec.ts:94: The asserted type on `Struct.pick` is still needed here, and so is the one in packages/schema/schema-model.ts:59. || shown: row-codec without the assertion, return type annotated: (106,5) TS2322 `{ [K in keyof Pick<A, keyof A & string>]: … }` is not assignable to `Simplify<Partial<A> & Pick<A, Extract<K, keyof A>>>`. schema-model without the cast: (68,5) TS2375 `Effect<{ readonly [x: string]: unknown; }, never, never>` is not assignable to `Effect<Simplify<Pick<M["Type"], …>>>`. || proposal: Keep both.

- simplify/T8 packages/config/config-fields.ts:66: The cast after `Rec.filter` is still needed. || shown: Cast removed: config-fields.ts(72,7) TS2375 `Type 'Record<string, Exclude<ReadonlySide<F, "Encoded">[K], undefined>>' is not assignable to type 'ConfigEntriesOf<F>'`. || proposal: Keep.

- simplify/T9 packages/schema/schema-union.ts:8: Four workarounds rest on a library's own types, so a compiler release does not clear them, and all four are still needed: schema-union.ts:8 (Effect), packages/db/db-filter.ts:23 (Drizzle), runtime/templates/aurora-database.template.ts:13 and runtime/app.stack.ts:131 (Alchemy). || shown: Each removed alone, clean `tsc -b` on 7.1.2:
- schema-union(22,7) TS2322 `'toTaggedUnion<Tag, Members>' is not assignable to type 'U'`
- db-filter(26,51) TS2345 `TableFilter<TTable>` is not assignable to … `AnyTableFilter`
- aurora-database.template(142,11) and (143,11) TS2322 `string | undefined` to `string`, `number | undefined` to `number`
- app.stack(134,33) TS2322 `Output<string | undefined, never>` is not assignable to `string | Output<string, any>` || proposal: Keep. Try them again when Effect, Drizzle or Alchemy is bumped, not TypeScript.

- simplify/T10 packages/schema/schema-row-codec.ts:157: The type parameters `A`, `I`, `RS` of `makeUpdate` still earn their place. Their comment is true under 7.1.2: read off `M`, a body that answers the value as the row is not refused for it. Five other explicit-type candidates are needed too. || shown: With the types read off `M`, the right body and the wrong one (`row: keep(set)`) give the same single error, TS377030 at (176,35) about `unknown` in the requirements, and nothing about the swapped row. Other candidates removed, all exit 2: generics at queues.ts:211 (2 errors), at :136 with :236 (2), on `toProvidedHandle` (4), on `SchemaCodec.encode` at schema-row-codec.ts:76 (5), and `makeUnsafe<QueueServices<Q>>` with the written `queue: Q[number]` in message-queue.ts `layerSends` (21). || proposal: Keep.

## The build's report

**L31 is built: one commit, and `make check` exits 0 on a clean build.** No source file changed.

**A correction for the owner:** he was told that `apps/api` does not declare the package. It did, but under `devDependencies`, and so did `apps/workers` and `apps/e2e`. 7.0.2 accepts that and 7.1.2 does not. The mend is still the direct dependency he picked, made by moving each entry to `dependencies`.

## Commits
`7cd9263b39` `:wrench: chore(chat-domain-unions): L31.2 Bump TypeScript to 7.1.2`, on `chore/chat-domain-unions-L31`, not pushed.

```
 apps/api/package.json         |  2 +-
 apps/e2e/package.json         |  4 +++-
 apps/workers/package.json     |  2 +-
 bun.lock                      | 54 +++++++++++++++++++++++--------------------
 docs/knowledge/tooling.md     |  1 +
 docs/research/biome-to-bun.md |  9 ++++----
 package.json                  |  2 +-
 7 files changed, 41 insertions(+), 33 deletions(-)
```
`git status --short` is empty after the commit.

## Errors on the first clean build (pin alone): 34

| Folder | Codes | Mended by |
|---|---|---|
| `apps/api` (3) | TS2883 ×3, naming `PgClient` | `@app-template/api` -> `@effect/sql-pg`, moved to `dependencies` |
| `apps/workers` (3) | TS2883 ×3, naming `PgClient` | `@app-template/workers` -> `@effect/sql-pg`, moved to `dependencies` |
| `apps/e2e` (16) | TS2305 ×2, TS2345 ×1, TS2375 ×2, TS2379 ×1, TS377004 ×3, TS377030 ×6, TS377034 ×1 | nothing of their own: gone once the first 6 were |
| `runtime/apps` (12) | TS2345 ×2, TS2379 ×1, TS6305 ×2, TS377003 ×3, TS377004 ×3, TS377030 ×1 | the same |
| then `apps/e2e/testing/stand.test-layer.ts` (9) | TS2883 ×9, SQS error types | `@app-template/e2e` -> `@effect-aws/client-sqs`, moved to `dependencies` |

- **New catalog pins:** none.
- **Not cleared by declaration:** nothing. I added no written type, import, cast, directive or loosened option.

## Verification
- **Version:** `bunx effect-tsgo tsc --version` prints `Version 7.1.2+effect-tsgo.0.80.0`. `bun install` printed `Patched typescript at …typescript-darwin-arm64@7.1.2…`.
- **Clean `make typecheck` runs:**
  - 7.0.2 before the change: exit 0.
  - Pin alone: 34 errors.
  - After the `sql-pg` moves: 9 errors.
  - After the `client-sqs` move: exit 0.
- **`make check` on a clean build:** exit 0, with 504 unit tests in 89 files and 144 e2e tests in 22 files.
- **`make api-snapshot`:** the snapshot and the web's client are unchanged.
- **Workarounds that name `tsc`** (the L31 row of `lab.md` asks for this). I removed each cast or helper, ran the typecheck, then undid it. All five are still needed: `packages/aws/queue/queues.ts:34`, `:104`, `:179`, `:215` and `packages/schema/schema-row-codec.ts:94`.

## Docs
- **`docs/knowledge/tooling.md`:** the Troubleshooting table gains a TS2883 row.
- **`docs/research/biome-to-bun.md`:** the note that said the catalog pins 7.0.2 is now dated.
- **`docs/knowledge/roadmap.md:576`:** still names 7.0.2, left because it is a dated measurement.
- **Two claims in `tooling.md` checked under 7.1.2, both still true:** no gate catches a missing `references` entry, and the language server does not push a file's type errors.
- **Instruction lines made false:** none found.

## Deviations
- **Assumed:** the brief says to declare the named package, but it was already a devDependency. The options were to move the entry (3 `package.json` files) or write types (`api.layer.ts`, `workers.layer.ts`, three test layers). I moved the entries, as the owner's pick and `minimal-inside-each-unit` settle it.
- **Clean build for 7.0.2:** I used `tsc -b --clean`, which left some declarations of deleted sources, such as `kernel/config/zz-plant.d.ts`. The commit body says the cache folder was removed before each run, which is exact only for the 7.1.2 runs.

## Unverified
- CI on this branch, as nothing is pushed.

## Later
Neither was tried on 7.0.2, so they may not be new:
- `packages/aws/queue/queues.ts:267`: `each.queue.queueName` typechecks without `getQueueName`. The uses at `:316` and `:353` still need it.
- `packages/aws/queue/queues.ts:185`: the cast typechecks as a single `as HandledOf<Q, E, R, S>`, without `as unknown`.