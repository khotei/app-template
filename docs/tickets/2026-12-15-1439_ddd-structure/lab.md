# DDD structure

Flow: lab · Base: ab3ce199fc (`feat/spend-limits`, whose L5 waits for this lab)

## Intent

The owner, quoted:

- "Split application and apps by
  https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/#types-of-subdomains
  … core is top level and could use subdomian and common, but not otherwise."
- "Read meanings of these services and add suffex, like Chat is more live store … Reade them as
  SOLID/GRASP and give them name."; "no, we could remove facade naming, just service and put them
  directly on top level services without put inside subfolder of services"
- "Store занято. Lets change it." → yes; UserChat, UserMessage, UserRun joined → "ok, lets it be
  for now"; http-api in `apps/api/http-api` → "ok, lets it be for now"; identity → "generic".
- "we should care to update our design/architectrue rules to reflect these changes and
  principles, so agent will care audit apply automatically"
- "do current change of design/architecture and then l5"
- "And add reorganise api in away how application modules do, think how join http-api with api
  in DDD way with high cohesion and low coupuling."

No-gos: no behaviour change (the wire, the stores' rows and the queues' messages stay as they
are); `apps/` is not split by tier; history in `docs/tickets/` is not rewritten.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | The word Store freed: the glossary's Postgres-or-bucket meaning becomes Database and Bucket · visible: `git grep -wi store -- docs/knowledge .claude` names only the new meaning | minimal | build | done |
| L2 | The api by module: each module's contract group, wire shapes, handler and mapper in one folder `apps/api/<module>/`, the contract held free of handlers by a guard · visible: `make api-snapshot` writes the same `openapi.json` | minimal | build | todo |
| L3 | Services named by their role (`<Model>Store`, `ChatAggregator`, …), the facades joined into `UserChatController`, the rules that name a new unit · visible: `make check`; a blind agent names a new unit by the rules | minimal | build | todo |
| L4 | Modules under `core/` and `generic/`, nothing outside core imports it · visible: a probe import from `generic/` into chat is refused | minimal | build | todo |
| L5 | usage's services and domain in per-model folders; the allowance in `domain/` · visible: `make check` | minimal | build | todo |
| L6 | chat's services and domain in per-model folders; the context limit in `domain/` · visible: `make check` | minimal | build | todo |

Each step carries the rules, decisions and guards it changes, drafted in the session's
`structure-rules-draft.md` and moved into its step's Shape.

## L1 — The word Store freed

### Output

"store" names no backend in a rule, a decision, a knowledge doc, a Biome message, a code comment
or a test double: Postgres is the Database (where every table's records live), S3's bucket the
Bucket, and Store is a module's service over one model's records (the glossary's Store and
Domain service point at each other; the classes keep `<Model>Service` until L3 renames them).
Visible: `git grep -nwiE 'stores?' -- docs/knowledge .claude .misc` lists only the verb,
Alchemy's state store, SSM Parameter Store and the new meaning.

## Knowledge

Settled by the owner on 2026-12-15:

- Tiers by the guide's subdomain types: `application/core/chat`; `application/generic/{usage,user,identity}`;
  no `supporting/` until a module fits it. Nothing outside `core/` imports a core module. Import
  specifiers carry no tier (`@app-template/application/chat`).
- Store: a module's service over one model's records. The place records live outside the process
  is the Database (Postgres) or the Bucket (S3).
- Names, class = file in PascalCase, `<kebab>.service.ts`: `<Model>Store` for each model's records;
  `ChatAggregator`, `ChatAskDispatcher`, `ChatContextBuilder`, `ChatReplier`, `ChatTitleGenerator`,
  `LlmUsagePeriodCalculator`, `LlmPriceRefresher`, `UserLlmUsageLimiter`, `IdentityAuthenticator`;
  `UserLlmUsageMeter` unchanged. The word facade goes; `index.ts` stays the module's entry.
- `UserChatController`: the owner's reads and acts on the chat aggregate, one service in place of
  three.
- `services/` holds at its root only what the entry exports; the rest sits in a folder named for
  the model its name starts with; `domain/` likewise. A value a process sets lives in `domain/`.
- The API contract moves into `apps/api`, each group beside its handler; the web keeps its client
  generated from `openapi.json`. The tree: `apps/api/{api.http.ts, api.layer.ts, api.main.ts}`;
  `apps/api/<module>/` holds `<module>.http.ts`, `<module>-api.model.ts`, `<module>.handler.ts`,
  `<module>.mapper.ts` and, for a middleware, `<module>.middleware.ts` with
  `<module>-middleware.layer.ts`; `apps/api/request/` holds the api-wide `SchemaErrors`. Guards:
  a contract file imports only `effect` and the modules' model entries; a module's folder imports
  its own application module, the root `api.http.ts` and identity's middleware (the caller), and
  no other folder.

## Later

- The worker's queue handlers by the same module shape as the api — apps/worker/queues/ — open
- A rule id that names a repository a G9 guard would hold: a repository import only in
  `*-store.service.ts` (proposed, not asked) — structure-rules-draft G9 — open
- The scripts' `ProgramService`, `StageService`, `WorktreeService` under the same naming rule — scripts/ — open
