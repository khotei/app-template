# Probe P3: is a Run's closed list of statuses defined once?

## Answer
No: the full list (`queued, generating, done, failed`) and its active subset (`queued, generating`) are each written twice, once in the model and once in the table. tsc keeps the full list in step: a divergence in either direction fails `tsc -b` at RunStore's calls. Only a unit test keeps the active subset in step, and the compiler accepts it diverging.

## Evidence
- The two copies:
  - Model: `application/core/chat/domain/run/run.model.ts:11` `RunStatus = Schema.Literals(['queued', 'generating', 'done', 'failed'])`; `:111-114` `activeRunStatuses = ['queued','generating'] as const satisfies ReadonlyArray<RunStatus>`.
  - Table: `kernel/data/chat/run.table.ts:40` `runStatuses = ['queued', 'generating', 'done', 'failed'] as const`, `:42` `pgEnum('run_status', runStatuses)`; `:91` `activeRunStatuses = ['queued', 'generating'] as const`, read by the partial unique index at `:83`.
  - The generated migration: `kernel/data/migrations/20261216142514_init/migration.sql:2,94`.
- Why the model holds a copy: `application/CLAUDE.md` says "It never imports the kernel: a value its table declares too (a limit, an enum's values) the model declares again."
- The other readers derive from the model, so they hold no copies: `chat-state.ts:12` and `run-move.ts:18` use `satisfies Record<RunStatus, …>`, `run-state.ts:8,13,16` use `RunStatus.pick(...)`, and `run-move.test.ts:34` uses `RunStatus.literals`.
- How tsc links the full list: `RowCodec.decodeOne` takes `Codec['Encoded']` (`packages/schema/schema-codec.ts:10-12`), and `RunColumns = createSelectSchema(runs, …)` (`run.table.ts:99-100`). As a result, the table's row type has to fit the model's encoded type, and the model's write rows have to fit `RunColumns`.
- How the active subset is linked: only by `run-store.service.test.ts:73-79` (`assert.sameMembers(activeRunStatuses, indexedRunStatuses)`). Its own comment says "no type compares them".
- Experiment: I copied `application`, `kernel` and `packages` into `scratchpad/audit/tmp-P3`, linked `node_modules`, and ran `node_modules/typescript/bin/tsc -b application/tsconfig.json`.
  - Baseline: 0 errors.
  - A, `'cancelled'` added to the table only: 5 errors, among them `run-store.service.ts(59,55) TS2379 … status: "cancelled"|… not assignable to … "done"|"failed"|"generating"|"queued"`.
  - B, `'cancelled'` added to the model only: 48 errors. The source errors were `chat-state.ts(12)` and `run-move.ts(18)` (TS2741, missing `cancelled`), and `run-store.service.ts(53,58,70,75)`.
  - C, `'done'` added to the table's active list: 0 errors.
  - D, `'generating'` dropped from the model's active list: 0 errors.

## Unverified
- I did not run the test suite on C and D. That the test fails there is inferred from the code at `:78`.
- Out of scope, and not checked whether they are kept in step: `apps/rest-api/openapi.json:1146` and `apps/web/shared/api.generated.ts:20`. Both are generated from the model.
