# Alchemy move

Flow: lab · Worktree: /Users/v/lab/app-template/.claude/worktrees/alchemy-move (N=1)

## Intent

The owner's words of 2026-11-29, quoted until the owner writes this section; the settled shape is
in [brief.md](brief.md):

> local will work as expected. we run our apps as simple run processes, which interacts with
> alchemy. local prod. we run on fully alchemy. like prod.
>
> everything should be binded together inside deployment in effect way. services, infra should
> be binded in alchemy way.
>
> just simple cloudwatch which will work on local (like we do with grafana today) and production.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Answer the brief's L1 questions by runs: mode 1 host (A or B), RDS in floci, ECS on Bun in floci, the bundle, collector → floci, a resources-only stack's deploy and destroy, two stages on one floci, mode 2's command · visible: the step's Output table, each row a command and its output | minimal | learn | todo |
| L2 | The resources and mode 1 on Alchemy; Pulumi and MiniStack leave `make up` and `make dev` · visible: `make dev`, a message gets its reply, its trace and logs in local CloudWatch | minimal | build | todo |
| L3 | The worker reads its queues through `SQSQueueEventSource`; `POST /events` goes · visible: the e2e journey message → reply | minimal | build | todo |
| L4 | The e2e on Alchemy; testcontainers go · visible: `make test-e2e` in two worktrees at once | minimal | build | todo |
| L5 | Mode 2: the api and the worker as ECS services in floci, a smoke suite outside `make check` · visible: `make local-prod`, then the smoke suite | minimal | build | todo |
| L6 | The whole feature played from one script; docs, rules and the decisions it crossed · visible: the script, `make check` | minimal | build | todo |
| L7 | Later: the items of the open list the owner picks | hard | build | todo |

L1's Output may redraw L2–L6.

## L1 — Answer the move's open questions by runs

Reference: [brief.md › L1](brief.md#l1-learn-in-a-throwaway-worktree-alchemy-move-l1-probe-its-own-n),
[research/](research/) · Budget: the probes live in their own worktree and never reach this branch

### Shape

The owner's: the questions and their order are the brief's L1 list.

### Notes

[N:ai] The owner leans to variant A for mode 1 (2026-11-29). Variant A is the Custom Runtime
pattern applied to a host process, on public surfaces: `createHostRuntimeContext` from
`alchemy/Runtime/Process` (the guide's own reference, `website/src/content/docs/infrastructure-as-effects/custom-runtime.mdx:27,137`),
`stackFromEnv` and `runProcess` from `alchemy/Runtime/Bootstrap` (an explicit package export,
`repos/alchemy/packages/alchemy/package.json:43`; `Runtime/Bootstrap.ts:64,97`), and the
`__ALCHEMY_RUNTIME__` define the guide names (`custom-runtime.mdx:268-272`). No platform in
the vendored tree runs a host process with a runtime context: every `Platform(...)` is a cloud
or container host (`git grep 'Platform("' packages/*/src`); `Command.Dev` gives none on purpose
(`packages/integration-tests/test/AWS/LocalDataPlane.test.ts:9-30`).

### Output

## Knowledge

Settled by the owner on 2026-11-29, before the lab started (each with its reason in
[brief.md](brief.md)):

- **Hosting v1** is `AWS.ECS.Service` with `main` on `oven/bun:1`, pinned by digest; Lambda on
  Bun is out of v1 (see Later).
- **Everything of Alchemy lives in `deployment/`, bound the Alchemy way:** resources as values, a
  `Layer` per app contract built from bindings (`QueueSender`, `S3Bucket`, `PgClient`), runtimes
  that provide them; the apps import no Alchemy.
- **What reaches the apps how:** resources through those layers; settings through kernel
  `Config` read in a runtime's init; secrets through the ECS Service `secrets` prop; the HTTP
  server and telemetry from the runtime. The api exports its routes without `HttpRouter.serve`,
  the worker its queue handlers.
- **`deployment/` may import `apps/api` and `apps/worker`;** the apps never import `deployment`.
  The import guard, `.claude/rules/modules.md` and `decisions.md` change in the commit that adds
  the first such import.
- **Layout of `deployment/`:** folders by concern (`queue/`, `s3/`, `postgres/`, `telemetry/`,
  `platform/`, `api/`, `worker/`, `web/`), files `<name>.<role>.ts` with the roles `.resource`,
  `.layer` and `.runtime`; `alchemy.run.ts` is the composition root only. `naming.md` and
  `architecture.md › Where things live` change in the commit that adds the first files.
- **Telemetry:** no Grafana; CloudWatch locally and in prod through an OTel collector; no alarms,
  dashboards or metrics goods.
- **Local traces** run on `ghcr.io/alchemy-run/floci:2.4.0-alchemy.6-jvm` through
  `ALCHEMY_FLOCI_IMAGE` and on `floci-ui` 0.8.0 as a container of its own, until a regular image
  serves them (see Later): the pinned `2.4.0-alchemy.3` has no X-Ray, the native `alchemy.6`
  answers X-Ray with 500, and `alchemy dev` starts `floci-ui` 0.7.0, which shows no traces.

## Later

- Lambda on Bun: an upstream issue for a Bun runtime for `main` Lambdas; an image Lambda gets no
  typed bindings — `repos/alchemy/packages/aws/src/Lambda/Function.ts:420,450-472` — open
- One floci per worktree (port and container name per stack or stage): an upstream PR; until
  then the trees share one floci — `repos/alchemy/packages/aws/src/Local/FlociServices.ts:60` — open
- floci's state lost on a Docker restart: a comment on Alchemy issue 2724 with our case —
  `repos/alchemy/packages/aws/src/Local/Floci.ts` — open
- The local CloudWatch images: on each Alchemy or floci release, check whether the floci image
  Alchemy pins serves X-Ray and its `floci-ui` shows traces; then drop the `-jvm` override and the
  separate `floci-ui` container — `repos/alchemy/packages/aws/src/Local/Floci.ts:47`,
  `FlociServices.ts:60` — open
- CloudWatch alarms, dashboards and app metrics — dropped: the owner, 2026-11-29
