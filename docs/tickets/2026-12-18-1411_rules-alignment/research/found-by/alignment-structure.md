# Alignment: where the code changes to meet principles-structure.md

Lab `rules-cleanup`, L1 final pass, 2026-12-17. Tree `/Users/v/lab/app-template`, read only. Each
section names the clause the code breaks, the command that found the places and its count. The
scan scripts sit in `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/scan/` (outside the tree; each takes the tree as its argument).
Places another record already lists (the code sweep, the roadmap) are not repeated.

## parameters-readable-at-the-call (strict, outside tests): two positional parameters of one type

Command: `python3 -I scan/positional.py /Users/v/lab/app-template` (non-test `.ts` files; a parameter list followed by `=>` or `{`; interface method signatures are not scanned) → 9 lists, of which 3 stand: `run-store.service.ts:43,67` (`from: Run, to: Run`, the record as read, then the record it becomes) and `worktree-policy.ts:36` (`ensureOutside(tree, here)`, a check of equality whose swap gives the same result). 6 places:

| rule | `path:line` | what the code changes to |
|---|---|---|
| parameters-readable-at-the-call | `application/core/chat/domain/chat/chat-context-policy.ts:7` | `isOverLimit(tokensSize: number, tokensLimit: number)`, a value with its bound: the limit typed apart (a branded count) or passed as `{ tokensLimit }` |
| parameters-readable-at-the-call | `kernel/config/config-stage.ts:58` | `buildHostName(stage: string, domain: string)`: the stage or the domain typed apart, or `buildHostName(stage, { domain })` |
| parameters-readable-at-the-call | `scripts/worktree/worktree-policy.ts:52` | `ensureClean(tree: string, status: string)`, a subject and the value observed of it: `ensureClean(tree, { status })` or a branded status |
| parameters-readable-at-the-call | `scripts/worktree/worktree-setup.ts:16` | `buildStage(app: string, name: string)`, parts joined in order: `buildStage(app, { name })` or a branded app name |
| parameters-readable-at-the-call | `scripts/worktree/worktree.service.ts:49` | `parsePortBase(dotEnv: string, path: string)`: `parsePortBase(dotEnv, { path })` or a branded path |
| parameters-readable-at-the-call | `scripts/worktree/worktree.service.ts:101` | `readGit(tree: string, ...args: ReadonlyArray<string>)`, a rest parameter of the same type: the tree typed apart or taken as `{ tree }` |

## variation-by-a-closed-key-is-a-total-table (strict): a branch on one member of a closed key

Command: `git grep -nE "(===|!==) '[a-z-]+'" -- '*.ts' ':!repos' ':!**/__tests__/**' ':!**/__e2e__/**' ':!*.test.ts' ':!*.e2e.ts' ':!apps/e2e/**'` → 7 lines; `git grep -nE "switch \("` over the same files → 0. Out of scope: `chat-assistant.llm.ts:140` (a find that picks one member's items), `llm-usage.repository.ts:32` (a doc's text), `vite.config.ts:16` (Vite's environment name, an open string), `config-stage.ts:59` (`stage: string`, an open set). 3 places:

| rule | `path:line` | what the code changes to |
|---|---|---|
| variation-by-a-closed-key-is-a-total-table | `scripts/stage/stage.service.ts:90` | `if (mode === 'stack') yield* removeAppEnv` on `AppMode`: a row per mode (`removeAppEnv` or `Effect.void`) in a table checked against `Record<AppMode, …>` |
| variation-by-a-closed-key-is-a-total-table | `kernel/llm/llm-call.ts:12` | `finishReason === 'stop'` on the library's closed `Response.FinishReason`: a table of every reason to whether it finishes the call, checked total |
| variation-by-a-closed-key-is-a-total-table | `apps/web/vite.config.ts:84` | `command === 'serve' ? … : {}` on Vite's `'build' | 'serve'`: an object literal indexed at once by `command` (one place reads it) |

## one-source-per-fact (strict): a copy where a shared part could hold the fact, or a forced copy no test compares

No command counts every copy; these are the places the round-4 replays found, rechecked by the commands in `tier-r4-a-verify.md` (F6: `git grep -n "WEB_PORT\|API_PROXY_URL"`) and `tier-r4-b-verify.md` (F1, F2: `git grep -n 'MAIN_PORT_BASE\|mainPortBase'`; N1: `git grep -n 'flags.ts\|STAGE_NAME' -- 'scripts/__tests__/**'`). 4 places:

| rule | `path:line` | what the code changes to |
|---|---|---|
| one-source-per-fact | `apps/web/vite.config.ts:28,45` | the key names `API_PROXY_URL` and `WEB_PORT`, copies of `AppEnvKey` (`kernel/config/app-env.ts:21-22`) the web cannot import: the two names move to a shared part below the web and the kernel, which both import (as the `/api` route went to `packages/ui/ui-api-route.ts`) |
| one-source-per-fact | `scripts/worktree/worktree-setup.ts:6` | `Str.startsWith('ANTHROPIC_API_KEY=')` restates the key `kernel/config/config.ts:11` reads, which scripts may import: the key name exported once from `kernel/config` and read in both |
| one-source-per-fact | `scripts/worktree/worktree-setup.ts:11` | `mainPortBase = 3000`, a copy of `Makefile:20` `MAIN_PORT_BASE` in another language: a test that reads the `Makefile` value and compares |
| one-source-per-fact | `scripts/worktree/worktree.model.ts:5` | `StageName`'s pattern, a copy of Alchemy's unexported `STAGE_NAME_PATTERN` (`repos/alchemy/packages/alchemy/src/Cli/commands/flags.ts:40`), stricter or looser unseen: a test that compares the two on the same names accepted and refused |

## behaviour-only-as-asked (strict): a default or fallback whose commit names it nowhere

Commands: `git grep -nE "\?\? (0|''|\[\]|false|true)"` and `git grep -nE "catchReason\('PlatformError', 'NotFound'"` over non-test `.ts` files, plus the destructuring default `git grep -nE "const \[[^]]*= ''"` → 3 + 5 + 1; two `NotFound` cases re-type the failure (`stage.service.ts:68`, `worktree.service.ts:134`) and add no behaviour. For each of the 7 left, `git log --format=%h -S'<text>' -- <file> | tail -1` gives the commit that added it, and `git show -s --format=%B <sha> | grep -i <word>` finds no line naming it. Each: the owner's request or a rule names it in the alignment commit's message with what the system loses without it, else it goes.

| rule | `path:line` | what the code changes to |
|---|---|---|
| behaviour-only-as-asked | `scripts/worktree/worktree-policy.ts:31` | `const [, commonDir = ''] = dirs` (added in `341ef8c23a`): the absent second line spelled as an absence and refused, or the default stated as asked |
| behaviour-only-as-asked | `scripts/worktree/worktree.service.ts:143` | a `.env` not found read as `''` (`341ef8c23a`): stated as asked, or the absence typed |
| behaviour-only-as-asked | `scripts/worktree/worktree.service.ts:185` | a missing Alchemy file read as no image pin (`341ef8c23a`): stated as asked, or the absence a failure |
| behaviour-only-as-asked | `scripts/stage/stage.service.ts:86` | removing an absent `app.env` succeeds (`341ef8c23a`): stated as asked (an idempotent remove), or removed |
| behaviour-only-as-asked | `packages/aws/queue/queue-poll.ts:111` | `VisibilityTimeout ?? 0` (`573ea67eb6`): stated as asked, or a missing attribute a failure |
| behaviour-only-as-asked | `kernel/llm/llm.client.ts:93` | `cache_read_input_tokens ?? 0` (`e059c1c526`): stated as asked (the provider's `null` read as no cached tokens), or decoded by a schema that says so |
| behaviour-only-as-asked | `kernel/llm/llm.client.ts:94` | `cache_creation_input_tokens ?? 0` (`e059c1c526`): as the line above |

## setting-read-by-who-knows-it (strict): a stack's address read from the environment inside a client

Command: `git grep -n "SQSService.layer\|S3Service.layer" -- '*.ts' ':!repos'` → 3; the two test layers pass their options (`packages/aws/__tests__/testing/e2e/aws.test-layer.ts:23,29`). 1 place:

| rule | `path:line` | what the code changes to |
|---|---|---|
| setting-read-by-who-knows-it | `packages/aws/queue/message-queue.ts:97` | `SQSService.layer({ useQueueUrlAsEndpoint: false })` reads the emulator's address from the environment (its doc, `:91-92`; `apps/api/api.layer.ts:70-75`): the endpoint passed in by the composition root from the stack's settings, credentials and region left to the host |

## comment-says-why (form): a note of several lines written as `//` lines

Command: `python3 -I scan/comments.py /Users/v/lab/app-template form` (own `.ts` files, `repos/` aside; a run of two or more `//` lines that opens with no directive) → 9 runs (`apps/workers/workers.layer.ts:29` holds two notes, :29 and :35). Each becomes a `/* … */` block in a body, or a `/** … */` doc on the declaration it sits on:

| rule | `path:line` | what the code changes to |
|---|---|---|
| comment-says-why | `apps/workers/workers.layer.ts:29` | 11 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `kernel/llm/llm.client.ts:21` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `packages/aws/queue/queues.ts:221` | 2 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `packages/aws/queue/queues.ts:289` | 2 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `runtime/__tests__/testing/e2e/e2e.test-setup.ts:29` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `runtime/app.stack.ts:132` | 2 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `runtime/apps/api.app.ts:64` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `runtime/apps/web.app.ts:63` | 3 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |
| comment-says-why | `runtime/apps/web.app.ts:98` | 5 `//` lines → one `/* … */` block (a `/** … */` doc where it sits on a declaration) |

## comment-says-why (form): a test-support export whose doc names no role

Command: `python3 -I scan/comments.py /Users/v/lab/app-template role` (the 33 files `*.test-fixture.ts`, `*.test-util.ts`, `*.test-fake.ts`, `*.test-layer.ts`; an export with a `/** … */` doc above it; a role named when the doc holds one of mock, fake, fixture, util, helper, double, stub, recorder, spy) → 22 name a role, 54 do not. Each doc names its role and what it stands in for or builds:

| rule | `path:line` | what the code changes to |
|---|---|---|
| comment-says-why | `application/core/chat/__tests__/testing/chat-assistant.test-fake.ts:15` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:13` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:20` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat-queue.test-fake.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:32` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:35` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:50` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:61` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:72` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:82` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:85` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-fixture.ts:94` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-layer.ts:31` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-layer.ts:60` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-util.ts:7` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `application/core/chat/__tests__/testing/chat.test-util.ts:24` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/api/__tests__/testing/api.test-layer.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/api/__tests__/testing/api.test-layer.ts:60` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/api/__tests__/testing/api.test-layer.ts:65` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/api/__tests__/testing/api.test-layer.ts:70` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/e2e/testing/stand.test-layer.ts:14` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/e2e/testing/stand.test-layer.ts:73` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:8` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/rest-api/__tests__/testing/rest-api.test-layer.ts:40` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/web/__tests__/testing/fetch.test-fake.ts:6` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `apps/workers/__tests__/testing/workers.test-layer.ts:15` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `kernel/data/__tests__/testing/e2e/database.test-layer.ts:11` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/aws.test-layer.ts:23` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/aws.test-layer.ts:28` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/aws.test-util.ts:2` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/aws.test-util.ts:5` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/bucket.test-layer.ts:13` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:8` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/__tests__/testing/e2e/queue.test-util.ts:10` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:8` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:14` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/aws/queue/__tests__/testing/queue.test-fake.ts:24` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:12` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/db/__tests__/testing/e2e/postgres.test-layer.ts:37` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/db/__tests__/testing/e2e/sql-error.test-util.ts:7` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/testing/clock.test-fixture.ts:4` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/testing/log.test-fake.ts:4` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/testing/log.test-fake.ts:11` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/testing/png.test-fixture.ts:2` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/testing/schema.test-util.ts:15` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `packages/testing/schema.test-util.ts:26` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/cli.test-layer.ts:7` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/cli.test-layer.ts:10` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/cli.test-layer.ts:17` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/cli.test-layer.ts:21` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/spawner.test-fake.ts:10` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/terminal.test-fake.ts:12` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |
| comment-says-why | `scripts/__tests__/testing/terminal.test-fake.ts:39` | its doc names its role (a fake, a stub, a recorder, a fixture, a helper) and what it stands in for or builds |

## comment-says-why (form): a doc longer than one sentence and a why paragraph

Command: `python3 -I scan/docs.py /Users/v/lab/app-template` (own `.ts` files; a `/** … */` whose first paragraph holds more than one sentence, or that holds more than two paragraphs, workaround and `@` tag paragraphs aside; a sentence ends at `.`, `!` or `?` before a capital, a backtick or the end, so a heuristic) → 73. Each becomes one sentence that stands alone and, where the reason is not plain, a second paragraph that says why; what the name, the types or a rule already say goes:

| rule | `path:line` | what the code changes to |
|---|---|---|
| comment-says-why | `application/core/chat/data/message.entity.ts:7` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/data/run.entity.ts:8` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/assistant-reply/assistant-reply.model.ts:6` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/chat/chat-context-tokenizer.ts:7` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/chat/chat-context-tokenizer.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/chat/chat-context-tokenizer.ts:41` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/chat/chat-context-tokenizer.ts:75` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/message/message.model.ts:45` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/message/message.util.ts:18` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/domain/run/run.model.ts:77` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts:32` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/services/chat/chat-store.service.ts:11` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/services/facade/chat-replier.service.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/core/chat/services/facade/chat-replier.service.ts:46` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/supporting/usage/data/llm-price.entity.ts:8` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/supporting/usage/domain/llm-usage/llm-usage.model.ts:15` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `application/supporting/usage/services/facade/user-llm-usage-meter.service.ts:20` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/api/__tests__/testing/api.test-layer.ts:39` | 2 sentences in its first paragraph, 2 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/api/api.layer.ts:51` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/api/api.layer.ts:53` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/api/api.layer.ts:70` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/api/api.main.ts:9` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/e2e/testing/stand.test-layer.ts:33` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/queues/queues.ts:15` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/rest-api/usage/usage-api.model.ts:9` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/web/__tests__/testing/fetch.test-fake.ts:1` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/web/vite.config.ts:21` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/workers/workers.layer.ts:16` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/workers/workers.layer.ts:21` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/workers/workers.layer.ts:56` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `apps/workers/workers.main.ts:10` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/config/app-env.ts:3` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/config/app-env.ts:32` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/config/app-env.ts:46` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/config/config-stage.ts:36` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/data/database.client.ts:49` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/data/file/file.repository.ts:38` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/llm/llm-call.ts:86` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/llm/llm-request-usage.ts:22` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/llm/llm.client.ts:69` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `kernel/llm/llm.model.ts:6` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/__tests__/testing/e2e/bucket.test-layer.ts:8` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/__tests__/testing/e2e/bucket.test-util.ts:4` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/__e2e__/queue-poll.e2e.ts:10` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/message-queue.ts:62` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/message-queue.ts:70` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/message-queue.ts:132` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/queue-poll.ts:67` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/queue-poll.ts:90` | 4 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/queues.ts:141` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/queues.ts:194` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/aws/queue/queues.ts:280` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/db/db-filter.ts:21` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/schema/schema-row-codec.ts:36` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/schema/schema-row-codec.ts:53` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/schema/schema-row-codec.ts:68` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `packages/schema/schema-row-codec.ts:85` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/app.e2e.stack.ts:20` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/app.stack.ts:72` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/app.stack.ts:154` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/apps/api.app.ts:58` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/apps/web.app.ts:19` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/apps/web.app.ts:41` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/apps/web.app.ts:80` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/common/app-env.ts:90` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/templates/aurora-database.template.ts:72` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `runtime/templates/lambda-worker.template.ts:36` | 3 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `scripts/scripts-program.service.ts:40` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `scripts/stage/alchemy.client.ts:10` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `scripts/stage/stage-command.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `scripts/stage/stage.service.ts:34` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `scripts/stage/stage.service.ts:78` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |
| comment-says-why | `scripts/worktree/worktree-state.ts:27` | 2 sentences in its first paragraph, 1 paragraphs → one sentence, then at most one why paragraph |

## Counts

| rule | places |
|---|---|
| parameters-readable-at-the-call | 6 |
| variation-by-a-closed-key-is-a-total-table | 3 |
| one-source-per-fact | 4 |
| behaviour-only-as-asked | 7 |
| setting-read-by-who-knows-it | 1 |
| comment-says-why (note form) | 9 |
| comment-says-why (test-support role) | 54 |
| comment-says-why (doc length) | 73 |
| **total** | **157** |
