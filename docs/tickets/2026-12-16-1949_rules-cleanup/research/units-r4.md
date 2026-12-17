# Round 4 units: accepted code no earlier round read

Tree: /Users/v/lab/app-template, branch docs/rules-cleanup. Picked by kind and size only.

## 1. Excluded units and their sources

Taken from the unit column of each list's unit table (not from finding text):

- `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/check-code-seen-r1.md` (26 path tokens)
- `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/check-code-seen-r2.md` (26 path tokens)
- `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/check-code-unseen-r1.md` (25 path tokens)
- `/private/tmp/claude-501/-Users-v-lab-app-template/fdc580cc-5787-4dd9-9de2-8a80f7443a2b/scratchpad/audit/check-code-unseen-r2.md` (25 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/check-code-seen-r3.md` (26 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/check-code-unseen-r3.md` (26 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/replay-code.md` (26 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-baseline-seen.md` (26 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-baseline-unseen.md` (26 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-replay-fresh.md` (77 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-replay-seen.md` (26 path tokens)
- `docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-replay-unseen.md` (26 path tokens)
- `/Users/v/lab/app-template/docs/tickets/2026-12-16-1949_rules-cleanup/research/tier-replay-fresh.md` §1 prose (lines 34-79) and §2 table (lines 80-109)

Abbreviated paths (`.../x.ts`) were resolved by unique suffix against `git ls-files`; every token matched exactly one file. Result:      121 distinct files excluded:

- /Users/v/lab/app-template/application/core/chat/__e2e__/data/message.repository.e2e.ts
- /Users/v/lab/app-template/application/core/chat/__e2e__/data/run.repository.e2e.ts
- /Users/v/lab/app-template/application/core/chat/__tests__/domain/run/run-move.test.ts
- /Users/v/lab/app-template/application/core/chat/__tests__/domain/run/run-policy.test.ts
- /Users/v/lab/app-template/application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts
- /Users/v/lab/app-template/application/core/chat/__tests__/services/chat/chat-store.service.test.ts
- /Users/v/lab/app-template/application/core/chat/__tests__/testing/chat.test-layer.ts
- /Users/v/lab/app-template/application/core/chat/data/chat.entity.ts
- /Users/v/lab/app-template/application/core/chat/data/chat.repository.ts
- /Users/v/lab/app-template/application/core/chat/data/message.entity.ts
- /Users/v/lab/app-template/application/core/chat/data/message.repository.ts
- /Users/v/lab/app-template/application/core/chat/data/run.entity.ts
- /Users/v/lab/app-template/application/core/chat/data/run.repository.ts
- /Users/v/lab/app-template/application/core/chat/domain/assistant-reply/assistant-reply.model.ts
- /Users/v/lab/app-template/application/core/chat/domain/chat/chat-policy.ts
- /Users/v/lab/app-template/application/core/chat/domain/chat/chat-state.ts
- /Users/v/lab/app-template/application/core/chat/domain/chat/chat.model.ts
- /Users/v/lab/app-template/application/core/chat/domain/message/message.model.ts
- /Users/v/lab/app-template/application/core/chat/domain/run-limit/run-limit-policy.ts
- /Users/v/lab/app-template/application/core/chat/domain/run-limit/run-limit.model.ts
- /Users/v/lab/app-template/application/core/chat/domain/run/run-move.ts
- /Users/v/lab/app-template/application/core/chat/domain/run/run-policy.ts
- /Users/v/lab/app-template/application/core/chat/domain/run/run-state.ts
- /Users/v/lab/app-template/application/core/chat/domain/run/run.model.ts
- /Users/v/lab/app-template/application/core/chat/index.ts
- /Users/v/lab/app-template/application/core/chat/queues/chat.events.ts
- /Users/v/lab/app-template/application/core/chat/queues/chat.queues.ts
- /Users/v/lab/app-template/application/core/chat/services/chat/chat-aggregator.service.ts
- /Users/v/lab/app-template/application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts
- /Users/v/lab/app-template/application/core/chat/services/chat/chat-store.service.ts
- /Users/v/lab/app-template/application/core/chat/services/facade/chat-messager/chat-messager.service.ts
- /Users/v/lab/app-template/application/core/chat/services/facade/chat-replier.service.ts
- /Users/v/lab/app-template/application/core/chat/services/facade/chat-title-generator.service.ts
- /Users/v/lab/app-template/application/core/chat/services/facade/user-chat-controller.service.ts
- /Users/v/lab/app-template/application/core/chat/services/message/message-store.service.ts
- /Users/v/lab/app-template/application/core/chat/services/run/run-store.service.ts
- /Users/v/lab/app-template/application/generic/identity/domain/identity/identity.model.ts
- /Users/v/lab/app-template/application/generic/identity/services/facade/identity-authenticator.service.ts
- /Users/v/lab/app-template/application/generic/user/__e2e__/data/user.repository.e2e.ts
- /Users/v/lab/app-template/application/generic/user/data/user.repository.ts
- /Users/v/lab/app-template/application/generic/user/domain/user/user.model.ts
- /Users/v/lab/app-template/application/generic/user/services/facade/user-store.service.ts
- /Users/v/lab/app-template/application/supporting/usage/__e2e__/data/llm-price.repository.e2e.ts
- /Users/v/lab/app-template/application/supporting/usage/__tests__/domain/llm-price/llm-price-policy.test.ts
- /Users/v/lab/app-template/application/supporting/usage/__tests__/domain/llm-usage/llm-usage-cost.test.ts
- /Users/v/lab/app-template/application/supporting/usage/__tests__/domain/llm-usage/llm-usage-pricing.test.ts
- /Users/v/lab/app-template/application/supporting/usage/__tests__/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.test.ts
- /Users/v/lab/app-template/application/supporting/usage/__tests__/services/facade/user-llm-usage-limiter.service.test.ts
- /Users/v/lab/app-template/application/supporting/usage/__tests__/services/facade/user-llm-usage-meter.service.test.ts
- /Users/v/lab/app-template/application/supporting/usage/adapters/llm-price-page.client.ts
- /Users/v/lab/app-template/application/supporting/usage/data/llm-price.entity.ts
- /Users/v/lab/app-template/application/supporting/usage/data/llm-price.repository.ts
- /Users/v/lab/app-template/application/supporting/usage/data/llm-usage.entity.ts
- /Users/v/lab/app-template/application/supporting/usage/data/llm-usage.repository.ts
- /Users/v/lab/app-template/application/supporting/usage/domain/llm-price/llm-price-policy.ts
- /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage-limit/llm-usage-limit.model.ts
- /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage-totals/llm-usage-totals-policy.ts
- /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage/llm-usage-cost.ts
- /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage/llm-usage.model.ts
- /Users/v/lab/app-template/application/supporting/usage/services/facade/llm-price-refresher.service.ts
- /Users/v/lab/app-template/application/supporting/usage/services/facade/user-llm-usage-calculator/user-llm-usage-calculator.service.ts
- /Users/v/lab/app-template/application/supporting/usage/services/facade/user-llm-usage-limiter.service.ts
- /Users/v/lab/app-template/application/supporting/usage/services/facade/user-llm-usage-meter.service.ts
- /Users/v/lab/app-template/application/supporting/usage/services/llm-price/llm-price-store.service.ts
- /Users/v/lab/app-template/application/supporting/usage/services/llm-usage/llm-usage-store.service.ts
- /Users/v/lab/app-template/apps/api/__tests__/chat/chat.handler.test.ts
- /Users/v/lab/app-template/apps/api/__tests__/identity/identity.handler.test.ts
- /Users/v/lab/app-template/apps/api/__tests__/testing/api.test-layer.ts
- /Users/v/lab/app-template/apps/api/__tests__/usage/usage.handler.test.ts
- /Users/v/lab/app-template/apps/api/api.layer.ts
- /Users/v/lab/app-template/apps/api/chat/chat.handler.ts
- /Users/v/lab/app-template/apps/api/chat/chat.mapper.ts
- /Users/v/lab/app-template/apps/api/health/health.handler.ts
- /Users/v/lab/app-template/apps/api/identity/identity-middleware.layer.ts
- /Users/v/lab/app-template/apps/api/identity/identity.handler.ts
- /Users/v/lab/app-template/apps/api/request/request-middleware.layer.ts
- /Users/v/lab/app-template/apps/api/usage/usage.handler.ts
- /Users/v/lab/app-template/apps/e2e/api/chat.e2e.ts
- /Users/v/lab/app-template/apps/e2e/api/identity.e2e.ts
- /Users/v/lab/app-template/apps/queues/__tests__/chat/chat-initialized.handler.test.ts
- /Users/v/lab/app-template/apps/queues/__tests__/chat/reply-to-message.handler.test.ts
- /Users/v/lab/app-template/apps/queues/chat/chat-initialized.handler.ts
- /Users/v/lab/app-template/apps/queues/chat/reply-to-message.handler.ts
- /Users/v/lab/app-template/apps/queues/queues.ts
- /Users/v/lab/app-template/apps/rest-api/chat/chat-api.model.ts
- /Users/v/lab/app-template/apps/rest-api/chat/chat.http.ts
- /Users/v/lab/app-template/apps/web/__tests__/health-panel.test.ts
- /Users/v/lab/app-template/apps/web/app/main.ts
- /Users/v/lab/app-template/apps/web/app/web-page.ts
- /Users/v/lab/app-template/apps/web/features/health/health-panel.ts
- /Users/v/lab/app-template/apps/web/server/main.ts
- /Users/v/lab/app-template/apps/web/shared/api.client.ts
- /Users/v/lab/app-template/apps/web/web.layer.ts
- /Users/v/lab/app-template/apps/workers/workers.layer.ts
- /Users/v/lab/app-template/apps/workers/workers.main.ts
- /Users/v/lab/app-template/kernel/data/__e2e__/chat/run.entity.e2e.ts
- /Users/v/lab/app-template/kernel/data/__e2e__/llm/llm-usage.table.e2e.ts
- /Users/v/lab/app-template/kernel/data/chat/chat.table.ts
- /Users/v/lab/app-template/kernel/data/chat/message.table.ts
- /Users/v/lab/app-template/kernel/data/chat/run.table.ts
- /Users/v/lab/app-template/kernel/data/database.client.ts
- /Users/v/lab/app-template/kernel/data/file/file.repository.ts
- /Users/v/lab/app-template/kernel/data/llm/llm-usage.table.ts
- /Users/v/lab/app-template/kernel/llm/llm.client.ts
- /Users/v/lab/app-template/packages/aws/s3/s3.client.ts
- /Users/v/lab/app-template/packages/db/__e2e__/db-transaction.e2e.ts
- /Users/v/lab/app-template/packages/db/db.client.ts
- /Users/v/lab/app-template/packages/schema/schema-row-codec.ts
- /Users/v/lab/app-template/runtime/app.stack.ts
- /Users/v/lab/app-template/runtime/apps/api.app.ts
- /Users/v/lab/app-template/runtime/apps/workers.app.ts
- /Users/v/lab/app-template/runtime/resources/database.resource.ts
- /Users/v/lab/app-template/runtime/templates/sqs-queue.template.ts
- /Users/v/lab/app-template/scripts/__tests__/stage/reset.command.test.ts
- /Users/v/lab/app-template/scripts/__tests__/stage/start-app.command.test.ts
- /Users/v/lab/app-template/scripts/llm-price/refresh-llm-price.command.ts
- /Users/v/lab/app-template/scripts/stage/deploy-app.command.ts
- /Users/v/lab/app-template/scripts/stage/reset.command.ts
- /Users/v/lab/app-template/scripts/stage/stage.service.ts
- /Users/v/lab/app-template/scripts/stage/start-app.command.ts
- /Users/v/lab/app-template/scripts/worktree/create-worktree.command.ts

Also left out of the pool: `apps/web/shared/api.generated.ts` (generated: `Makefile:87` writes it).

## 2. Remainder

Tracked .ts/.tsx outside repos/, docs/, .claude/, node_modules:      351. Excluded:      121. Remainder:      230, 229 without the generated file; 110 of them are 30-250 lines.

Kinds with no unit left: HTTP handler and queue handler (every one in apps/api and apps/queues was used); store and repository classes (all used). The handler slot takes an HTTP contract/middleware declaration (under 30 lines); repository slot takes tables and data helpers.

## List A

| # | absolute path | kind | lines |
|---|---|---|---|
| A1 | /Users/v/lab/app-template/application/supporting/usage/domain/llm-price/llm-price.model.ts | model | 61 |
| A2 | /Users/v/lab/app-template/scripts/stage/stage.model.ts | model | 28 |
| A3 | /Users/v/lab/app-template/scripts/worktree/worktree-policy.ts | policy | 71 |
| A4 | /Users/v/lab/app-template/application/core/chat/domain/chat/chat-context-tokenizer.ts | policy (rule group) | 92 |
| A5 | /Users/v/lab/app-template/kernel/data/data-where.ts | repository/table (where builder) | 63 |
| A6 | /Users/v/lab/app-template/kernel/data/user/user.table.ts | repository/table (table) | 36 |
| A7 | /Users/v/lab/app-template/application/supporting/usage/services/llm-usage-period/llm-usage-period-calculator.service.ts | service (Calculator) | 50 |
| A8 | /Users/v/lab/app-template/scripts/worktree/worktree.service.ts | service (script service) | 224 |
| A9 | /Users/v/lab/app-template/kernel/llm/llm-usage-meter.ts | service (meter) | 43 |
| A10 | /Users/v/lab/app-template/apps/rest-api/identity/identity.middleware.ts | handler slot (HTTP middleware contract; no handler remains) | 20 |
| A11 | /Users/v/lab/app-template/apps/e2e/testing/stand.test-layer.ts | layer/composition (test layer) | 76 |
| A12 | /Users/v/lab/app-template/scripts/main.ts | layer/composition (process entry) | 33 |
| A13 | /Users/v/lab/app-template/application/core/chat/adapters/chat-assistant.llm.ts | client of a backend (LLM adapter) | 175 |
| A14 | /Users/v/lab/app-template/packages/aws/queue/message-queue.ts | client of a backend (SQS) | 165 |
| A15 | /Users/v/lab/app-template/scripts/worktree/remove-worktree.command.ts | script/command | 45 |
| A16 | /Users/v/lab/app-template/scripts/stage/stage-command.ts | script/command (shared command shape) | 69 |
| A17 | /Users/v/lab/app-template/runtime/templates/aurora-database.template.ts | runtime/deploy resource (template) | 166 |
| A18 | /Users/v/lab/app-template/runtime/apps/web.app.ts | runtime/deploy resource (app) | 114 |
| A19 | /Users/v/lab/app-template/apps/web/vite.config.ts | web (build config) | 86 |
| A20 | /Users/v/lab/app-template/apps/web/__tests__/web.layer.test.ts | web (test) | 45 |
| A21 | /Users/v/lab/app-template/application/core/chat/__tests__/services/facade/chat-title-generator.service.test.ts | unit test (service over doubles) | 135 |
| A22 | /Users/v/lab/app-template/kernel/llm/__tests__/llm-call.test.ts | unit test (kernel) | 199 |
| A23 | /Users/v/lab/app-template/application/supporting/usage/__tests__/domain/llm-usage-totals/llm-usage-totals-policy.test.ts | unit test (pure rule) | 74 |
| A24 | /Users/v/lab/app-template/application/supporting/usage/__e2e__/data/llm-usage.repository.e2e.ts | e2e test (repository on a real database) | 218 |
| A25 | /Users/v/lab/app-template/packages/aws/s3/__e2e__/s3.client.e2e.ts | e2e test (client on a real backend) | 178 |

## List B

| # | absolute path | kind | lines |
|---|---|---|---|
| B1 | /Users/v/lab/app-template/scripts/worktree/worktree.model.ts | model | 86 |
| B2 | /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage-totals/llm-usage-totals.model.ts | model | 15 |
| B3 | /Users/v/lab/app-template/application/supporting/usage/domain/llm-usage/llm-usage-pricing.ts | policy (rule group) | 69 |
| B4 | /Users/v/lab/app-template/application/supporting/usage/domain/user-llm-usage/user-llm-usage-state.ts | policy (state group) | 36 |
| B5 | /Users/v/lab/app-template/kernel/data/llm/llm-price.table.ts | repository/table (table) | 32 |
| B6 | /Users/v/lab/app-template/kernel/data/relations.ts | repository/table (relations) | 42 |
| B7 | /Users/v/lab/app-template/application/supporting/usage/services/facade/llm-usage-global-budget-limiter/llm-usage-global-budget-limiter.service.ts | service (Limiter facade) | 44 |
| B8 | /Users/v/lab/app-template/scripts/scripts-program.service.ts | service (script service) | 111 |
| B9 | /Users/v/lab/app-template/kernel/llm/llm-call.ts | service (kernel call wrapper) | 96 |
| B10 | /Users/v/lab/app-template/apps/rest-api/api.http.ts | handler slot (HTTP API contract; no handler remains) | 20 |
| B11 | /Users/v/lab/app-template/apps/rest-api/__tests__/testing/rest-api.test-layer.ts | layer/composition (test layer) | 53 |
| B12 | /Users/v/lab/app-template/packages/db/__tests__/testing/e2e/postgres.test-layer.ts | layer/composition (test layer) | 51 |
| B13 | /Users/v/lab/app-template/packages/aws/queue/queue-poll.ts | client of a backend (SQS poll) | 181 |
| B14 | /Users/v/lab/app-template/scripts/stage/alchemy.client.ts | client of a backend (Alchemy) | 40 |
| B15 | /Users/v/lab/app-template/scripts/worktree/worktree-setup.ts | script/command (step) | 48 |
| B16 | /Users/v/lab/app-template/scripts/scripts-confirm.ts | script/command (prompt) | 41 |
| B17 | /Users/v/lab/app-template/runtime/templates/lambda-worker.template.ts | runtime/deploy resource (template) | 70 |
| B18 | /Users/v/lab/app-template/runtime/common/app-env.ts | runtime/deploy resource (env) | 139 |
| B19 | /Users/v/lab/app-template/packages/ui/ui-api-route.ts | web (UI package) | 15 |
| B20 | /Users/v/lab/app-template/apps/web/__tests__/vite.config.test.ts | web (test) | 91 |
| B21 | /Users/v/lab/app-template/application/core/chat/__tests__/services/chat/chat-context-builder/chat-context-builder.service.test.ts | unit test (service over doubles) | 206 |
| B22 | /Users/v/lab/app-template/packages/aws/queue/__tests__/message-queue.test.ts | unit test (package) | 174 |
| B23 | /Users/v/lab/app-template/scripts/__tests__/worktree/remove-worktree.command.test.ts | unit test (script command) | 209 |
| B24 | /Users/v/lab/app-template/kernel/data/__e2e__/file/file.repository.e2e.ts | e2e test (object-store repository) | 138 |
| B25 | /Users/v/lab/app-template/kernel/data/__e2e__/chat/message.entity.e2e.ts | e2e test (table constraints on a real database) | 58 |

