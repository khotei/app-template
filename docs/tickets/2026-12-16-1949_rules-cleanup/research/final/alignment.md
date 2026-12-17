# Alignment: where the code changes to meet the rule set

Lab `rules-cleanup`, L1 final cross-check, 2026-12-17. Tree `/Users/v/lab/app-template`, branch `docs/rules-cleanup` at `fc554c4f7a`, read only. Merged by script from the five per-pass lists, every row kept: `alignment-structure.md`, `alignment-roles-naming.md`, `alignment-effect-typescript.md`, `alignment-tests.md`, `alignment-data-deploy-always.md`. The command that found each group, its count and what it left out stay in the per-pass file named under each rule; this file groups the places by rule, in the set's order, and counts them. The cross-check's own edits to the rules add no place (`cross-check.md` §5). `always.md` asks no code change.

**Total: 459 places** (441 distinct `path:line`; 18 of them listed under two rules, see "Places under two rules" at the end). L6.2 added the 2 places of `rule-loads-where-it-can-be-broken`, from the review of the installed set. A place is one line, one declaration, one case or one assertion; `effect-test-comparators` lists its places as line numbers per file.

## Counts

| file | rule | clause the places break | places |
|---|---|---|---|
| principles-structure | one-source-per-fact | strict | 4 |
| principles-structure | behaviour-only-as-asked | strict (an unasked default or fallback) | 7 |
| principles-structure | comment-says-why | form | 136 |
| principles-structure | parameters-readable-at-the-call | strict (two positional parameters of one type, outside tests) | 6 |
| principles-structure | variation-by-a-closed-key-is-a-total-table | strict (a branch on one member) | 3 |
| principles-structure | setting-read-by-who-knows-it | strict | 1 |
| principles-roles-naming | argument-shapes-derive-from-the-model | form (the derivation) | 1 |
| principles-roles-naming | verb-marks-the-kind-of-work | form | 11 |
| principles-roles-naming | one-concept-one-form | form | 2 |
| effect | effect-module-for-the-shape | form (every clause but `===` and `JSON.stringify`) | 27 |
| effect | absence-spelled-by-its-kind | strict 3 (a cast that drops an absence), form 1 (`UndefinedOr.map`) | 4 |
| effect | effect-function-form | form | 33 |
| effect | effect-generator-form | form | 2 |
| effect | callback-is-a-lambda | form (a partial call, a name, a combinator's function) | 27 |
| effect | service-key-is-unique-by-its-path | form (the path's spelling) | 2 |
| effect | layers-are-statics-of-their-service | form | 6 |
| typescript | operations-grouped-by-meaning | form | 4 |
| typescript | static-calls-static-by-class-name | form (a static arrow that names `this`) | 6 |
| tests | test-checks-a-requirement | strict (a limit at its edges) | 3 |
| tests | backend-behaviour-proven-on-the-backend | strict | 4 |
| tests | case-reads-whole | form | 44 |
| tests | assertion-sees-what-it-claims | strict 12 (a failure compared whole), form 22 (a tuple's unnamed positions) | 34 |
| tests | test-support-lives-with-its-users | form | 27 |
| tests | effect-test-comparators | form (which comparator a model takes) | 46 |
| data-and-deploy | invariant-held-by-the-database | strict | 10 |
| data-and-deploy | stored-record-declared-once | strict | 1 |
| data-and-deploy | repository-question-is-a-where | strict (a record key required) | 6 |
| rules-for-rules | rule-loads-where-it-can-be-broken | strict (a scope over files that are not the project's own) | 2 |
| | **total** | strict 62, form 397 | **459** |

## one-source-per-fact: 4 places

Tier: strict. Found by: `alignment-structure.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `apps/web/vite.config.ts:28,45` | the key names `API_PROXY_URL` and `WEB_PORT`, copies of `AppEnvKey` (`kernel/config/app-env.ts:21-22`) the web cannot import: the two names move to a shared part below the web and the kernel, which both import (as the `/api` route went to `packages/ui/ui-api-route.ts`) |
| — | `scripts/worktree/worktree-setup.ts:6` | `Str.startsWith('ANTHROPIC_API_KEY=')` restates the key `kernel/config/config.ts:11` reads, which scripts may import: the key name exported once from `kernel/config` and read in both |
| — | `scripts/worktree/worktree-setup.ts:11` | `mainPortBase = 3000`, a copy of `Makefile:20` `MAIN_PORT_BASE` in another language: a test that reads the `Makefile` value and compares |
| — | `scripts/worktree/worktree.model.ts:5` | `StageName`'s pattern, a copy of Alchemy's unexported `STAGE_NAME_PATTERN` (`repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:40`), stricter or looser unseen: a test that compares the two on the same names accepted and refused |

## behaviour-only-as-asked: 7 places

Tier: strict: no default, fallback, retry, cap or check that neither the request names nor a rule requires; form: how the plan or the message states what each addition saves. Found by: `alignment-structure.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `scripts/worktree/worktree-policy.ts:31` | `const [, commonDir = ''] = dirs` (added in `341ef8c23a`): the absent second line spelled as an absence and refused, or the default stated as asked |
| — | `scripts/worktree/worktree.service.ts:143` | a `.env` not found read as `''` (`341ef8c23a`): stated as asked, or the absence typed |
| — | `scripts/worktree/worktree.service.ts:185` | a missing Alchemy file read as no image pin (`341ef8c23a`): stated as asked, or the absence a failure |
| — | `scripts/stage/stage.service.ts:86` | removing an absent `app.env` succeeds (`341ef8c23a`): stated as asked (an idempotent remove), or removed |
| — | `packages/aws/queue/queue-poll.ts:111` | `VisibilityTimeout ?? 0` (`573ea67eb6`): stated as asked, or a missing attribute a failure |
| — | `kernel/llm/llm.client.ts:93` | `cache_read_input_tokens ?? 0` (`e059c1c526`): stated as asked (the provider's `null` read as no cached tokens), or decoded by a schema that says so |
| — | `kernel/llm/llm.client.ts:94` | `cache_creation_input_tokens ?? 0` (`e059c1c526`): as the line above |

## comment-says-why: 136 places

Tier: form. Found by: `alignment-structure.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `apps/workers/workers.layer.ts:29` | 11 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `kernel/llm/llm.client.ts:21` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `packages/aws/queue/queues.ts:221` | 2 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `packages/aws/queue/queues.ts:289` | 2 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `runtime/__tests__/testing/e2e/e2e.test-setup.ts:29` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `runtime/app.stack.ts:132` | 2 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `runtime/apps/api.app.ts:64` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `runtime/apps/web.app.ts:63` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `runtime/apps/web.app.ts:98` | 5 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| — | `application/core/chat/__tests__/testing/chat-assistant.test-fake.ts:15` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:13` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:20` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:32` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:35` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:50` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:61` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:72` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:82` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:85` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-fixture.ts:94` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-layer.ts:31` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-layer.ts:60` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-util.ts:7` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/__tests__/testing/chat.test-util.ts:24` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/api/__tests__/testing/api.test-layer.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/api/__tests__/testing/api.test-layer.ts:60` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/api/__tests__/testing/api.test-layer.ts:65` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/api/__tests__/testing/api.test-layer.ts:70` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/e2e/testing/stand.test-layer.ts:14` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/e2e/testing/stand.test-layer.ts:73` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:8` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:40` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/web/__tests__/testing/fetch.test-fake.ts:6` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `apps/workers/__tests__/testing/workers.test-layer.ts:15` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `kernel/data/__tests__/testing/e2e/database.test-layer.ts:11` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/aws.test-layer.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/aws.test-layer.ts:28` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/aws.test-util.ts:2` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/aws.test-util.ts:5` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/bucket.test-layer.ts:13` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/__tests__/testing/e2e/queue.test-util.ts:10` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:8` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:14` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:24` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:12` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:37` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/db/__tests__/testing/e2e/sql-error.test-util.ts:7` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/testing/clock.test-fixture.ts:4` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/testing/log.test-fake.ts:4` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/testing/log.test-fake.ts:11` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/testing/png.test-fixture.ts:2` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/testing/schema.test-util.ts:15` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `packages/testing/schema.test-util.ts:26` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/cli.test-layer.ts:7` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/cli.test-layer.ts:10` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/cli.test-layer.ts:17` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/cli.test-layer.ts:21` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/spawner.test-fake.ts:10` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/terminal.test-fake.ts:12` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `scripts/__tests__/testing/terminal.test-fake.ts:39` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| — | `application/core/chat/data/message.entity.ts:7` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/data/run.entity.ts:8` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/assistant-reply/assistant-reply.model.ts:6` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/chat/chat-context-tokenizer.ts:7` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/chat/chat-context-tokenizer.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/chat/chat-context-tokenizer.ts:41` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/chat/chat-context-tokenizer.ts:75` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/message/message.model.ts:45` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/message/message.util.ts:18` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/domain/run/run.model.ts:77` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts:32` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/services/chat/chat-store.service.ts:11` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/services/facade/chat-replier.service.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/core/chat/services/facade/chat-replier.service.ts:46` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/supporting/usage/data/llm-price.entity.ts:8` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:15` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:20` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/api/__tests__/testing/api.test-layer.ts:39` | 2 sentences in its first paragraph, 2 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/api/api.layer.ts:51` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/api/api.layer.ts:53` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/api/api.layer.ts:70` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/api/api.main.ts:9` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/e2e/testing/stand.test-layer.ts:33` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/queues/queues.ts:15` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/rest-api/usage/usage-api.model.ts:9` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/web/__tests__/testing/fetch.test-fake.ts:1` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/web/vite.config.ts:21` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/workers/workers.layer.ts:16` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/workers/workers.layer.ts:21` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/workers/workers.layer.ts:56` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `apps/workers/workers.main.ts:10` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/config/app-env.ts:3` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/config/app-env.ts:32` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/config/app-env.ts:46` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/config/config-stage.ts:36` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/data/database.client.ts:49` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/data/file/file.repository.ts:38` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/llm/llm-call.ts:86` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/llm/llm-request-usage.ts:22` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/llm/llm.client.ts:69` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `kernel/llm/llm.model.ts:6` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/__tests__/testing/e2e/bucket.test-layer.ts:8` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:4` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/__e2e__/queue-poll.e2e.ts:10` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/message-queue.ts:62` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/message-queue.ts:70` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/message-queue.ts:132` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/queue-poll.ts:67` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/queue-poll.ts:90` | 4 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/queues.ts:141` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/queues.ts:194` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/aws/queue/queues.ts:280` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/db/db-filter.ts:21` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/schema/schema-row-codec.ts:36` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/schema/schema-row-codec.ts:53` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/schema/schema-row-codec.ts:68` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `packages/schema/schema-row-codec.ts:85` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/app.e2e.stack.ts:20` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/app.stack.ts:72` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/app.stack.ts:154` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/apps/api.app.ts:58` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/apps/web.app.ts:19` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/apps/web.app.ts:41` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/apps/web.app.ts:80` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/common/app-env.ts:90` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/templates/aurora-database.template.ts:72` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `runtime/templates/lambda-worker.template.ts:36` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `scripts/scripts-program.service.ts:40` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `scripts/stage/alchemy.client.ts:10` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `scripts/stage/stage-command.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `scripts/stage/stage.service.ts:34` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `scripts/stage/stage.service.ts:78` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| — | `scripts/worktree/worktree-state.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |

## parameters-readable-at-the-call: 6 places

Tier: strict, outside test code: no two positional parameters of one type that can swap unseen; form: the two-positional limit, the options object, the smallest whole value, and the whole rule in test code, which writes no data a system keeps. Found by: `alignment-structure.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/domain/chat/chat-context-policy.ts:7` | `isOverLimit(tokensSize: number, tokensLimit: number)`, a value with its bound: the limit typed apart (a branded count) or passed as `{ tokensLimit }` |
| — | `kernel/config/config-stage.ts:58` | `buildHostName(stage: string, domain: string)`: the stage or the domain typed apart, or `buildHostName(stage, { domain })` |
| — | `scripts/worktree/worktree-policy.ts:52` | `ensureClean(tree: string, status: string)`, a subject and the value observed of it: `ensureClean(tree, { status })` or a branded status |
| — | `scripts/worktree/worktree-setup.ts:16` | `buildStage(app: string, name: string)`, parts joined in order: `buildStage(app, { name })` or a branded app name |
| — | `scripts/worktree/worktree.service.ts:49` | `parsePortBase(dotEnv: string, path: string)`: `parsePortBase(dotEnv, { path })` or a branded path |
| — | `scripts/worktree/worktree.service.ts:101` | `readGit(tree: string, ...args: ReadonlyArray<string>)`, a rest parameter of the same type: the tree typed apart or taken as `{ tree }` |

## variation-by-a-closed-key-is-a-total-table: 3 places

Tier: strict: a new key fails the type check, never falls to a default or to the other side of a branch; form: which total form, and the rows' layout. Found by: `alignment-structure.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `scripts/stage/stage.service.ts:90` | `if (mode === 'stack') yield* removeAppEnv` on `AppMode`: a row per mode (`removeAppEnv` or `Effect.void`) in a table checked against `Record<AppMode, …>` |
| — | `kernel/llm/llm-call.ts:12` | `finishReason === 'stop'` on the library's closed `Response.FinishReason`: a table of every reason to whether it finishes the call, checked total |
| — | `apps/web/vite.config.ts:84` | `command === 'serve' ? … : {}` on Vite's `'build'; 'serve'`: an object literal indexed at once by `command` (one place reads it) |

## setting-read-by-who-knows-it: 1 places

Tier: strict. Found by: `alignment-structure.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `packages/aws/queue/message-queue.ts:97` | `SQSService.layer({ useQueueUrlAsEndpoint: false })` reads the emulator's address from the environment (its doc, `:91-92`; `apps/api/api.layer.ts:70-75`): the endpoint passed in by the composition root from the stack's settings, credentials and region left to the host |

## argument-shapes-derive-from-the-model: 1 places

Tier: strict: a filter's record key, or over every user's records its bound, and the user on a type only that user's calls take are required; a caller passes a literal, never a whole record; form: the derivation, the type names, the declaring file. Found by: `alignment-roles-naming.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| derived from the model's fields; pending row 12 | `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:15` | the hand-written `interface UserLlmUsageOwner { userId; purpose }` → `export type UserLlmUsageOwner = Types.Simplify<Pick<LlmUsage, 'userId' \| 'purpose'>>`; its uses (`:27`, `:38`, the entry `application/supporting/usage/index.ts:9`, two test files) keep the name |

## verb-marks-the-kind-of-work: 11 places

Tier: form. Found by: `alignment-roles-naming.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| pure: `build` | `application/core/chat/domain/chat/chat-context-tokenizer.ts:21` | `usageTokensSize` → `buildUsageTokensSize`; callers `:37`, `application/core/chat/services/facade/chat-replier.service.ts:62`; tests `chat-context-tokenizer.test.ts:20,22` |
| pure: `build` | `application/core/chat/domain/chat/chat-context-tokenizer.ts:31` | `tokensSize` → `buildTokensSize`; caller `:54`; tests `chat-context-tokenizer.test.ts:26,28,32` |
| pure: `build` | `application/core/chat/domain/chat/chat-context-tokenizer.ts:80` | `withContext` (a pure list, not a combinator over a computation) → `buildWithContext`; callers `chat-context-builder.service.ts:67,89`; tests `chat-context-tokenizer.test.ts:154,160` |
| pure: `build` | `application/supporting/usage/domain/llm-usage/llm-usage-cost.ts:24` | `estimate` → `buildEstimated` (the group already holds `build` at `:8`); caller `llm-usage-pricing.ts:65`; test `llm-usage-cost.test.ts:31` |
| pure: `get<Field>` | `kernel/llm/llm-call.ts:22` | `retryAfterOf` → `getRetryAfter`; callers `:28`, `:46` |
| pure: `get<Field>` | `packages/aws/queue/queues.ts:28` | `nameOf` → `getQueueName`; callers `:264`, `:318`, `:355` |
| `to<Result>` | `packages/aws/queue/queues.ts:182` | `asOwn` (a cast) → `toHandledOf`; callers `:254`, `:270` |
| `to<Result>` | `packages/aws/queue/queues.ts:190` | `asComplete` (a cast) → `toQueueHandlers`; callers `:254`, `:262` |
| pure: `build` | `packages/schema/schema-row-codec.ts:47` | `renewedKeys` → `buildRenewedKeys`; caller `:108` |
| starts with a verb; the owner's call 3 of round 4 | `packages/aws/s3/s3.client.ts:173` | `url` → `signUrl`, its implementation `:279` (`Effect.fn('S3Bucket.url')` → `'S3Bucket.signUrl'`); caller `kernel/data/file/file.repository.ts:63`, which already names the act `signUrl` |
| `ensure` hands back nothing or the checked value, narrowed | `scripts/worktree/worktree-policy.ts:26` | `ensureLinked(tree, dirs)` hands back nothing in place of the common dir (`:32`); its caller `scripts/worktree/worktree.service.ts:113` reads the common dir from `dirs` itself (a `get<Field>` of the state group); test `worktree-policy.test.ts:38` |

## one-concept-one-form: 2 places

Tier: form. Found by: `alignment-roles-naming.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| a group's name follows its file's name, as its folder neighbours `DbColumn`, `DbFilter`, `DbQuery` do | `packages/db/db-transaction.ts:4` | `Transaction` → `DbTransaction` (`git grep -lw Transaction -- application apps kernel packages runtime scripts`: 11 files); the project line that names the transaction's one way changes with it |
| as its folder neighbours `SchemaCodec`, `SchemaId` do | `packages/schema/schema-row-codec.ts:89` | `RowCodec` → `SchemaRowCodec` (`git grep -lw RowCodec -- …`: 12 files); the project line that names the row coding function changes with it |

## effect-module-for-the-shape: 27 places

Tier: strict: never `===` on records, never `JSON.stringify` for a log's text (a wrong answer, a throw on a value it cannot print); form: every other clause. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:112` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:155` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:156` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:175` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:197` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:219` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:220` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:241` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:99` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:123` | `{ discard: true }` |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:199` | `{ discard: true }` |
| — | `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:125` | `{ discard: true }` |
| — | `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:149` | `{ discard: true }` |
| — | `application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts:202` | `{ discard: true }` |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:382` | `{ discard: true }` |
| — | `scripts/llm-price/refresh-llm-price.command.ts:32` | `{ discard: true }` |
| — | `scripts/llm-price/refresh-llm-price.command.ts:33` | `{ discard: true }` |
| `filterOrFail` over a named predicate, restored | `application/core/chat/adapters/chat-assistant.llm.ts:160` | the inline `pipe(summary, Str.trim, Str.isNonEmpty)` becomes a named predicate called in the lambda; the module already names one, `MessageText.isBlank` (`application/core/chat/domain/message/message.util.ts:16`): `(summary) => !MessageText.isBlank(summary)` |
| `Types.Simplify` on a named alias, restored | `application/supporting/usage/data/llm-usage.entity.ts:11` | `LlmUsageEntityFilter = Types.Simplify<Omit<…> & { … }>` |
| a global function the module repeats | `application/core/chat/domain/chat/chat-context-tokenizer.ts:68` | `Math.min(index, last)` → `Num.min(index, last)` |
| same | `packages/schema/schema-row-codec.ts:48` | `Object.keys(model.update.fields)` → `Struct.keys(model.update.fields)` |
| same | `scripts/__tests__/testing/spawner.test-fake.ts:24` | `Object.entries(…)` → `Record.toEntries(…)` |
| a predicate of one value made of two | `kernel/data/data-where.ts:33-35` | `isWhereRange` → `Predicate.and` over `Predicate.isObject` and a `Predicate.or` of the two `hasProperty` tests, each called in a lambda |
| an effect per element | `apps/e2e/testing/stand.test-layer.ts:40` | `Effect.all(AppQueues.queues.map(f))` → `Effect.forEach(AppQueues.queues.classes, f)` |
| same | `runtime/app.stack.ts:41` | same change |
| same | `apps/workers/workers.main.ts:20` | `Effect.all(AppQueues.map(f), { concurrency, discard })` → `Effect.forEach` over the list's handled entries with the same options; the queue list exposes them only through its own `map` today, so the list gains the method that runs `Effect.forEach` |
| same | `apps/workers/__tests__/testing/workers.test-layer.ts:17` | same change |

## absence-spelled-by-its-kind: 4 places

Tier: strict: never `{ key: undefined }` on an object of the codebase's own type, never a cast or `!` that drops an absence the type checker sees, and a value always present is required; form: the `Option`, absent-key and `UndefinedOr.map` spellings. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| strict: a library's cast drops `undefined` | `runtime/app.stack.ts:134` | `api.functionUrl.as<string>()` → the absence the type shows handled (an `Output` mapped to a value that fails the deploy naming the missing URL), no cast |
| same | `runtime/templates/aurora-database.template.ts:135` | `aurora.cluster.endpoint.as<string>()` → same |
| same | `runtime/templates/aurora-database.template.ts:136` | `aurora.cluster.port.as<number>()` → same |
| form: an object built without the key | `runtime/templates/aurora-database.template.ts:99-104` | `Option.fromUndefinedOr(migrations).pipe(Option.match({ onNone: () => ({}), … }))` → `UndefinedOr.map(migrations, (folder) => ({ migrations: folder, migrationsTransport: 'direct' as const }))`, spread |

## effect-function-form: 33 places

Tier: form. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts:51` | `getMessagesInContext` → `Effect.fnUntraced` |
| — | `application/supporting/usage/adapters/llm-price-page.client.ts:77` | `readPrice` → `Effect.fnUntraced` |
| — | `apps/workers/workers.layer.ts:62` | `WorkersApp.pollProcess`, an arrow over `Effect.gen` → `Effect.fnUntraced(function* …)` (a loop for its process's life) |
| — | `kernel/data/file/file.repository.ts:63` | `signUrl` → `Effect.fnUntraced` |
| — | `packages/aws/queue/message-queue.ts:144` | `run` → `Effect.fnUntraced` |
| — | `packages/aws/queue/queue-poll.ts:113` | `hide` → `Effect.fnUntraced` |
| — | `packages/aws/queue/queues.ts:91` | `buildContext`, an arrow over `Effect.gen` → `Effect.fnUntraced(function* …)` |
| — | `packages/aws/s3/s3.client.ts:289` | `deleteBatch` → `Effect.fnUntraced` |
| — | `packages/db/db.client.ts:8` | `DbClient.create` → `Effect.fnUntraced`, its stated type as `Effect.fn.Return` on the generator |
| — | `runtime/apps/api.app.ts:46` | `runAsRequestRoot`, an arrow over `Effect.gen` → `Effect.fnUntraced(function* …)` |
| — | `scripts/stage/stage.service.ts:75` | `runAll` → `Effect.fnUntraced` |
| — | `scripts/worktree/worktree.service.ts:101` | `readGit` → `Effect.fnUntraced` |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:67` | `insertOwnedChats` (arrow over `Effect.gen`) → `Effect.fnUntraced` |
| — | `application/core/chat/__tests__/testing/chat.test-util.ts:24` | `interruptWhileHeld` (arrow over `Effect.gen`) → `Effect.fnUntraced` |
| — | `application/core/chat/__tests__/services/facade/user-chat-controller.service.test.ts:89` | `record` → `Effect.fnUntraced` |
| — | `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:25` | `hashWithWebCrypto` → `Effect.fnUntraced` |
| — | `apps/web/__tests__/web.layer.test.ts:9` | `serveRoutes` → `Effect.fnUntraced` |
| — | `kernel/llm/__tests__/llm.client.test.ts:69` | `createMessage` → `Effect.fnUntraced` |
| — | `packages/aws/queue/__tests__/queues.test.ts:134` | `read` → `Effect.fnUntraced` |
| — | `packages/aws/queue/__tests__/queues.test.ts:159` | `read` → `Effect.fnUntraced` |
| — | `packages/aws/s3/__e2e__/s3.client.e2e.ts:130` | `put` → `Effect.fnUntraced` |
| — | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:20` | `runAdmin` (arrow over `Effect.gen`) → `Effect.fnUntraced` |
| — | `runtime/__tests__/common/app-env.test.ts:10` | `readWithBun` → `Effect.fnUntraced` |
| — | `scripts/__tests__/stage/deploy-app.command.test.ts:13` | `runCli` → `Effect.fnUntraced` |
| — | `scripts/__tests__/stage/deploy-app.command.test.ts:17` | `runIn` → `Effect.fnUntraced` |
| — | `scripts/__tests__/stage/reset.command.test.ts:18` | `runCli` → `Effect.fnUntraced` |
| — | `scripts/__tests__/stage/start-app.command.test.ts:19` | `runCli` → `Effect.fnUntraced` |
| — | `scripts/__tests__/stage/start-app.command.test.ts:23` | `runIn` → `Effect.fnUntraced` |
| — | `scripts/__tests__/stage/test-e2e.command.test.ts:12` | `runCli` → `Effect.fnUntraced` |
| — | `scripts/__tests__/worktree/create-worktree.command.test.ts:19` | `runCli` → `Effect.fnUntraced` |
| — | `scripts/__tests__/worktree/remove-worktree.command.test.ts:16` | `runCli` → `Effect.fnUntraced` |
| a test's helper is untraced | `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8` | `deleteBucket` → `Effect.fnUntraced` |
| same | `runtime/__tests__/testing/e2e/e2e.test-setup.ts:39` | `rebuildTemplate` → `Effect.fnUntraced` |

## effect-generator-form: 2 places

Tier: form. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| every step feeds the next, no service: a pipe | `packages/aws/queue/message-queue.ts:121-125` | `send`'s generator → a lambda over `encode(message)` with `Effect.flatMap((body) => sendBody(body))` as a further argument before the tap and the annotation |
| a service read at the top, before an early return | `scripts/scripts-confirm.ts:34-35` | `yield* TerminalCapabilities.TerminalCapabilities` before `if (confirmed) return` |

## callback-is-a-lambda: 27 places

Tier: strict: never a function whose optional or rest parameter sits where the combinator passes an extra argument (a silent wrong value); form: every other callback passed by its name, as a partial call or built by a combinator. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| partial call | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:50` | `Effect.map(Arr.map(({ body }) => body))` → `Effect.map((requests) => Arr.map(requests, ({ body }) => body))` |
| partial call | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:51` | same, for `at` |
| partial call | `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:264` | `Arr.map(logs, Arr.take(3))` → `Arr.map(logs, (log) => Arr.take(log, 3))` |
| partial call | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44` | same form, `2` |
| partial call | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:55` | same form, `2` |
| partial call | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:66` | same form, `5` |
| partial call | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:64` | same form, `5` |
| partial call | `packages/aws/queue/__tests__/queue-poll.test.ts:187` | same form, `2` |
| partial call | `packages/aws/queue/__tests__/queue-poll.test.ts:209` | same form, `2` |
| partial call | `packages/aws/queue/__tests__/queues.test.ts:125` | same form, `3` |
| partial call | `packages/aws/queue/__tests__/message-queue.test.ts:50` | `Ref.update(sent, Arr.append([…]))` → `Ref.update(sent, (all) => Arr.append(all, […]))` |
| partial call | `packages/aws/queue/__tests__/message-queue.test.ts:122` | same form |
| partial call | `packages/aws/queue/__tests__/queue-poll.test.ts:65` | same form |
| partial call | `packages/aws/queue/__tests__/queue-poll.test.ts:80` | same form |
| partial call | `packages/aws/queue/__tests__/queue-poll.test.ts:90` | same form |
| partial call | `packages/aws/queue/__tests__/queues.test.ts:184` | same form |
| partial call | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:16` | same form |
| partial call | `scripts/__tests__/testing/cli.test-layer.ts:25` | same form |
| partial call of an own curried function | `packages/aws/queue/queue-poll.ts:144` | `Effect.tap(logRefused('message not hidden', retried))` → `Effect.tap((response) => logRefused('message not hidden', retried, response))`, `logRefused` taking its three arguments at once |
| same | `packages/aws/queue/queue-poll.ts:150` | same change |
| by name | `packages/aws/queue/queue-poll.ts:139` | `Arr.filter(Messages, isFailed)` → `(message) => isFailed(message)` |
| built by a combinator | `packages/aws/queue/queue-poll.ts:140` | `Predicate.not(isFailed)` → `(message) => !isFailed(message)` |
| by name | `application/core/chat/domain/chat/chat-context-tokenizer.ts:37` | `onSome: ChatContextTokenizer.usageTokensSize` → `onSome: (usage) => ChatContextTokenizer.usageTokensSize(usage)` |
| by name | `kernel/data/data-where.ts:43` | `Match.when(Option.isOption, …)` → `Match.when((value) => Option.isOption(value), …)` |
| by name | `kernel/data/data-where.ts:44` | same form, `DateTime.isDateTime` |
| by name | `kernel/data/data-where.ts:45` | same form, `Arr.isArray` |
| by name | `kernel/data/data-where.ts:46` | same form, `isWhereRange` |

## service-key-is-unique-by-its-path: 2 places

Tier: strict: no two keys equal; form: the path's spelling. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `packages/aws/queue/__tests__/queues.test.ts:46` | `'@app-template/packages/aws/queue/Replies'` → `'@app-template/packages/aws/queue/__tests__/Replies'` |
| — | `packages/aws/queue/__tests__/queues.test.ts:51` | `…/queue/Database'` → `…/queue/__tests__/Database'` |

## layers-are-statics-of-their-service: 6 places

Tier: form. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| a library client's layer names its source | `packages/aws/queue/message-queue.ts:97` | `MessageQueue.layerClient` → `layerClientFrom<Source>`, named for the source left once the `setting-read-by-who-knows-it` row of this file lands (the endpoint passed in), not `layerClientFromEnvironment` (cross-check) |
| a test's layer is `<Subject>Test` | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:23` | `layerApiClient(…)` → `layerApiClientTest(…)` |
| same | `packages/aws/queue/__tests__/message-queue.test.ts:47` | `layerSqsSends(…)` → `layerSqsSendsTest(…)` |
| same | `packages/aws/queue/__tests__/queue-poll.test.ts:56` | `layerSqs(…)` → `layerSqsTest(…)` |
| same | `packages/aws/queue/__tests__/queues.test.ts:56` | `RepliesLayer` → `RepliesTest` |
| same | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:24` | `layerSqsDeliveringOnce(…)` → `layerSqsDeliveringOnceTest(…)` |

## operations-grouped-by-meaning: 4 places

Tier: form. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `kernel/config/app-env.ts:27` | `AppEnv.fileName`, read by `runtime/common/app-env.ts:110` and `scripts/scripts-app-env.ts:6` → an exported top-level constant |
| — | `runtime/common/resource-name.ts:3` | `ResourceName.project`, read by `runtime/app.stack.ts:161` and `runtime/app.e2e.stack.ts:25` → an exported top-level constant |
| — | `application/supporting/usage/adapters/llm-price-page.client.ts:92` | `LlmPricePage.url`, read only in `LlmPricePageClient`'s construction (`:133`, inside its `extends` expression) → a top-level constant |
| — | `packages/aws/s3/s3.client.ts:132` | `ObjectDelete.batchSize`, read only in `S3Bucket`'s construction (`:307`, inside its `extends` expression) → a top-level constant |

## static-calls-static-by-class-name: 6 places

Tier: strict: a static written as a method, a `function` or a generator never names `this` (held as a value, it fails at the call and the compiler accepts it); form: a static arrow that names `this`, which keeps `this` bound to the class. Found by: `alignment-effect-typescript.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/adapters/chat-assistant.llm.ts:174` | `Layer.effect(this, this.make(models))` → `Layer.effect(ChatAssistant, ChatAssistant.make(models))` |
| — | `apps/queues/queues.ts:43` | `Layer.succeed(this, urls)` → the class's name |
| — | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:11` | `Layer.effect(this, …)` → `ApiClient` |
| — | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:44` | `Layer.effect(this, …)` → `StrangerApiClient` |
| — | `packages/aws/s3/s3.client.ts:315` | `Layer.effect(this, this.make(options))` → `S3Bucket` |
| — | `packages/db/db-transaction.ts:28` | `Layer.succeed(this, this.of(…))` → `Transaction` |

## test-checks-a-requirement: 3 places

Tier: strict: the cases a limit, an invariant and an interrupt take (a limit at both edges, an invariant by a property, an interrupt inside the shielded span); form: no case of what others guarantee, nor of the code restated. Found by: `alignment-tests.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `packages/aws/s3/s3.client.ts:132 (`batchSize = 1000`)` | `deleteMany` of 1000 keys in one request and of 1001 in two, every key gone; settled here (r4-a W8); `packages/aws/s3` has no unit test folder |
| — | `application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts:19` | `ensureBelow` at the limit's last accepted and first refused value, not 990,000,000; clause unchanged; r4-a F7, unrecorded |
| — | `kernel/llm/__tests__/llm-call.test.ts:90` | the 30 s `retryAfter` bound at 30 s, beside 31 s; clause unchanged; r4-a T3, recorded at `docs/knowledge/roadmap.md:877` |

## backend-behaviour-proven-on-the-backend: 4 places

Tier: strict. Found by: `alignment-tests.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `kernel/data/user/user.table.ts:29` | a user's delete drops its credential rows |
| — | `kernel/data/llm/llm-usage.table.ts:41` | a user's delete is refused while a usage names it |
| — | `kernel/data/chat/run.table.ts:55` | an assistant message's delete drops the Run that names it |
| — | `kernel/data/chat/run.table.ts:80` | a user message's delete drops its Runs |

## case-reads-whole: 44 places

Tier: form. Found by: `alignment-tests.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:90` | untitled and titled chat each inserted and read |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:115` | owner's read, stranger's read |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:244` | delete of an unknown chat, of another user's |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:354` | rename that holds, rename of an unknown chat |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:144` | three reads by three keys |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:165` | read of a chat's first message, of an empty chat |
| — | `application/core/chat/__e2e__/data/run.repository.e2e.ts:80` | owner's read, stranger's read |
| — | `application/core/chat/__e2e__/data/run.repository.e2e.ts:95` | status inside the where, outside it |
| — | `application/core/chat/__e2e__/data/run.repository.e2e.ts:114` | own user message, another's |
| — | `application/core/chat/__e2e__/data/run.repository.e2e.ts:133` | update under the old status, then the update that dies |
| — | `application/core/chat/__tests__/domain/run/run-move.test.ts:92` | `start` and `complete` both checked |
| — | `application/generic/user/__e2e__/data/user.repository.e2e.ts:32` | read by id, read by credential |
| — | `application/generic/user/__e2e__/data/user.repository.e2e.ts:47` | unknown credential, unknown id |
| — | `kernel/data/__e2e__/file/file.repository.e2e.ts:95` | download of a stored id, of a missing one |
| — | `packages/aws/s3/__e2e__/s3.client.e2e.ts:131` | `deleteMany` of three keys, then of none |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:70` | raw GET, then the api client's `list` |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:310` | api client's list, raw wire read |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:362` | rename, then ask (two routes) |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:377` | two routes in one `Effect.forEach`, assertions in a loop |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:413` | message route, Run route |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:456` | Run route and chat route in one `Effect.forEach` |
| — | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:164` | first reply and clock move (setup) with the second reply |
| — | `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:393` | counts read before the act, with the act |
| — | `application/generic/user/__e2e__/data/user.repository.e2e.ts:62` | four inserts with the read |
| — | `application/generic/user/__e2e__/data/user.repository.e2e.ts:110` | insert with the refused insert |
| — | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:47` | insert with the read-back |
| — | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:101` | update with the read-back |
| — | `apps/e2e/api/chat.e2e.ts:48` | ask with its polls and reads |
| — | `apps/e2e/api/chat.e2e.ts:123` | the race's one call with the read of messages |
| — | `apps/e2e/api/chat.e2e.ts:199` | ask with its poll and read |
| — | `apps/e2e/api/chat.e2e.ts:234` | retry with its poll and reads |
| — | `apps/e2e/api/chat.e2e.ts:282` | the race's one call with the SQL read |
| — | `apps/e2e/api/identity.e2e.ts:14` | `recognise` (setup) with `get` |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:97` | inserts with the read |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:108` | inserts with the refused insert |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:158` | inserts with the refused insert |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:171` | insert with the refused insert |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:183` | insert with the refused insert |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:199` | insert with the refused insert |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:211` | insert with the refused insert |
| — | `kernel/data/__e2e__/file/file.repository.e2e.ts:37` | insert with the bucket's head |
| — | `kernel/data/__e2e__/file/file.repository.e2e.ts:128` | delete with the reads |
| — | `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:82` | parent insert with the insert |
| — | `scripts/__tests__/worktree/create-worktree.command.test.ts:81` | first run (setup) with the second |

## assertion-sees-what-it-claims: 34 places

Tier: strict: the comparator sees every field, a failure is compared whole (with the cases above), a log entry by its level with its message; form: how the expected value names its parts. Found by: `alignment-tests.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `apps/api/__tests__/chat/chat.handler.test.ts:120` | `['getOne', where], ['ask', id, text]`; named calls |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:155` | `['getOne', where], ['retry', id]`; named calls |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:342` | `[[where, title]]`; `{ where, title }` |
| — | `application/generic/user/__tests__/services/facade/user-store.service.test.ts:63` | `['insert', …], ['insertCredential', …]`; named calls |
| — | `packages/aws/queue/__tests__/queue-poll.test.ts:240` | `['hide', ['0']], ['delete', …]`; `{ action, ids }` (the recorder already has them) |
| — | `application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:306` | log `['Info', …]`; named log line |
| — | `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:264` | log tuple; named log line |
| — | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44` | log tuple; named log line |
| — | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:55` | log tuple; named log line |
| — | `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:66` | log tuple with ids; named log line |
| — | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:53` | `levels(logs)` tuple; named log line |
| — | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:64` | log tuple with ids; named log line |
| — | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:77` | `levels(logs)` tuple; named log line |
| — | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:100` | `levels(logs)` tuple; named log line |
| — | `kernel/config/__tests__/app-env.test.ts:25` | `[['Info', message]]`; named log line |
| — | `packages/aws/queue/__tests__/message-queue.test.ts:148` | log tuple; named log line |
| — | `packages/aws/queue/__tests__/queue-poll.test.ts:187` | log tuple; named log line |
| — | `packages/aws/queue/__tests__/queue-poll.test.ts:209` | log tuple; named log line |
| — | `packages/aws/queue/__tests__/queue-poll.test.ts:279` | log tuple; named log line |
| — | `packages/aws/queue/__tests__/queues.test.ts:125` | log tuple; named log line |
| — | `packages/aws/queue/__tests__/queues.test.ts:215` | two log tuples; named log lines |
| — | `packages/db/__e2e__/db.client.e2e.ts:35` | expected `[['Debug', 'sql', …]]`; named log line |
| — | `scripts/__tests__/worktree/remove-worktree.command.test.ts:162` | `instanceOf(ChildExitError)`; class and `code` (128) |
| — | `scripts/__tests__/worktree/remove-worktree.command.test.ts:174` | `instanceOf(ConfirmationRequiredError)`; class and `question` |
| — | `scripts/__tests__/worktree/remove-worktree.command.test.ts:128` | `failure._tag`; class and fields, per row of the table |
| — | `scripts/__tests__/worktree/create-worktree.command.test.ts:190` | `failure._tag`; class and `dir` |
| — | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:224` | `error._tag` of `LlmError`; class and `message` (`strictEqual`) |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:283` | wire body `deepInclude({ _tag })`; the encoded error whole |
| — | `application/generic/user/__e2e__/data/user.repository.e2e.ts:87` | `reason._tag` alone; and the unique constraint's name in its cause |
| — | `application/supporting/usage/__tests__/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget.test.ts:52` | `instanceOf(Config.ConfigError)`; and the key of the setting refused |
| — | `application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-limit.test.ts:49` | `instanceOf(Config.ConfigError)`; and the key |
| — | `packages/aws/queue/__tests__/queues.test.ts:140` | `instanceOf(Config.ConfigError)`; and the key |
| — | `packages/aws/queue/__tests__/queues.test.ts:166` | `instanceOf(Config.ConfigError)`; and the key |
| — | `packages/aws/queue/__tests__/message-queue.test.ts:168` | `Schema.isSchemaError(error)`; and the refused path (`chatId`) |

## test-support-lives-with-its-users: 27 places

Tier: form. Found by: `alignment-tests.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts:44` | `runMoves`; one shared helper (also declared at `chat-replier.service.test.ts:124`) |
| — | `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:124` | `runMoves`; the shared one |
| — | `application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts:31` | `withNewest`; one shared fixture variant (also at `chat-messager.service.test.ts:51`) |
| — | `application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:51` | `withNewest`; the shared one |
| — | `application/core/chat/__e2e__/data/chat.repository.e2e.ts:66` | `insertUser`; inline, or one shared parent-row insert with the next four if their statements agree |
| — | `application/core/chat/__e2e__/data/message.repository.e2e.ts:67` | `insertOwnedChats`; as above |
| — | `kernel/data/__e2e__/chat/run.entity.e2e.ts:76` | `insertRun`; inline |
| — | `kernel/data/__e2e__/llm/llm-price.table.e2e.ts:21` | `insertPrice`; inline |
| — | `kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:34` | `insertUsage`; inline |
| — | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts:19` | `readBody`; inline |
| — | `application/core/chat/__tests__/domain/chat/chat-context-tokenizer.test.ts:45` | `splitAt`; inline |
| — | `application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts:117` | `idsOf`; inline |
| — | `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:128` | `lastRunWrite`; inline |
| — | `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:25` | `hashWithWebCrypto`; inline |
| — | `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:159` | `sendBilledTo`; inline |
| — | `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:169` | `billedOf`; inline |
| — | `apps/api/__tests__/chat/chat.handler.test.ts:58` | `getJson`; inline |
| — | `apps/api/__tests__/identity/identity.handler.test.ts:17` | `readUserSecretCookie`; inline |
| — | `apps/e2e/api/chat.e2e.ts:11` | `poll`; inline in each case that polls |
| — | `apps/e2e/api/chat.e2e.ts:18` | `pollSettledRun`; inline |
| — | `apps/e2e/api/chat.e2e.ts:26` | `pollTitledChat`; inline |
| — | `apps/e2e/api/chat.e2e.ts:32` | `isDefectAnswer`; inline |
| — | `apps/e2e/api/chat.e2e.ts:35` | `selectMessages`; inline |
| — | `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:22` | `levels`; goes with §3's named log lines |
| — | `scripts/__tests__/stage/start-app.command.test.ts:35` | `buildRun`; inline |
| — | `scripts/__tests__/worktree/create-worktree.command.test.ts:51` | `renames`; inline |
| — | `scripts/__tests__/worktree/remove-worktree.command.test.ts:59` | `changes`; inline |

## effect-test-comparators: 46 places

Tier: strict: never `assert.deepStrictEqual` on an `Error` itself; form: which comparator each kind of value takes. Found by: `alignment-tests.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| — | `application/core/chat/__tests__/adapters/chat-assistant.llm.test.ts`: lines 143, 301, 338, 382 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/core/chat/__tests__/services/chat/chat-context-builder/chat-context-builder.service.test.ts`: lines 74, 114, 117, 170, 194 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/core/chat/__tests__/services/chat/chat-store.service.test.ts`: lines 84, 113, 142, 159 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/core/chat/__tests__/services/facade/chat-messager/chat-messager.service.test.ts`: lines 152, 177, 236, 400, 441 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts`: lines 310, 329, 361, 581, 582, 633, 759 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/core/chat/__tests__/services/facade/chat-title-generator.service.test.ts`: lines 43, 44, 81, 116 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/generic/user/__tests__/services/facade/user-store.service.test.ts`: lines 30 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts`: lines 70, 71 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/supporting/usage/__tests__/services/llm-price/llm-price-store.service.test.ts`: lines 51, 108, 145 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts`: lines 100, 156 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `kernel/llm/__tests__/llm-call.test.ts`: lines 80, 121, 145, 167, 194 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |
| — | `kernel/llm/__tests__/llm.client.test.ts`: lines 119, 143, 156, 178 | `assertEquals` → `assert.deepStrictEqual` (or `assert.deepInclude` for the fields a case is about); an error takes its own comparator |

## invariant-held-by-the-database: 10 places

Tier: strict. Found by: `alignment-data-deploy-always.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| delete action, restored: every child of a record it belongs to takes its action, whether or not anything deletes the parent today | `kernel/data/chat/chat.table.ts:24-26` (`chats.user_id`, `.references(() => users.id)`) | `.references(() => users.id, { onDelete: 'cascade' })`, with its migration. A chat is no row a past-period total sums, so it dies with its user. By `backend-behaviour-proven-on-the-backend` it gets its case: a user's delete drops their chats. |
| a closed set the write checks; the exception "values allowed must grow without a migration" removed | `kernel/data/llm/llm-price.table.ts:12` (`model: text()`) | a `check` that `model` is one of the models the write accepts (`LlmModel`, `application/supporting/usage/domain/llm-usage/llm-usage.util.ts:9-11`). The list is declared in the table's file, because the data layer imports no model (`kernel/CLAUDE.md:24-26`). |
| same clause | `kernel/data/llm/llm-usage.table.ts:45` (`model: text()`) | the same `check`. It keeps every model a stored usage holds, even after the app stops calling that model, so it is never stricter than the stored rows. |
| same clause; the comment that states the removed exception | `application/supporting/usage/domain/llm-price/llm-price.model.ts:20-23` ("a new model needs no migration") | Rewrite the comment: a new model is a migration of the two checks. The stored field stays `Schema.String`, so a read never refuses a retired model. The usage's comment (`llm-usage.model.ts:35-38`) stays true. |
| a document column: a `check` on each field by its path, the field's type included | `kernel/data/chat/chat.table.ts:29` (`context: jsonb()`) | `check`s, each passing on null: `compacted` is a string, and `headMessageId` is a string of a UUID's form (`MessageId`, `chat.model.ts:25-28`). |
| same clause | `kernel/data/chat/run.table.ts:53` (`failure: jsonb()`) | a `check`, passing on null: `cause` is a string (`run.model.ts:15`). |
| same clause | `kernel/data/chat/run.table.ts:56` (`usage: jsonb()`) | `check`s, passing on null: `model` is a string, and `promptTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens` are integers (`run.model.ts:22-28`). |
| a `check` for each check SQL can state, detailed in this pass | `kernel/data/chat/chat.table.ts:34-37` (`chats_title_check`, trim and non-empty only) | add `char_length(title) <= 120`. The model caps a title at 120 UTF-16 code units (`chat.model.ts:10-16`). `char_length` counts code points, which are never more than UTF-16 units, so the check never refuses a title the model accepts. |
| a check that existed before this pass, unstated in the table | `kernel/data/chat/message.table.ts:20` (`text: text()`, no `check`) | a `check` that the text is not blank, e.g. `btrim(text) <> ''`. The model refuses blank text (`message.model.ts:31-35`). `btrim` trims spaces only, so this check is looser than the model's and never stricter. |
| a sibling of the same parent: a key over the pair | `kernel/data/chat/run.table.ts:55` (`assistantMessageId`, one-column key) | a foreign key over `(assistant_message_id, chat_id)` on `messages (id, chat_id)`, whose target `messages_id_chat_id_unique` exists (`message.table.ts:32`); tier-replay-seen.md F2 (drift, the rule right) |

## stored-record-declared-once: 1 places

Tier: strict. Found by: `alignment-data-deploy-always.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| spelled by effect-model-variants | `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:25-46` (`outcome`, `model`, the four counts, `costNanousd`, `costEstimated`) | each takes `Model.FieldExcept(['update', 'jsonUpdate'])`, because the insert alone sets it; tier-r4-fresh.md T2, verified TRUE; `roadmap.md:1123-1125` |

## repository-question-is-a-where: 6 places

Tier: strict: a record key (a value or a list) or the bound required, so no where matches every row; a single-row relation's order stated; the whole row on insert; form: one method per kind of statement, the one shape every read returns, no filter after the read. Found by: `alignment-data-deploy-always.md`.

| clause | `path:line` | what the code changes to |
|---|---|---|
| catalogue restored: a select-many takes a where with a record key | `application/supporting/usage/data/llm-price.repository.ts:23-24` (`selectMany: () =>`) | `selectMany: (where: LlmPriceEntitySelectWhere) =>`. The where requires `model` as a value or a list. |
| same | `application/supporting/usage/data/llm-price.repository.ts:50-53` | `(where) => db.select().from(llmPrices).where(DbFilter.encode(llmPrices, where))`. |
| same; T3 of the r4 fresh replay, already true under the draft | `application/supporting/usage/data/llm-price.entity.ts:11-14` (`SetRequired<TableFilter<…>, 'model'>`, which admits `{ isNotNull: true }`) | a where whose `model` is a plain value or `{ in: […] }`, as `Keyed` makes a key a plain value (`packages/db/db-filter.ts:16-18`). |
| same | `application/supporting/usage/services/llm-price/llm-price-store.service.ts:72-75` (`list` → `prices.selectMany()`) | the store's read takes a where of the models it reads, handed on as `Where.encode(where)`. Its verb follows the naming rules (a read over a where). |
| same | `application/supporting/usage/services/facade/llm-price-refresher.service.ts:38` (`prices.list()`) | read the stored prices of the models the page listed: a where of `listed`'s models. `LlmPricePolicy.diff` (`llm-price-policy.ts:17-31`) matches a stored row only by a listed model, so it returns the same create and update sets (check file, row 2). |
| same; the tests of the changed signature | `application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts:76-81`; `application/supporting/usage/__tests__/services/facade/llm-price-refresher.service.test.ts:96,119,151`; `application/supporting/usage/__tests__/services/llm-price/llm-price-store.service.test.ts:147` | each passes or asserts the where. The e2e case reads by a list of models, and a stored model left out of the list is not returned. |

## rule-loads-where-it-can-be-broken: 2 places

Tier: strict. Found by: the L6.2 review (`pointers-and-loading`). A pattern with no slash matches at any depth in Claude Code's loader, so `tests/checks.md` (`package.json`, `tsconfig.json`, `tsconfig.base.json`, `biome.json`, `Makefile`) and `principles/comments.md` (`Makefile`) also load on the vendored copies under `repos/` (`git ls-files ':(glob)**/package.json'`: 512 files, 500 under `repos/`). The loader's root anchor is a leading `/`, which the two scripts below cannot read: `git ls-files ':(glob)/package.json'` exits with `fatal: … '/package.json' is outside repository`, and `new Bun.Glob('/package.json').match('package.json')` is `false`. Once both read it, the rule files' root-only patterns take the anchor, and `principles/comments.md` adds `/tsconfig.base.json` and `/*.ts` (`vitest.config.ts`), which no rule file can name today without loading on vendored files.

| clause | `path:line` | what the code changes to |
|---|---|---|
| a scope matches only the project's own folders | `.misc/lint/markdownlint-cli2.mjs:101-105` (`matchesNoFile` passes the filter to `:(glob)` as it is) | a filter that opens with `/` is passed without it, so the unmatched-filter check reads an anchored pattern as git's root-relative glob. |
| same | `.misc/lint/rule-filters.mjs:40-42` (the `:(glob)` list and `Bun.Glob(filter)`) | a filter that opens with `/` is matched without it, so `make review-rules` lists an anchored rule on a root file and not on a nested one. |

## Places under two rules

One change serves both rules unless the note says otherwise.

| `path:line` | rules | note |
|---|---|---|
| `application/core/chat/__e2e__/data/message.repository.e2e.ts:67` | effect-function-form, test-support-lives-with-its-users | The helper is inlined, so its own `Effect.fnUntraced` change goes with it. |
| `application/core/chat/__tests__/testing/chat.test-util.ts:24` | comment-says-why, effect-function-form | Two edits of one declaration, independent. |
| `application/generic/identity/__tests__/services/facade/identity-authenticator.service.test.ts:25` | effect-function-form, test-support-lives-with-its-users | The helper is inlined, so its own `Effect.fnUntraced` change goes with it. |
| `application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts:264` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:44` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:55` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `apps/queues/__tests__/chat/chat-initialized.handler.test.ts:66` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `apps/queues/__tests__/chat/reply-to-message.handler.test.ts:64` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:23` | comment-says-why, layers-are-statics-of-their-service | Two edits of one declaration, independent. |
| `kernel/data/chat/run.table.ts:55` | backend-behaviour-proven-on-the-backend, invariant-held-by-the-database | The key over the pair first, then the case of its delete action. |
| `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8` | comment-says-why, effect-function-form | Two edits of one declaration, independent. |
| `packages/aws/queue/__tests__/queue-poll.test.ts:187` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `packages/aws/queue/__tests__/queue-poll.test.ts:209` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `packages/aws/queue/__tests__/queues.test.ts:125` | assertion-sees-what-it-claims, callback-is-a-lambda | The named log line replaces the tuple, so the `Arr.take` partial call goes with it. |
| `packages/aws/queue/__tests__/testing/queue.test-fake.ts:24` | comment-says-why, layers-are-statics-of-their-service | Two edits of one declaration, independent. |
| `packages/aws/queue/message-queue.ts:97` | layers-are-statics-of-their-service, setting-read-by-who-knows-it | **The two target names pull apart.** `setting-read-by-who-knows-it` makes the composition root pass the emulator's endpoint in, so the client no longer reads it from the environment; the rename the layer rule asks then names that source (for instance `layerClientFromEndpoint(…)`), not `layerClientFromEnvironment` as `alignment-effect-typescript.md` wrote. Do the setting change first, then name the layer for the source it has. |
| `packages/aws/s3/s3.client.ts:132` | operations-grouped-by-meaning, test-checks-a-requirement | The constant moves to the top level and the new limit case reads it; order free. |
| `scripts/worktree/worktree.service.ts:101` | effect-function-form, parameters-readable-at-the-call | `readGit` becomes `Effect.fnUntraced` and takes the tree apart from its rest parameter; one edit. |
