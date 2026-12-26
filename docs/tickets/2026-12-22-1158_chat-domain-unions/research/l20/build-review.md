# L20 build and its review

An `implementer` (`opus medium`), then Intent and Rules and Hunt (`reviewer`, `opus medium` each); 368,324 tokens.

L20: built; 0 findings from 2 of 2 readers

## The build's report

**Commit:** `5b37c4dcff` `:bug: fix(chat-domain-unions): L20.2 Give IdentityUnknownError its text`, on `fix/chat-domain-unions-L20`. The tree is clean after it, and nothing was pushed.

| File, under `/Users/v/lab/app-template/.claude/worktrees/chat-domain-unions-L29-gates-simple/` | Lines |
|---|---|
| `application/generic/identity/domain/identity-claims/identity-claims.model.ts` | +5 -1 |
| `application/generic/identity/__tests__/domain/identity-claims/identity-claims.model.test.ts` (new) | +9 |
| `docs/knowledge/roadmap.md` | +1 -2 |

`git diff --stat` total: 3 files, 15 insertions, 3 deletions.

**Verification**
- **Red**, before the getter: `AssertionError: expected '' to equal 'the request names no known user'` (1 failed).
- **Green**, the same file after it: 1 passed.
- **`make check`** exits 0:
  - api-client-check, typecheck, migration-check (`no_changes`), lint and docs passed.
  - Unit: 89 files, 504 tests passed.
  - e2e: 22 files, 144 tests passed.
- **Step 4, the wire is unchanged:**
  - Both named 401 cases pass unedited (2 passed) and still read the body as `{ _tag: 'IdentityUnknownError' }` alone.
  - `make api-client-check` exits 0.
  - `apps/rest-api/openapi.json` and `apps/web/shared/api.generated.ts` have no diff. The unit run includes `apps/rest-api/__tests__/openapi.test.ts`, which compares the contract with that snapshot.

**Deviations**
- None from the Shape. The getter has the form the rule and `RunNotRetryableError` use, with no doc comment, since its text already says it all.
- `RunNotRetryableError` has no text case of its own, so the new case follows `RunActiveError`'s in `run.model.test.ts`.
- `make check` ran once, as the brief asks. The commit followed as a separate command on the same unchanged tree, not chained to it with `&&`.
- In the roadmap, the "; " before the removed clause became a full stop.

**Unverified**
- The text in a running process's logs. The roadmap item still lists that live check.
- `request.md` in this tree has no match for "part 506". The commit quotes the owner's words from the brief, and they match the relayed request.

**Later:** none.

## Findings


## Found right

- intent-rules: Range: 5f54038e42..HEAD is one commit, 5b37c4dcff. It touches 3 files (+15 -3), and the tree is clean.

- intent-rules: Intent: identity-claims.model.ts gets exactly `override get message() { return 'the request names no known user' }`. The fields `{}` and `httpApiStatus: 401` are unchanged. One unit case and the roadmap clause are the only other edits. No rule, CLAUDE.md, openapi.json or apps/web file is in the range (`git diff --quiet` over apps/rest-api/openapi.json and apps/web: exit 0). No statement or guard was deleted, and no existing assertion was changed.

- intent-rules: Main claim, the 401 body stays { _tag: 'IdentityUnknownError' }: seen by a run in my copy of HEAD. 'GET /chats without a cookie is 401 ...' (apps/api/__tests__/chat/chat.handler.test.ts:74) and 'GET /identity with a forged cookie is 401 ...' (apps/api/__tests__/identity/identity.handler.test.ts:118) pass. Both compare the raw `response.json` whole by assert.deepStrictEqual to `{ _tag: 'IdentityUnknownError' }`, so an encoded `message` would turn them red.

- intent-rules: Contract: in my copy `make api-client-check` exits 0 with no diff, and apps/rest-api/__tests__/openapi.test.ts passes against the unchanged snapshot.

- intent-rules: Red and green: with the getter removed in my copy, the new case fails with `AssertionError: expected '' to equal 'the request names no known user'`. Restored, it passes. `behaviour-lands-with-its-failing-test`: none.

- intent-rules: Gates run in my copy: `make typecheck` and `make lint` clean. The whole unit project gives 89 files and 504 tests passed, matching the count in the message and the report.

- intent-rules: .claude/rules/effect/errors.md: none. `error-carries-what-its-readers-read`: a fixed text by a getter on `message`, naming what failed. It has no key, because a read by a credential carries none (also `not-found-is-a-value-below-its-reader`). It has the same form as RunNotRetryableError and UserNotFoundError. `wire-error-is-a-schema-tagged-error` is unchanged. The other two rules there have no subject in the range.

- intent-rules: .claude/rules/principles/failures.md, comments.md, words.md, names.md, simplicity.md, units.md, business-rules.md: none. No doc comment is needed, as the text says it all. `behaviour-only-as-asked`: the text is what the owner accepted.

- intent-rules: .claude/rules/effect/schemas.md, .claude/rules/typescript/typescript.md, .claude/rules/data/models.md, .claude/rules/principles/records.md, .claude/rules/principles/choices.md: none. No secret is printed, and no exported function, stored model or choice is added.

- intent-rules: .claude/rules/tests/cases.md, source.md, levels.md, verdicts.md, effect.md, doubles.md, backend.md: none. The file mirrors its source (`__tests__/domain/identity-claims/identity-claims.model.test.ts`). It has imports, then `describe('IdentityUnknownError')`, with no `<method>` describe, as its neighbour `describe('RunActiveError')` in run.model.test.ts. It uses a plain `it` for synchronous code and `assert.strictEqual` on `message`, the comparator that neighbour uses, on an instance of the class itself. Its name reads as the neighbour's ('says which Run ...').

- intent-rules: CLAUDE.md files above the changed files: .claude/CLAUDE.md and application/CLAUDE.md: none. The error sits in `.model` in its model's folder, with 401 for an unknown caller on its class. application/generic/identity has no CLAUDE.md.

- intent-rules: .claude/rules/always/always.md and rules-for-rules.md: none. The roadmap line that contradicted the rule is dropped, as `one-home-per-requirement` and `difference-ends-in-rule-or-code` ask, and the message names the line it reverses.

- intent-rules: docs/knowledge/roadmap.md:646-649: the remaining item reads whole and stays true. `LlmCall.toLlmError` (kernel/llm/llm-call.ts:20) still keeps only `message`, and the live check of the logs stays open.

- intent-rules: Commit message, .claude/rules/workflow/commits.md: none. The `:bug: fix` pair is allowed and the scope is the ticket's slug. The round id L20.2 opens the subject, and the text past it is 33 characters. No body line is over 72 characters (longest 72, counted in characters). It has one `Decision:` with its cost, and `Refs:` is the last paragraph before the trailer.

- intent-rules: .claude/rules/workflow/commit-scope.md: none. It is one unit with its test and doc by one author, and the body gives the reading order. pull-requests.md: no subject in this range, as no PR was named. agents.md: no subject in the diff.

- intent-rules: The commit's Decision, that the text holds for a request with no cookie too: seen in the vendored source. repos/effect/packages/effect/src/http-api/HttpApiBuilder.ts:600-602 hands an empty Redacted when the cookie is absent, and apps/api/identity/identity-middleware.layer.ts passes it to `authenticate`, which fails with the same error.

- intent-rules: Other places naming the error, none now false: docs/knowledge/glossary.md:38 (authenticate fails with it on an unknown secret), docs/knowledge/tooling.md:371 (401 for another tree's cookie), and the uses in apps/, application/, openapi.json and api.generated.ts, which name the tag or schema only. No match in .claude/rules, .claude/skills or any CLAUDE.md.

- intent-rules: docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md:2175 (an old Assumed: 'No: nobody asked, and roadmap.md says it stays empty') and :8735 (the pick that reverses the roadmap line) are dated records of the lab, so not a finding. lab.md:404-407, the state list, still says L20 'is not opened'; the lab's own L0 record round needs to refresh it.

- hunt: Range: 5f54038e42..HEAD is one commit, 5b37c4dcff (L20.2), 3 files; the worktree status is clean.

- hunt: WIRE, encoding: probe in my copy printed Schema.encodeSync(IdentityUnknownError)(e) => {"_tag":"IdentityUnknownError"}; the toCodecJson encoding and plain JSON.stringify(e) print the same. Neither carries the text.

- hunt: WIRE, HTTP path: repos/effect/packages/effect/src/http-api/HttpApiBuilder.ts:949 and :1056 encode the failure with encodeUnknownEffect(makeErrorSchema(endpoint)), so only schema fields reach the body. message is not one of them (Schema.ts:17763 builds a TaggedStruct of _tag and the declared fields).

- hunt: WIRE, the two 401 cases ('GET /chats without a cookie...' and 'GET /identity with a forged cookie...'): both pass at the head (their two files: 39 passed), asserting by deepStrictEqual the body { _tag: 'IdentityUnknownError' }.

- hunt: WIRE, contract: `make api-client-check` exits 0. Blob ids are equal at base and head for apps/rest-api/openapi.json (7b6b945c2b) and apps/web/shared/api.generated.ts (96de9caa3a).

- hunt: GETTER over the pinned Effect: the instance's own property names are [_tag, originalLine, originalColumn, line, column, sourceURL, stack], with no own `message` to shadow the getter. The text 'the request names no known user' is returned by new IdentityUnknownError().message, after Effect.fail + Effect.flip, and on an instance decoded from { _tag }. Cause.pretty begins 'IdentityUnknownError: the request names no known user', and so does the cause field of a JSON log line made by Effect.logError.

- hunt: READERS today, by reading: the api turns this failure into a 401 response in HttpApiBuilder. The Failure branch of HttpMiddleware.logger that logs a cause (HttpMiddleware.ts:235-250) is therefore not taken for it, and an ordinary 401 logs no text. Effect.withErrorReporting returns when no reporter is registered (internal/effect.ts:7192), and git grep finds no ErrorReporter and no tracer exporter in the project's code. IdentityAuthenticator.recognise catches the error by tag and registers a new user.

- hunt: WEB: git grep over apps/web, outside the generated client, finds no reader of IdentityUnknownError. The one `.message` read is in vite.config.ts, for a config error; health-panel shows fixed texts by kind. No user sees the new text.

- hunt: SECRET: the text is a literal with nothing interpolated, the error has no fields, and the secret stays Redacted in the authenticator.

- hunt: EQUALITY: Equal.equals(new E(), new E()) => true. identity-authenticator.test.ts, which holds assertSchemaEquals over the error, passes at the head. The only other comparisons in the project's code are the two 401 body assertions, plus the new case itself; no snapshot holds the message.

- hunt: TRUTH of the text: there is one production construction, identity-authenticator.ts:53, on UserNotFoundError only. With no cookie, or one that does not decode, securityDecode gives Redacted('') (HttpApiBuilder.ts:600-602), whose hash is looked up and matches no user. A forged or unknown cookie takes the same path. 'names no known user' holds in each; the test stub in api.test-layer.ts:70 ('it knows no secret') agrees.

- hunt: NEW CASE discriminates: with the getter removed it fails with "AssertionError: expected '' to equal 'the request names no known user'"; with the text changed, "expected 'the request names no user' to equal 'the request names no known user'". It passes at the head.

- hunt: `make typecheck` finishes with no diagnostics; `make lint` reports 'No problems in 379 files' and 'All 415 files are formatted'.

- hunt: roadmap.md: only the clause about IdentityUnknownError went; the assistant's errors and the live check of the logs stay, and the sentence still reads.

## Unverified

- intent-rules: The message cites 'part 506', but request.md at the head ends at part 505, and I found no branch whose request.md names 506. The quoted words match the relayed owner request. The part has to be recorded in the lab's L0 round, or the reference leads nowhere.

- intent-rules: `make check` exit 0 and 'e2e 144 passed' (22 files): not rerun, as the brief forbids e2e runs. Only the 504 unit tests, typecheck, lint and api-client-check were reproduced.

- intent-rules: That the text reaches a running api's logs or spans: not run. The commit marks it unverified too, and the roadmap item keeps that live check.

- intent-rules: Rule files I read only in part, by their subjects and tiers, judging that none has a subject in this diff: principles/arguments.md, functions.md, flows.md, steps.md, services.md, writes.md, deliveries.md, module-edges.md, module-flows.md, data/tables.md, effect/functions.md, effect/layers.md, effect/modules.md. principles/imports.md and principles/modules.md I read in part or not at all: inconclusive for those two, though the only import the diff adds is the test's `#identity/...` path to the defining file, the form the neighbouring tests use.

- intent-rules: Not judged: none of the three changed files was left out.

- hunt: What a running api process or Lambda writes to its logs and spans for a 401: read from the code only, as no process was started. The roadmap keeps this live check open.

- hunt: The implementer's e2e count (144 passed) and the full `make check`: not rerun, as the brief forbids both.

- hunt: That a real database holds no user under the hash of the empty secret (the no-cookie case): by reading. `register` stores only the hash of a fresh random secret; no run against Postgres was made.

- hunt: Not judged: none
