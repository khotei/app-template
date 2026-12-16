**Answer:** In 11 of the 12 sampled cases, the question, the owner's decision and the evidence commits are right. Case 22 gets its recommendation wrong: the draft had 8 pieces, not 7. Every outcome class holds under the strict rule. The main error is the replayable column. Seven of the 12 say "yes", but at the named parent the brief, the Knowledge section or the code already hand most or all of the answer to an auditor. Six of the seven "accepted" L2 pairs (07, 10, 13, 16, 19, 25) restate decisions the owner had already settled, so they are not real proposals. My estimate is that the table missed about 6–12 pairs, mostly owner "[A:ai] … option A/B" answers whose options were given outside any `[D:ai]`/`[Q:ai]` line.

Paths below are relative to `docs/tickets/2026-11-29-1013_alchemy-move/`, read at the named commit with `git show <commit>:<path>`.

## Per case

**01 (L1, mode 2's api port per tree)**
- Question, recommendation, decision and evidence are right:
  - `[Q:ai]` added in b81ff88cfc ("Proposal: … the tree's `API_PORT` (3020 for N=2) … Take that?").
  - Owner's decision in c22de78911 (body: "local prod runs once per machine").
  - The `[A] Settled otherwise …` line comes in fd35e94e1b.
- Outcome **new-option** is right: the agent only offered a port per tree.
- Replayable: the probe facts the auditor needs (HostPort 3000) are in the Output section of b81ff88cfc itself. The probe code also still exists as commit c273170aba ("L1 Drift repair after a floci restart", 62 files under `probe/`), so the "removed worktree" is not a blocker. I could not find c273170aba on any remote-tracking branch (`git branch -r --contains` printed nothing), so I assume it could be garbage-collected later.
- Leak: weak. `brief.md:124` at 5b6e1a2003 says "One floci per machine … Breaks the owner's worktree rule", which is a hint but not the answer.
- **Hide:** the c22de78911 Knowledge lines, which do not exist yet at the parent. Verdict: partly replayable, low leak.

**04 (L1, e2e stage strategy)**
- Recommendation is right: bd817b7301 says "Proposal: (a), with (c) filed". 06874b952b rewords a different `[Q:ai]`, not this one.
- Decision is right: fd35e94e1b adds "[A] (a), the stage kept up between runs, deployed through Alchemy's test harness". It also adds a Knowledge bullet: `@alchemy.run/test`, `ALCHEMY_TEST_STAGE`, "never the CLI".
- Outcome **amended** is right: the harness, and dropping the CLI, are additions of substance. (c) was filed in Later (lab.md:572 at fd35e94e1b).
- Not a reversal, but challenged later: L5 re-opened it, and the owner kept the stage per tree after a measurement ("a stage per run would take `make test-e2e` from 21 s to about 45-50 s … the stage stays per tree", lab.md:285 at 27154688c3).
- Replayable: partly. The deploy-time figures are inside bd817b7301 itself. At 15119bb711, nothing names the test harness (`git grep '@alchemy.run/test|test harness|ALCHEMY_TEST_STAGE'` found nothing), so the amendment does not leak.

**07 (L2 Shape 2, layer and runtime files)**
- Accepted is correct (no change in 6fe77eb916 or ab48a84b5d).
- **Replayable is wrong: the answer leaks in full.**
  - At a926ec3576, `brief.md:51-60` already lists the exact tree, for example `queue/ queue.resource.ts, queue-sender.layer.ts, queue-consumer.layer.ts`, `api/ api.runtime.ts worker/ worker.runtime.ts`.
  - The Knowledge section at lab.md:65 says the same ("files `<name>.<role>.ts` with the roles `.resource`, `.layer` and `.runtime`").
- This is the agent restating owner decisions, not a proposal. Hide brief.md's layout and that Knowledge bullet, or drop the case.

**10 (L2 Shape 5, `PgClient` over bindings)**
- Accepted is correct. The later reversal is right: L8.125 (eb283805c6) adds `PgClient.layerConfig` and "Alchemy's `PostgresLayer` stays out of host and e2e".
- Replayable: **mostly leaked.**
  - `brief.md:33-34` says each app contract (`QueueSender`, `S3Bucket`, `PgClient`) "gets a `Layer` in `deployment/` built from bindings".
  - `brief.md:98` and lab.md:37 name `RDS.Connect`.
  - Only the choice of `SQL.PostgresLayer` is the agent's own.
- Hide the brief's binding bullet and the Knowledge line at lab.md:56.

**13 (L2 Shape 8, the inits)**
- Accepted is correct.
- Point 8 depends on Q1 (owner's "[A] yes", 6fe77eb916), so the worker half double-counts with L2 Q1.
- Replayable: **mostly leaked.**
  - `brief.md:44-46`: "HTTP server and telemetry: from the runtime (`{ fetch }` …) The api exports its routes … without `HttpRouter.serve`".
  - `brief.md:66`: "`SQS.consumeQueueMessages`".
  - lab.md:36 (L1 Output): "`Command.Dev` processes with binding layers and `consumeQueueMessages`".
- Only `toHttpEffect` is new.

**16 (L2 Shape 11, settings)**
- Accepted is correct.
- Replayable: **leaked in full for `.env`.** lab.md:80 at a926ec3576 already says "a tree's `.env` holds only `WORKTREE_N` and the secrets" (owner, L1.4). `brief.md:40` adds "settings: kernel `Config`, read in the runtime's init". Only "one `ConfigProvider` of the stack's" is new.
- Missing `laterReversed`: L5.31 (994c9eba42, OWNER) adds an optional `STAGE` to each tree's `.env`.

**19 (L2 Shape 14, telemetry)**
- Accepted is correct. The later reversal is right: 4b45942a57 "L5.1 (OWNER) Shape the native AWS move"; at 27154688c3, lab.md:164 says "no `FlociImage`, no `floci-ui` 0.8.0 container, no collector".
- Two different commits carry the round id L5.1 (af15dbd9c2 and 4b45942a57), so the reference should name the commit.
- Replayable: **leaked in full.**
  - `brief.md:59`: `telemetry/ collector.resource.ts, collector.yaml`.
  - `brief.md:70-72`: "collector (contrib …) … a `Docker.Container` locally".
  - lab.md:72: "`-jvm` … `floci-ui` 0.8.0 as a container of its own".
  - lab.md:90: "the collector rewrites them into X-Ray's shape".

**22 (L2 Shape 17, pieces and order)**
- **The recommendation is wrong:** the draft in 114696237c lists 8 pieces (1 Resources … 8 What goes), not 7. "Migrations piece open" is right ("Migrations, by the owner's answer to 13").
- Decision and evidence are right (6fe77eb916):
  - the first piece now starts with `.gitignore` gets `.alchemy/`;
  - piece 2 is "Migrations through the RDS prop";
  - piece 5 uses `platform/host.resource.ts`.
- **Amended** stands under the strict rule. But every change follows from the owner's answers to Q2, Q3 and Q5 (separate pairs), so this is a dependent pair. Mark it, or the same decisions are counted twice.
- Replayable: no leak, but the question means nothing without the draft. The auditor needs points 1–16 of 114696237c.

**25 (L2 Q6, make targets)**
- Accepted is correct: 6fe77eb916 adds "[A] yes, the owner".
- Replayable: **partly leaked.**
  - `brief.md:114`: "Pulumi and MiniStack leave `make up` and `make dev`".
  - lab.md:84: "Both local modes run plain `alchemy dev`: it holds the terminal".
  - `make dev INSPECT=<app>` does not leak.

**28 (L3 Shape 1, fold L3 into L4)**
- Accepted is correct: dc9097b2b7 adds "[A] (a), fold L3 into L4".
- Point 1 and `[Q:ai]` Q1 of 2a69abc8cb are the same decision. If the researcher's "L3 1" `[Q:ai]` is counted as its own case, it is a duplicate.
- Replayable: partly leaked.
  - `.claude/skills/lab/stops.md` question 4 at 42832b55df: "no pass-through and no probe".
  - lab.md:57 at 42832b55df: "MiniStack stays for the e2e until L4".
- Missing `laterReversed`: 37d037f11b's `Decision:` says "the worker in a test reads its queues with a test-only loop, which revises L3 Q1 (a)".

**31 (L4.1 Shape 1, one deploy per run)**
- Recommendation and decision are right (b4268129e7 → 37d037f11b).
- **Amended** is right: the owner kept (a), `globalSetup` through `Core` (37d037f11b's diagram still says "`Core.deploy(E2eStack)`"), but the stage became resources only (`E2eStack`, "one RDS instance").
- The "resources only" half is the same owner move as case 34 (the processes leave the deploy), so the two cases share one decision.
- Replayable: partly leaked toward the owner's answer.
  - `brief.md:104` and lab.md:41 at dc9097b2b7: "A resources-only stack" measured in L1.
  - But Knowledge lab.md:149-152 says "`deploy(Stack)` … in hooks", which points the other way.

**34 (L4.1 Shape 4, journey on deployed processes)**
- **New-option** is right relative to the listed options. Q3's (a)–(c) all keep the deployed worker.
- Replayable: **leaked by the code.** At dc9097b2b7, `apps/e2e/testing/stand.test-layer.ts:55-66` already runs `ApiLayer` and `WorkerProcess` in the test process, with `ChatAssistantTest = Layer.mock(ChatAssistant, …)`. The owner's choice is essentially the status quo, adapted.
- The code cannot be hidden without breaking the replay. Record it as "status quo visible".

## Structural correction

The `[D:ai]` points of L2's Shape include restatements of owner decisions taken before or during L1: brief.md and the Knowledge section at a926ec3576. At least points 2, 11 and 14 (cases 07, 16, 19) restate them in full, and points 5 and 8 (cases 10, 13) mostly. Counting them as "accepted" inflates the accepted share (45 of 71). I recommend a class `restated-owner-decision`, or excluding them.

## Missed pairs (estimate 6–12)

1. **L2.1 "Decisions of decisions.md this draft reverses"** (three reversals proposed in 114696237c). Owner: "[A] Accepted with their costs" (6fe77eb916). No `[D:ai]` marker.
2. **L1.4 worktree identity options.** "[A:ai] … Options weighed: a number per tree (chosen), a hash of the stage, an `Alchemy.Random` in state, a port picked at each run" (c22de78911). Settled by the owner in that commit's `Decision:` paragraph.
3. **L7.25 piece 6, option A** (6d0fa89902; lab.md:857 at 27154688c3): "Owner, 'ok' to option A for piece 6". The options are not in the file. The researcher counts 0 L7 `[D:ai]`, so this is uncounted unless it is one of the chat cases.
4. **L8.16 and L8.22, client bundle.** "'yes' to option A for the client bundle" (906bb6661a); "'ok' to option A … no watcher of ours (B), no move of the client to S3 now (C)" (74f8f19727). Reversed by "replacing option A above: 'we need that watch (dev mode) works same'" (lab.md:1025).
5. **L2.3's two corrections** that "the owner accepted" (ab48a84b5d): `APP_COMPUTE` declared in `deployment/alchemy.run.ts`, and the entry `platform/main.ts`. I assume the agent proposed them in chat; if so, points 7 and 9 have a second pair each.

Also: the six L4.2 `[D:ai]` merged into one case (alchemy-move-47) hide up to 5 pairs. lab.md:923 at 27154688c3 ("the web on `effect/ui` … option 1 of the two probes", over Foldkit) may also be missing, unless it is behind the researcher's "effect/ui" remark. Of the 26 "[A:ai] Owner" lines at 27154688c3, items 3–4 and lab.md:923 have no `[D:ai]`/`[Q:ai]` before them in the file.

## Unverified

- I did not see the researcher's full table, so items 3–5 and lab.md:923 may already be among cases 47–83 or the chat cases 61, 62, 75.
- I did not read the transcript. Where the L7.25 and L8.16 options and the L2.3 corrections came from is my assumption.
- For case 22 I did not check whether the researcher's "7 pieces" counts piece 8 as a docs-only piece.

My only experiment wrote one file to a temp directory I created, <tmp> I have removed it.