# Values written out in several places: the review the owner asked for

Asked in part 453 of `request.md`, after `EntityOrder.newestFirst`: three `reviewer`s by area and a
second reader each (`opus medium`), six agents, 1,641,037 tokens, over the tree at `d804544df4`. Each
line as it came. Nothing is changed on this file.

**44 places from 3 of 3 areas; after the second reader: 13 to unify, 21 leave, 10 unsure, 0 refuted**

## The areas

- application: Application/ holds few real copies. Its orders, active statuses, title length,
  context limit, secret size and queue names each already have one definition that every reader
  uses, and the kernel's copies of the statuses and authors are compared by a test. I found no two
  copies in application/ that already give a wrong result. The only pair that differs is the token
  counts of RunUsage (Int in the kernel, Natural in the domain), which application/CLAUDE.md allows.
  The closest cases to EntityOrder are the field modifier Model.FieldExcept(['update',
  'jsonUpdate']), written 18 times beside the existing SchemaField.Never; the three limits on an
  ask, written in six lists; and maxReceiveCount: 3, written twice in one file. The largest repeated
  code is the body of insert in six repositories and the update dispatch in three; the lab already
  lists both as waiting for the owner. The refused-send recovery, written twice, is the owner's own
  choice (L2.65) and stays. Every harm is from reading the code: I ran no test and no probe.

- kernel-packages: kernel/ and packages/ hold few real copies: every row order in the source reads
  EntityOrder, the closed lists have one definition per layer with a test or tsc comparing them, and
  most numbers are written once. I found no copy that causes a wrong result today. Two pairs already
  differ in text: the token counts of RunUsage (Schema.Int in the table, Schema.Natural in the
  model) and the advice given when .alchemy/app.env is missing; neither gives a wrong answer in a
  normal run. The clear unify items are small: the .alchemy/app.env path (K1) and the test epoch
  (K2). Four need the owner's pick. The largest is Model.FieldExcept(['update', 'jsonUpdate']),
  written 18 times in the models, because the rule effect-model-variants tells authors to write it
  inline, so a shared name such as SchemaField.InsertOnly means editing that rule. No test or gate
  was run; every harm marked "read" comes from reading the code.

- apps-runtime-scripts: apps/, runtime/ and scripts/ hold few such copies. Statuses, queue names,
  setting keys, the /api route, model ids, the api's deadline and the tables by stage kind already
  have one name each, and no read there writes an order by hand. No production value already differs
  between two copies; the only copies that differ are e2e test timeouts (P1). The copies worth
  naming once are: the env file's path, which no test ties to appEnvFileName (P2); the list of an
  ask's limit refusals, written six times (P3); the Postgres major version, written twice in one
  template (P4); the default APP_MODE (P5); floci's endpoint (P6); and one e2e URL helper written
  twice (P7). Four more need the owner's view (P8 to P11), and the remaining repeats should stay as
  they are (P12 to P18). All evidence is from reading and git; I ran no test.

## To unify

- A1 [application] Model.FieldExcept(['update', 'jsonUpdate']): a column only the insert sets, so no
  update writes it — places: application/core/chat/domain/chat/chat.model.ts:51;
  application/core/chat/domain/message/message.model.ts:22;
  application/core/chat/domain/message/message.model.ts:33;
  application/core/chat/domain/run/run.model.ts:78;
  application/core/chat/domain/run/run.model.ts:83;
  application/core/chat/domain/run/run.model.ts:84;
  application/supporting/usage/domain/llm-price/llm-price.model.ts:25;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:21;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:22;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:23;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:24;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:28;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:33;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:43;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:44;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:45;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:46;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:47 — shared name: none for this
  modifier; its home exists: SchemaField at packages/schema/schema-field.ts:4, whose one static
  Never is used at application/core/chat/domain/run/run.model.ts:94, :96, :98 — trunk — harm (read):
  A copy that names only 'update' leaves the field in the jsonUpdate variant, and one that names
  only 'jsonUpdate' lets a repository's update rewrite an owner or a cost. Both compile. No
  production code reads jsonUpdate today, so only the 'update' half protects anything now. — change:
  Add one static to SchemaField, e.g. `static readonly insertOnly = Model.FieldExcept(['update',
  'jsonUpdate'])` (the name is the owner's), and pipe the 18 fields through it. It touches four
  model files, schema-field.ts and its test. The rule .claude/rules/data/models.md:69 and :102
  prescribes the hand-written form, so its text changes with the code. Whether the static keeps the
  generic type of each field was not compiled. — finder: unify; second reader: corrected → unify:
  The 18 places are real, the trunk's, and one fact (set at the insert, never by an update).
  SchemaField is importable from each model file, since domain/ may import
  @app-template/packages/schema. The change should keep each field's type: FieldExcept takes the
  keys and returns a generic function of the schema
  (repos/effect/packages/effect/src/schema/VariantSchema.ts:454-458), and a static holds that
  function. Read, not compiled. The correction: .claude/rules/data/models.md:69-70 does more than
  show the form. Its Requirement says 'written inline', in a rule of Tier strict, and its example at
  :102 repeats it. So today's code obeys the rule, and the change is a rule change that needs the
  owner's word, not a cleanup. It also touches the never-filled field's line at
  application/CLAUDE.md:79-80 if the new static is named there. Only
  packages/schema/__tests__/schema-field.test.ts reads jsonUpdate, as the first reader said of
  production code. It is still the closest match to EntityOrder in this area.

- A2 [application] The three limits on an ask: LlmUsageLimitReachedError,
  LlmUsageGlobalBudgetReachedError, RunLimitReachedError — places:
  application/core/chat/controllers/user-chat-controller.ts:42;
  application/core/chat/services/run-limiter.ts:24;
  application/core/chat/use-cases/ask-message.use-case.ts:43;
  application/core/chat/use-cases/retry-message.use-case.ts:37; apps/rest-api/chat/chat.http.ts:53;
  apps/rest-api/chat/chat.http.ts:68 — shared name: AskLimitError at
  application/core/chat/controllers/user-chat-controller.ts:42, unexported, used only by that file's
  askMessage and retryMessage — both — harm (guessed): A fourth limit needs six edits. I expect the
  type checker to refuse a missed one, since each service declares its errors and each handler is
  typed by its endpoint, so the cost is the edits and not a wrong answer. I did not compile this. —
  change: Move the type AskLimitError to chat's domain/run-limit/run-limit.model.ts, which may
  import another module's model entry, and use it in run-limiter.ts and the two use cases. In
  chat.http.ts name the list once above the group, as chatPath is at :24, and spread it in the two
  endpoints. It touches five application files and chat.http.ts. — finder: unify; second reader:
  confirmed → unify: All six places write the same three errors. AskLimitError
  (user-chat-controller.ts:42) is unexported, and the three files inside the module cannot take it
  from a controller, which is outward of them, so it has to move.
  domain/run-limit/run-limit.model.ts is an allowed home: domain/ may import another module's model
  entry, and it already imports user's. A type cannot serve chat.http.ts:53-55 and :68-70, which
  need a list of classes, so two definitions remain after the change: the type and the http list.
  The two http lists are the trunk's and in the same order, so spreading one constant should leave
  openapi.json unchanged. A smaller form for the use cases exists too: read the errors off
  RunLimiter, as ChatAssistantError does off its service (chat-assistant.llm.ts:206). The harm is
  only extra edits; that tsc refuses a missed one was read, not run.

- A3 [application] maxReceiveCount: 3, the deliveries before a message goes to its dead-letter queue
  — places: application/core/chat/infra/queues/chat.queues.ts:12;
  application/core/chat/infra/queues/chat.queues.ts:33 — shared name: none for the number;
  replyDelivery at application/core/chat/infra/queues/chat.queues.ts:12 holds it for the two reply
  queues, with a visibility the title's queue does not share — trunk — harm (read): Raising it for
  replies leaves the title's queue at 3. application/CLAUDE.md:85 states the number once for every
  queue message, so that line would then be false for one of them. — change: One unexported constant
  above replyDelivery in chat.queues.ts, `const maxReceiveCount = 3`, read by both. One file. The
  visibilities, 15 and 2 minutes, stay apart: each has its own reason. The 3 in
  packages/aws/queue/__tests__/testing/queue.test-fixture.ts:5 is a fixture and stays. — finder:
  unify; second reader: confirmed → unify: Both lines are the trunk's (at 4e31a77c48 the file is
  application/core/chat/queues/chat.queues.ts:12 and :33). application/CLAUDE.md:84-85 states the
  count once for every queue message, and docs/knowledge/aws.md:351 and tooling.md:230 do the same,
  so it is one fact. The counter-argument is real but weaker: QueueDelivery makes the count each
  queue's own setting (packages/aws/queue/message-queue.ts:15), and the comment at
  chat.queues.ts:7-11 explains it for replies alone. One unexported constant in that file is enough.
  Low value: two adjacent uses, equal today.

- A14 [application] Doubles of usage's two limiters in chat's tests: limitReached, usagesRefusing,
  budgetsPassing, and limitsPassing in the two use cases' tests — places:
  application/core/chat/__tests__/use-cases/ask-message.use-case.test.ts:38;
  application/core/chat/__tests__/use-cases/retry-message.use-case.test.ts:36;
  application/core/chat/__tests__/services/run-limiter.test.ts:17 — shared name: none; the module's
  shared support is application/core/chat/__tests__/testing/chat.test-layer.ts, which already holds
  the defaults for both limiters — lab — harm (read): None to behaviour: a method added to a limiter
  means the same edit in up to three files. — change: Move the four to
  application/core/chat/__tests__/testing/ and import them in the three tests. It touches only
  tests. — finder: unsure; second reader: corrected → unify: The rule decides it:
  test-support-lives-with-its-users says 'When a second file needs one of these, it moves, once, to
  the shared support nearest both files' (.claude/rules/tests/doubles.md:76-77, Tier form). The lab
  already lists it as open at lab.md:9673, where the four doubles named are usagesRefusing,
  budgetsPassing, chatsReading and idsOf. So the first reader's list lacks two: chatsReading (ask
  test :59, retry test :57) and idsOf (ask test :64, retry test :62). limitReached, usagesRefusing
  and budgetsPassing stand in three files, limitsPassing in two. The trunk held limitReached,
  usagesRefusing and budgetsPassing once within chat's tests, so those copies are the lab's. The
  home is application/core/chat/__tests__/testing/. Tests only, no effect on behaviour.

- K1 [kernel-packages] The path `.alchemy/app.env` and the advice on how to get the file — places:
  kernel/config/app-env.ts:84; scripts/scripts-app-env.ts:9; scripts/scripts-app-env.ts:14;
  apps/web/vite.config.ts:33 — shared name: Half of one: appEnvFileName = 'app.env'
  (kernel/config/app-env.ts:7), used by kernel/config/app-env.ts:84, scripts/scripts-app-env.ts:9
  and runtime/common/app-env.ts:113. The whole path has a name only in scripts (ScriptsAppEnv.path,
  scripts/scripts-app-env.ts:9). The web's text uses neither. — both — harm (shown): The copies of
  the advice already differ. The kernel says `make app-start writes it`; scripts says `which make
  app-start writes in MODE=dev and MODE=local`; the web says `run make app-start MODE=local (or make
  app-start)`. By scripts/stage/stage.service.ts:35, MODE=stack removes the file, so the kernel's
  line is incomplete for that mode. If the file is renamed, the web's message keeps the old name.
  The `dev` scripts in apps/*/package.json cannot import the name either way. — change: Export the
  whole relative path beside appEnvFileName in kernel/config/app-env.ts, and read it in logSource
  (line 84) and in ScriptsAppEnv.path. Name the modes in the kernel's text as scripts does;
  kernel/config/__tests__/app-env.test.ts:37 keeps its literal and changes with the text. The web
  imports no kernel, so vite.config.ts:33 either keeps its literal or reads the name from
  packages/ui/config, where WebEnv already sits for the same reason. — finder: unify; second reader:
  corrected → unify: Only the path is a copy; the three pieces of advice are not one fact.
  kernel/config/app-env.ts:84 and scripts/scripts-app-env.ts:9 both join `.alchemy/` with
  appEnvFileName, and scripts already imports kernel/config, so exporting the joined path there and
  reading it in both is legal and small. The texts differ because the readers differ: the web's
  (apps/web/vite.config.ts:33) names MODE=local because the app is being started by hand, and
  scripts' (scripts-app-env.ts:14) lists the modes that write the file. The kernel's text is
  incomplete for MODE=stack, not contradictory. Rewording it would touch more than the reader says:
  kernel/config/__tests__/app-env.test.ts:37, plus docs/knowledge/tooling.md:199 and :420, which
  quote it. The web cannot import the kernel. packages/ui/config, which kernel/config/app-env.ts
  already imports for WebEnv, could hold the path for all three. The web's text is held by
  apps/web/__tests__/vite.config.test.ts:84. Other copies that cannot import a name: the `dev`
  scripts of apps/{api,workers,web}/package.json and .misc/claude/postgres-mcp.sh:11. Unify the path
  in kernel and scripts; leave the advice.

- K2 [kernel-packages] The test clock's start, DateTime.makeUnsafe(0) — places:
  application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:29;
  application/supporting/usage/__e2e__/infra/data/llm-usage.repository.e2e.ts:94;
  application/supporting/usage/__e2e__/infra/data/llm-usage.repository.e2e.ts:148 — shared name:
  epoch (packages/testing/clock.test-fixture.ts:4), used for the same purpose by
  application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:35 and
  run.repository.e2e.ts:362, and by several unit tests — both — harm (read): Almost none: the
  instant of a parent user's row is arbitrary and zero will not change. The cost is only that
  sibling e2e files write one fixture two ways. — change: Import epoch from
  @app-template/packages/testing in the two files and write DateTime.toDateUtc(epoch), as
  message.repository.e2e.ts:35 does. — finder: unify; second reader: confirmed → unify: All three
  lines write DateTime.toDateUtc(DateTime.makeUnsafe(0)) as a parent user's createdAt.
  chat.repository.e2e.ts already imports epoch (line 9) and uses it at :44 and :51, so line 29
  spells out a name the file already has. llm-usage.repository.e2e.ts already imports from
  @app-template/packages/testing (line 9), so it needs only the extra name.
  message.repository.e2e.ts:35 and run.repository.e2e.ts:362 show the target form. The copies are
  the trunk's: at 4e31a77c48 message and run wrote it inline too, and the lab moved those and left
  these. Harm is close to none.

- P1 [apps-runtime-scripts] The time an e2e case that waits for the worker may take: 60_000 ms —
  places: apps/e2e/api/chat.e2e.ts:236; apps/e2e/api/chat.e2e.ts:283; apps/e2e/api/chat.e2e.ts:340;
  apps/e2e/api/chat.e2e.ts:402 (left out: the project's 30_000 of vitest.config.ts:26 applies) —
  shared name: none for the case's time; the wait of one poll is named, pollTimeout (15 s),
  apps/e2e/api/chat.e2e.ts:18, used by every poll of the file — trunk — harm (shown): The copies
  already differ. 'a Run whose move to completed Postgres refuses…' polls once (up to 15 s) and is
  given `60_000`. 'a refused chat delete keeps every row' (lines 343-402) polls twice (up to 15 + 15
  s), builds its own stand too, and closes with `}).pipe(Effect.provide(StandTest)),` and no time,
  so it gets 30_000. On a slow machine it ends with vitest's bare timeout before its second poll can
  report its own. No run showed this; the difference is in the text. — change: Name it once among
  the file's constants, beside pollTimeout, for example `const standTimeout = 60_000`. Pass it to
  the three cases that write the number and to the delete case that lacks it. Touches
  apps/e2e/api/chat.e2e.ts alone. — finder: unify; second reader: corrected → unify: 60_000 stands
  at chat.e2e.ts:236, :283 and :340, and the delete case (343-402) polls twice (359, 365) with no
  time of its own, so vitest.config.ts:26's 30_000 applies. The list misses one more case: the
  journey's first case (30-69) also polls twice (46, 52) with no time, so its polls alone may take
  the whole 30 s; its stand is built outside it, under `timeout: '60 seconds'` at line 29. That 60 s
  bounds the layer's build, a different fact, and must not take the new name. Smallest change: one
  constant beside pollTimeout (line 18), passed to the three cases, the delete case and the first
  journey case. The difference is read in the text; no run showed a timeout. Trunk's.

- P2 [apps-runtime-scripts] The path of the stack's env file, `.alchemy/app.env` — places:
  apps/api/package.json:14; apps/workers/package.json:14; apps/web/package.json:10;
  .misc/claude/postgres-mcp.sh:11; apps/web/vite.config.ts:33;
  runtime/__tests__/common/app-process.test.ts:19; kernel/config/app-env.ts:84;
  scripts/scripts-app-env.ts:9 — shared name: appEnvFileName ('app.env'),
  kernel/config/app-env.ts:7, used by runtime/common/app-env.ts:113, scripts/scripts-app-env.ts:9
  and kernel/config/app-env.ts:84. The path from the root is ScriptsAppEnv.path,
  scripts/scripts-app-env.ts:9, used by scripts/stage/stage.service.ts:85 and
  scripts/llm-price/refresh-llm-price.command.ts:10 — both — harm (read): If appEnvFileName changes,
  the stack writes the new file while `make api-dev`, `make workers-dev`, `make web-dev` and the
  Postgres MCP script still read the old one. Bun passes a missing --env-file over without a word.
  The test that compares the dev scripts holds the path as its own literal (app-process.test.ts:19),
  so it stays green. No test compares the web's dev script. The MCP script's test compares only the
  key DATABASE_URL (runtime/__tests__/common/app-env.test.ts:85). — change: JSON and shell cannot
  import the name, so keep those copies and compare them with their source. In app-process.test.ts
  build settingsFile from appEnvFileName and check apps/web/package.json too. In
  runtime/__tests__/common/app-env.test.ts also check that the MCP script holds
  `.alchemy/${appEnvFileName}`. The web's error text stays a copy, as the web may not import the
  kernel. Touches two test files, no production code. — finder: unify; second reader: corrected →
  unify: The real copies are the three dev scripts, postgres-mcp.sh:11, vite.config.ts:33 (an error
  text) and the test literal app-process.test.ts:19. kernel/config/app-env.ts:84 and
  scripts/scripts-app-env.ts:9 read appEnvFileName, so they are uses, not copies. A rename would not
  pass unseen everywhere: kernel/config/__tests__/app-env.test.ts:37, reset.command.test.ts:43 and
  start-app.command.test.ts:70 expect the literal and would fail. None of them points at the dev
  scripts or the MCP script, and app-process.test.ts:19 compares one copy with another, so the gap
  is real: nothing compares those files with the source, which one-source-per-fact asks. The
  proposed change (two test files: build settingsFile from appEnvFileName, add the web's script and
  the MCP script's path) is right.

- P3 [apps-runtime-scripts] The refusals an ask or a retry shares: LlmUsageLimitReachedError,
  LlmUsageGlobalBudgetReachedError, RunLimitReachedError — places:
  apps/rest-api/chat/chat.http.ts:53; apps/rest-api/chat/chat.http.ts:68;
  application/core/chat/services/run-limiter.ts:24;
  application/core/chat/use-cases/ask-message.use-case.ts:43;
  application/core/chat/use-cases/retry-message.use-case.ts:37;
  application/core/chat/controllers/user-chat-controller.ts:42 — shared name: AskLimitError, a type
  private to application/core/chat/controllers/user-chat-controller.ts:42, used only by that file's
  askMessage and retryMessage (lines 81 and 85) — both — harm (read): A limit added to RunLimiter
  should fail the type check at each place, so an addition is not lost. A limit removed is refused
  nowhere: the contract, openapi.json and the web's generated client keep a 429 the api no longer
  answers, and the two endpoints may come to list different ones. — change: In the contract, one
  const beside chatPath in chat.http.ts, `const askLimitErrors = [LlmUsageLimitReachedError,
  LlmUsageGlobalBudgetReachedError, RunLimitReachedError] as const`, spread last in both error
  lists; the order stays, so the snapshot should not change. In the module, move AskLimitError to
  services/run-limiter.ts, which raises them, export it, and use it in the two use cases and the
  controller. The contract keeps its own list, as rest-api may import only /domain. — finder: unify;
  second reader: confirmed → unify: All six places write the same three classes: chat.http.ts:53-55
  and :68-70, run-limiter.ts:24, ask-message.use-case.ts:43-46, retry-message.use-case.ts:37-39,
  user-chat-controller.ts:42-43. AskLimitError is private to the controller. The type can move to
  services/run-limiter.ts, which both use cases already import. The contract must keep its own list,
  once, as rest-api may import only /domain. The contract's two copies are the trunk's; the trunk's
  module wrote the union twice in chat-messager.service.ts (49, 62), and the lab's split made it
  four and added the private name. A removed limit is caught by no type, as a wider error type still
  compiles.

- P4 [apps-runtime-scripts] The Postgres major version, 18 — places:
  runtime/templates/aurora-database.template.ts:115 (engineVersion: '18');
  runtime/templates/aurora-database.template.ts:118 (family: 'aurora-postgresql18');
  .github/workflows/ci.yml:69 (postgres:18-alpine) — shared name: none — trunk — harm (read): An
  upgrade that edits engineVersion alone leaves the parameter group's family on 18. The template's
  own comment (line 117) says a family that is not named makes floci start its default 16, so the
  two must move together. AWS refusing a mismatched pair is my guess. The CI copy only pulls the
  image early, so a stale one costs time and breaks nothing. — change: One const in the template,
  beside masterUsername: `const postgresVersion = '18'`, with `engineVersion: postgresVersion` and
  family `aurora-postgresql${postgresVersion}`. Leave the CI line, which a workflow file cannot
  import. Touches one file. — finder: unify; second reader: confirmed → unify: engineVersion '18'
  (aurora-database.template.ts:115) and family 'aurora-postgresql18' (:118) are one fact three lines
  apart, both the trunk's, and no test in runtime/__tests__/templates names either. The CI line
  (ci.yml:69) only pulls an image early and cannot import the name. One constant beside
  masterUsername (line 20) touches this file alone. The version is also in prose at lines 73 and
  117. That AWS refuses a mismatched pair stays unverified.

- P5 [apps-runtime-scripts] The mode a tree's stage runs its apps in unless told: 'dev' — places:
  kernel/config/config-stage.ts:28; scripts/stage/start-app.command.ts:19 — shared name: none; the
  modes' list is named, AppMode, kernel/config/config-stage.ts:14, and start-app reads it for its
  flag — trunk — harm (read): start-app always passes its own default, so changing the kernel's
  default to 'local' changes nothing under `make app-start` and only moves a bare `alchemy dev`.
  Changing the flag's default alone leaves the kernel's doc, '`dev` unless set', untrue for a bare
  run. — change: Export `defaultAppMode` (type AppMode) beside AppMode in
  kernel/config/config-stage.ts, read by the schema's withDecodingDefault and by start-app's
  Flag.withDefault. Touches those two files; the test's literal 'dev' (start-app.command.test.ts:49)
  stays. — finder: unify; second reader: corrected → unify: Both defaults are there
  (config-stage.ts:28, start-app.command.ts:19), the trunk's, and scripts already imports AppMode
  from the kernel's /config, so the layering allows the shared name. The place missed is the flag's
  own help text, start-app.command.ts:17, which ends 'Default: dev': the change must build that text
  from the constant too, or the help goes stale. Low harm: start-app always passes its mode, so the
  kernel's default acts only on a bare alchemy command.

- P6 [apps-runtime-scripts] floci's endpoint, http://localhost:<floci's port> — places:
  runtime/__tests__/testing/e2e/e2e.test-setup.ts:66 — shared name: DEFAULT_LOCAL_ENDPOINT of
  @alchemy.run/aws/AuthProvider (declared in
  repos/alchemy/packages/aws/src/Local/FlociConstants.ts:10, re-exported at AuthProvider.ts:61),
  used by runtime/common/app-env.ts:12 and :121 — trunk — harm (read): If Alchemy's next version
  moves the endpoint's host or scheme, the processes follow and the e2e run still calls
  http://localhost, so the tests reach another address than the app does. — change: In
  e2e.test-setup.ts import DEFAULT_LOCAL_ENDPOINT, provide it as awsEndpoint, and drop the template
  string and the DEFAULT_FLOCI_PORT import. Touches that file alone; the value is the same today. —
  finder: unify; second reader: confirmed → unify: e2e.test-setup.ts:66 rebuilds
  `http://localhost:${DEFAULT_FLOCI_PORT}`, which is exactly the vendored DEFAULT_LOCAL_ENDPOINT
  (FlociConstants.ts:10, re-exported at AuthProvider.ts:61). runtime/common/app-env.ts:12 and :121
  already use that name in the same workspace, so the import is allowed. The change touches the
  setup file alone and drops its DEFAULT_FLOCI_PORT import. Low harm today, as the values are equal;
  the closest match to the owner's example.

- P11 [apps-runtime-scripts] The predicate for 'a command that destroys something ran': argv holds
  'make' or 'remove' — places: scripts/__tests__/worktree/remove-worktree.command.test.ts:224;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:265;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:296;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:339;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:401;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:472;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:495;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:536;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:562;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:602;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:625;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:660;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:683;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:704;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:733;
  scripts/__tests__/worktree/remove-worktree.command.test.ts:752 — shared name: none — both — harm
  (read): Where a case expects an empty list, the check passes on anything it does not name. If the
  removal came to reset by another program than make, each copy left unedited would pass while the
  stage is destroyed. — change: One predicate among the file's constants, for example `const
  isDestructive = (argv: ReadonlyArray<string>) => …`, passed to each Arr.filter. Touches that test
  file alone. — finder: unsure; second reader: corrected → unify: The 16 copies are there. The
  missing evidence is that this predicate has already changed once: the trunk writes `argv[0] ===
  'make' || …` in all 7 of its copies, and the lab had to rewrite each as `Arr.contains(argv,
  'make')`, since the recorder now puts the environment variables before the program (buildReset,
  lines 36-44). A copy left in the old form would match no reset, and where a case expects [] it
  would pass while the stage is destroyed. Cases that expect buildReset(a) would fail, so a drift
  shows in part. one-source-per-fact (strict) covers a formula; test-support-lives-with-its-users
  (form) speaks against one-call helpers but lets a file declare its constants, and a predicate
  given to Arr.filter reads no recorder. One file constant, this test file alone.

## Unsure

- A4 [application] The body of a repository's insert: ensure a list, encode each row, insert when
  the list is not empty, die on a query error, return what was given — places:
  application/core/chat/infra/data/chat.repository.ts:138;
  application/core/chat/infra/data/message.repository.ts:136;
  application/core/chat/infra/data/run.repository.ts:130;
  application/generic/user/infra/data/user.repository.ts:52;
  application/supporting/usage/infra/data/llm-price.repository.ts:109;
  application/supporting/usage/infra/data/llm-usage.repository.ts:78 — shared name: none; a helper
  SchemaRowCodec.insertWith is proposed in the lab's records (lab.md:1215, :2241) and waits for the
  owner — lab — harm (read): A copy that loses the check for an empty list hands Drizzle an empty
  values list, and one that loses DbQuery.orDie leaks a query error. The six are the same today. —
  change: A helper in packages/ that takes the model and the statement. It would touch six
  repositories and the package's codec with its test. packages/schema imports no Drizzle, so the
  statement and its orDie have to come from the caller, or the helper sits in packages/db. — finder:
  unsure; second reader: confirmed → unsure: The six bodies match line for line but for the model
  and the table, and they are the lab's: the trunk has no encodeInsert in application/. The open
  question to the owner is recorded at lab.md:1215 and :2241. The layering worry is already answered
  there: lab.md:5738 sketches SchemaRowCodec.insertWith(model, store), where the caller passes the
  statement, so packages/schema needs no Drizzle. It is a repeated body, not a repeated value.

- A5 [application] The dispatch of update over one record or a list: updateGiven behind three
  overload signatures — places: application/core/chat/infra/data/chat.repository.ts:97;
  application/core/chat/infra/data/run.repository.ts:82;
  application/supporting/usage/infra/data/llm-price.repository.ts:71 — shared name: none; proposed
  beside insertWith in lab.md:9552, which records that one helper served chat and price with every
  test green and that Run's keeps its own — lab — harm (read): A list could be written in another
  order or concurrently in one repository only. The three are the same today, but for Run's narrower
  answer type. — change: One helper for chat and price in packages/db or packages/schema; Run's
  stays, as it answers the variant of its argument. It touches two repositories and one package. —
  finder: unsure; second reader: confirmed → unsure: The three dispatches are the same but for Run's
  narrower answer, and they are the lab's. The open question is recorded at lab.md:1215 and :9552.
  The chat module's recorders repeat the same dispatch twice more,
  application/core/chat/__tests__/testing/chat-repository.test-fake.ts:67-79 and :170-185, so a
  production helper could serve them too. To be answered together with A4.

- A8 [application] No U+0000 in a text Postgres stores: the pattern /^[^\0]*$/u, and the strip of
  '\u0000' from a reply — places: application/core/chat/domain/message/message.util.ts:9;
  application/core/chat/infra/adapters/chat-assistant.llm.ts:89 — shared name: textPattern at
  application/core/chat/domain/message/message.util.ts:9, used by
  application/core/chat/domain/chat/chat.model.ts:18 and
  application/core/chat/domain/message/message.model.ts:27; not used by ChatContext.compacted at
  application/core/chat/domain/chat-context/chat-context.model.ts:10 — trunk — harm (guessed): If
  the pattern came to refuse another character, the reply would not be stripped of it, its decode
  would fail and a billed Run would end failed. Separately, a summary is stored in a jsonb column
  with neither the strip nor the pattern, so a U+0000 in it would, as I understand Postgres, make
  the write die and lose the reply with it. I did not run that. — change: Put the strip beside the
  pattern as a static of MessageText in message.util.ts and call it from ReplyAnswer; the summary
  could call the same one. It touches message.util.ts and chat-assistant.llm.ts. — finder: unsure;
  second reader: confirmed → unsure: Both places are right and the trunk had both (there the strip
  sat in assistant-reply.model.ts:15). They are not two copies of one value: one refuses the
  character, the other removes it, and the strip's result is then decoded by
  AssistantMessage.fields.text, which applies the pattern (chat-assistant.llm.ts:84-93). So a drift
  would show as a failed reply, not as a bad row. ChatContext.compacted (chat-context.model.ts:10)
  and RunFailure.cause (run.model.ts:12) both go to jsonb with neither the strip nor the pattern;
  what Postgres does with them was not run. In part 451 the owner asked to remove code for rare
  cases, so the question to him may be whether the strip stays at all, not where it lives.

- A9 [application] An event's ids { chatId, messageId, userId } copied field by field into the log
  annotations — places: apps/queues/chat/chat-initialized.handler.ts:29;
  apps/queues/chat/reply-to-message.handler.ts:37 — shared name: the event's own fields: ids at
  application/core/chat/infra/queues/chat.events.ts:9; the send side already annotates by spreading
  the message, packages/aws/queue/message-queue.ts:134 — trunk — harm (read): An id added to an
  event shows in the log of a refused send but not in the handler's lines, so an operator searching
  by it finds only half. — change: Annotate once in MessageQueue.buildConsume by the decoded
  message, as buildSend does, and drop the two copies. It touches message-queue.ts, the two handlers
  and their tests' expected annotations. It also adds the ids, and the event's _tag, to the 'queue
  message failed' line, so it changes logs. — finder: unsure; second reader: corrected → unsure:
  Both copies are the trunk's, and the field names do have a source (chat.events.ts:9). The change
  proposed is not the smallest: each handler can spread its event, `Effect.annotateLogs(title, {
  ...event })`, as buildSend does at packages/aws/queue/message-queue.ts:134, with no edit to the
  package. That adds _tag to the lines and so changes the expected annotations in the two handlers'
  tests. Moving it into buildConsume would gain something separate: the 'queue message failed' line
  is logged outside the handler, so today it carries no chat, message or user id. That gain is a
  change of behaviour. Both files are in apps/, outside area A.

- K3 [kernel-packages] Model.FieldExcept(['update', 'jsonUpdate']): a column only the insert sets —
  places: application/core/chat/domain/chat/chat.model.ts:51;
  application/core/chat/domain/message/message.model.ts:22;
  application/core/chat/domain/message/message.model.ts:33;
  application/core/chat/domain/run/run.model.ts:78;
  application/core/chat/domain/run/run.model.ts:83;
  application/core/chat/domain/run/run.model.ts:84;
  application/supporting/usage/domain/llm-price/llm-price.model.ts:25;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:21;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:22;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:23;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:24;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:28;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:33;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:43;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:44;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:45;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:46;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:47 — shared name: none for this
  one. Its natural home exists: SchemaField (packages/schema/schema-field.ts:4), which today holds
  only Never, read by run.model.ts:94, 96 and 98 — both — harm (read): A new column whose list
  leaves out 'update' would be written by SchemaRowCodec.makeUpdate, which takes the whole record
  (for example chat.repository.ts:83), so an update could rewrite an owner's id. One that leaves out
  'jsonUpdate' would put the column in the client's update shape. All 18 places agree today. —
  change: Add a static to SchemaField, for example InsertOnly = Model.FieldExcept(['update',
  'jsonUpdate']), and pipe each of the 18 fields through it (`UserId.pipe(SchemaField.InsertOnly)`).
  It touches five model files, packages/schema and its tests, and the rule line
  .claude/rules/data/models.md:69 with its example at line 102. That the types survive the named
  form is unverified: tsc was not run. — finder: unsure; second reader: confirmed → unsure: The 18
  places are there and mean one thing: a column the insert alone sets. The trunk already had the
  pattern. .claude/rules/data/models.md (effect-model-variants) prescribes this expression `written
  inline`, so today's code obeys a rule and a shared name needs the owner's word and an edit of that
  line and its example. By reading, a shared static should keep its types: FieldExcept(keys) returns
  a function generic over the schema
  (repos/effect/packages/effect/src/schema/VariantSchema.ts:454-458), so SchemaField.InsertOnly =
  Model.FieldExcept(['update', 'jsonUpdate']) stays generic. tsc was not run.
  packages/schema/__tests__/schema-row-codec.test.ts:16 and :42 write it too and may stay as they
  are. It is the closest match to the owner's request in this area, so put it to him.

- K5 [kernel-packages] The 45 s a connection waits for a database that wakes, which the api's 60 s
  deadline must exceed — places: kernel/data/database.client.ts:70;
  kernel/data/database.client.ts:59; runtime/apps/api-deadline.ts:4; runtime/apps/api-deadline.ts:8
  — shared name: none for the 45 s: it is a literal inside layerClientFromAurora. apiDeadline
  (runtime/apps/api-deadline.ts:8) is named and read by api.app.ts:79 and web.app.ts:38 — both —
  harm (read): If the connection's wait is raised to 60 s or more, the deadline stays at 60 s and
  nothing fails to compile. The Lambda and the edge would then cut a request that is still waiting
  for the database to wake, so the first request after a pause fails. Only a comment ties the two
  numbers. — change: Name the wait as a static of DatabaseClient (for example connectTimeout) and
  derive the deadline from it in runtime/apps/api-deadline.ts:
  Duration.sum(DatabaseClient.connectTimeout, Duration.seconds(15)). runtime may import the kernel.
  It touches those two files and their comments. — finder: unsure; second reader: corrected →
  unsure: The dependency is real: Duration.seconds(45) at kernel/data/database.client.ts:70, and
  apiDeadline = 60 s tied to it only by the comment in runtime/apps/api-deadline.ts:4. The proposed
  home is wrong. api-deadline.ts is imported by runtime/apps/web.app.ts:12, which
  runtime/app.stack.ts:11 imports statically. runtime/CLAUDE.md limits the stack's static graph to
  the kernel's /config and /data/migrations and lets only a Lambda's file import kernel/data.
  Reading a static of DatabaseClient there would break that line. If the wait gets a name, it
  belongs in kernel/config, which both kernel/data and runtime may import. The literal 45 stands
  once in code, so this is a derived bound and not a second copy. The margin is a number the owner
  should choose, and the same value is also the edge's readTimeout (web.app.ts:38).

- K6 [kernel-packages] The body of a repository's insert: encode each of one or a list, skip an
  empty list, insert, return what was given — places:
  application/core/chat/infra/data/chat.repository.ts:138;
  application/core/chat/infra/data/message.repository.ts:136;
  application/core/chat/infra/data/run.repository.ts:130;
  application/generic/user/infra/data/user.repository.ts:52;
  application/supporting/usage/infra/data/llm-price.repository.ts:109;
  application/supporting/usage/infra/data/llm-usage.repository.ts:78 — shared name: none for the
  whole. SchemaRowCodec.encodeInsert (packages/schema/schema-row-codec.ts:145) codes one record, and
  all six use it — lab — harm (read): The six agree today. A copy that lost its empty-list guard
  would hand Drizzle an empty list of values, where the other five do nothing. — change: Smallest
  step: a SchemaRowCodec.encodeInsertMany(model) in packages/schema that takes one record or a list
  and returns the rows, replacing the Effect.forEach(Arr.ensure(given), ...) of all six. The guard
  and the db.insert call stay in each repository, as a helper over any Drizzle table would need
  generic table types. — finder: unsure; second reader: confirmed → unsure: All six bodies are
  identical but for the model and the table: Effect.forEach(Arr.ensure(given), encodeInsert), the
  non-empty guard, db.insert().values(), return given. They are the lab's: at 4e31a77c48 each
  repository inserted with a plain db.insert(...).values(...). It is a repeated pipe and not a
  changing fact. The list form is required of every repository by .claude/rules/data/repositories.md
  (`an insert and an update take one record or a list`), so a seventh repository would copy it
  again. An encodeInsertMany in packages/schema is allowed by the layering, but saves about two
  lines per place and leaves the guard, the part whose loss does harm, copied. Leave the choice to
  the review of the repositories.

- P7 [apps-runtime-scripts] The e2e helper that points a Postgres URL at another database
  (`url.pathname = \`/${database}\``) — places: runtime/__tests__/testing/e2e/e2e.test-setup.ts:24;
  packages/db/__tests__/testing/e2e/postgres.test-layer.ts:15 — shared name: buildDatabaseUrl,
  declared twice and private in each file; packages/db/testing/e2e, which the setup already imports
  templateDatabase from, exports neither — trunk — harm (read): Small: a change in how a test's URL
  is built (a parameter, an escape) made in one leaves the template's migration and the tests' own
  connections on different URLs. They differ today on purpose: the setup also sets sslmode=require,
  which the other inherits from the URL it is handed. — change: Export the one in
  packages/db/__tests__/testing/e2e (through its index.ts) and call it in the setup, which keeps
  only its sslmode. Touches three test-support files. — finder: unify; second reader: corrected →
  unsure: Both helpers exist and share a name, but they are not the same function: the setup's
  (e2e.test-setup.ts:24) takes a Redacted URL, sets sslmode=require and returns a plain string; the
  other (postgres.test-layer.ts:15) takes a string and returns a Redacted. The shared part is two
  calls of the URL API, with no value of the project's in it. Exporting one makes the setup unwrap
  the result and then parse it again to add sslmode. test-support-lives-with-its-users (form) does
  point to one home and the setup already imports that entry, but the gain is about one line and no
  concrete harm was found.

- P8 [apps-runtime-scripts] The log annotations of an event's ids { chatId, messageId, userId } —
  places: apps/queues/chat/chat-initialized.handler.ts:29;
  apps/queues/chat/reply-to-message.handler.ts:37 — shared name: No function. The ids' fields are
  one const, application/core/chat/infra/queues/chat.events.ts:9, and the send side annotates every
  field of a message at once, packages/aws/queue/message-queue.ts:134 (`{ queue: queue.queueName,
  ...message }`) — trunk — harm (read): The two copies agree today. A key renamed in one splits an
  operator's search for a chat's logs. A new handler that forgets them logs without ids. The
  consumer's own 'queue message failed' line (message-queue.ts:159) sits outside both handlers'
  annotations, so a defect is logged with queue and queueMessageId and without the chat. — change:
  Annotate once in MessageQueue.buildConsume, around the handler and its tapCause, by the decoded
  message's fields, as buildSend does, and drop both handlers' annotateLogs. It changes the logs
  (the message's _tag joins them, a defect gains the ids) and moves the two handler tests' check of
  annotations to message-queue.test.ts. — finder: unsure; second reader: confirmed → unsure: Both
  handlers write the same three annotations (chat-initialized.handler.ts:29-33,
  reply-to-message.handler.ts:37-41), the trunk's, while buildSend spreads the whole message
  (message-queue.ts:134). The consumer's 'queue message failed' line (:159) is outside both
  handlers, so a defect's log lacks the chat's ids. The class's doc (:76-77) says a message's fields
  go into the logs, which favours annotating in buildConsume. That changes the logs (_tag joins
  them, a defect gains the ids) and moves assertions of both handler tests to
  packages/aws/queue/__tests__/message-queue.test.ts, so the owner should choose it.

- P10 [apps-runtime-scripts] A Lambda's memory, 256 MB — places: runtime/apps/api.app.ts:78;
  runtime/templates/lambda-worker.template.ts:63 — shared name: none — trunk — harm (guessed):
  api.app.ts:61 says Lambda's default of 128 MB kills the api's init; the worker's file gives no
  reason for its 256. If the floor rises for both, raising one leaves the other's init killed. If
  each is sized by its own load, they should differ. — change: If it is one floor, a const in
  runtime/common read by both. If each is its own, nothing but a reason beside the worker's. —
  finder: unsure; second reader: confirmed → unsure: memorySize: 256 stands at api.app.ts:78 and
  lambda-worker.template.ts:63, the trunk's, and only the api's file gives a reason (:61, at 128 MB
  its init is killed). The two Lambdas run different code, so equal sizes may be chance. Nothing in
  the code decides it; the least that helps is a reason beside the worker's number.

## Leave

- A6 [application] The check that an update or a delete touched a row: Effect.filterOrFail((rows) =>
  Arr.isReadonlyArrayNonEmpty(rows)), then DbQuery.orDie — places:
  application/core/chat/infra/data/chat.repository.ts:91;
  application/core/chat/infra/data/chat.repository.ts:124;
  application/supporting/usage/infra/data/llm-price.repository.ts:65 — shared name: none;
  DbQuery.orDie at packages/db/db-query.ts:23 is its second half and every repository uses it —
  trunk — harm (read): A new update or delete written without the check reports success for a row
  that is gone. Today every update and delete has it; run.repository.ts:77-79 checks through the row
  it decodes. — change: Optionally a static beside orDie, e.g. DbQuery.orDieIfNone, in
  packages/db/db-query.ts, used at the three places; docs/knowledge/database.md, which describes the
  check by its two calls, changes too. — finder: unsure; second reader: corrected → leave: The three
  places are right and the form is the trunk's. It is two library calls, under the brief's bar of
  three steps, and .claude/rules/effect/modules.md:48 gives this very form (Effect.filterOrFail over
  Arr.isReadonlyArrayNonEmpty). At chat.repository.ts:124-126 an Effect.asVoid stands between the
  two calls, so the copies are not one literal pipe. A new DbQuery static would rename what a rule
  already prescribes, and the text to change with it is docs/knowledge/database.md:248-250. Nothing
  drifts today.

- A7 [application] The recovery of a refused send: Effect.as(<Run>), Effect.catchTag('QueueError'),
  runs.update(moveToFailed(...), { status: [<its status>] }) — places:
  application/core/chat/use-cases/ask-message.use-case.ts:100;
  application/core/chat/use-cases/retry-message.use-case.ts:78 — shared name: none now; the trunk
  had one, failRunOnRefusal in
  application/core/chat/services/facade/chat-messager/chat-messager.service.ts at 4e31a77c48 — lab —
  harm (read): If one copy lost its status guard, a refused send could overwrite a Run a worker
  already finished. — change: None. — finder: leave; second reader: confirmed → leave: The two
  recoveries are the same and are the owner's choice in 50d9511e39 (request part 169 and part 177).
  The cost the commit names no longer bends a rule: one-source-per-fact now says 'Each flow may
  write its own recovery over the record it stored (a refused send that fails it), the move the
  recovery applies defined once' (.claude/rules/principles/simplicity.md:67-68), and the move is
  defined once, RunFactory.moveToFailed.

- A10 [application] The shape of a Run's usage: four token counts and the model — places:
  kernel/data/chat/run.table.ts:30; application/core/chat/domain/run/run.model.ts:19 — shared name:
  none can exist: the domain never imports the kernel, and a table never imports a model — lab —
  harm (shown): The copies already differ: the table says `promptTokens: Schema.Int`
  (run.table.ts:34), the domain `promptTokens: Schema.Natural` (run.model.ts:24), and so for the
  other three counts. No wrong result follows: production reads use the kernel's schema only as a
  type, and the domain's schema decodes each row and refuses a negative count. — change: None
  needed. To make the two read alike, change the four Schema.Int in run.table.ts:34-37 to
  Schema.Natural. — finder: leave; second reader: corrected → leave: The difference is shown and as
  described: Schema.Int at run.table.ts:34-37 and Schema.Natural at run.model.ts:20-24, both Int on
  the trunk. It does no harm: RunColumns decodes only in kernel/data/__e2e__/chat/run.table.e2e.ts,
  and every production read decodes through the domain's schema. The list is incomplete. Two more
  jsonb shapes are written the same way on both sides: RunFailure (run.table.ts:23 and
  run.model.ts:12) and ChatContext (chat.table.ts:12 and chat-context.model.ts:9). All three follow
  application/CLAUDE.md:28-30, where the model declares again what its table declares.

- A11 [application] Closed lists and a pattern held by a model and its table: Run statuses, active
  statuses, authors, usage outcomes, the secret hash's pattern — places:
  kernel/data/chat/run.table.ts:41; kernel/data/chat/run.table.ts:98;
  kernel/data/chat/message.table.ts:18; kernel/data/llm/llm-usage.table.ts:20;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:34;
  kernel/data/user/user.table.ts:10; application/generic/user/domain/user/user.model.ts:12 — shared
  name: activeRunStatuses at application/core/chat/domain/run/run.model.ts:145, used by
  run-policy.ts:6, message.repository.ts:70 and run-limiter.ts:46; Run.discriminants and
  Message.discriminants for the other two unions — both — harm (read): An active status missing from
  the index would let a chat hold two active Runs. The tests at
  application/core/chat/__tests__/domain/run/run.model.test.ts:166 and :172 and
  application/core/chat/__tests__/domain/message/message.model.test.ts:70 refuse a drift of the
  statuses and the authors. The usage outcomes have no such test; the typed insert and decodeMany of
  the usage repository should refuse a difference at typecheck, which I read and did not compile. —
  change: None. — finder: leave; second reader: confirmed → leave: Every place is right. The three
  comparing tests exist at run.model.test.ts:166 and :172 and message.model.test.ts:70. The usage
  outcomes need no test: the insert is typed by the column's enum and decodeMany takes the row's own
  type, so both directions should fail at tsc, which one-source-per-fact accepts in place of a test
  (simplicity.md:56-59). Read, not compiled. Statuses and authors do need their tests, as their
  reads go through decodeUnknownMany. The hash check is a storage constraint, which the rule does
  not count as a copy. credentialKinds (user.table.ts:17) against UserCredential.kind
  (user.model.ts:19) is one more pair of the same kind, also leave.

- A12 [application] The key a chat or a message is found by: Pick<Chat, 'id' | 'userId'> and
  Pick<Message, 'chatId' | 'id' | 'userId'> — places:
  application/core/chat/controllers/user-chat-controller.ts:33;
  application/core/chat/controllers/user-chat-controller.ts:36;
  application/core/chat/infra/data/chat.repository.ts:25;
  application/core/chat/infra/data/message.repository.ts:36;
  application/core/chat/services/chat-context-reader.ts:12;
  application/core/chat/use-cases/ask-message.use-case.ts:25;
  application/core/chat/use-cases/retry-message.use-case.ts:21;
  application/core/chat/use-cases/reply-to-message.use-case.ts:43;
  application/core/chat/use-cases/title-chat.use-case.ts:21 — shared name: ChatKey at
  application/core/chat/infra/data/chat.repository.ts:25, used only in that file — both — harm
  (read): None silent: a use case whose where lacks a field the repository needs should not compile.
  — change: None. — finder: leave; second reader: confirmed → leave: The nine places are right, and
  each is a Pick of the model, so the fact is already read from one definition. The same holds for
  pairs not listed: UserRunWhere (user-chat-controller.ts:39) and RunWhere (run.repository.ts:20),
  UserChatsWhere (user-chat-controller.ts:30) and ChatsWhere (chat.repository.ts:19). ChatKey is
  exported and a use case could import it, but that would tie an operation's input to the
  repository's, and ChatWhere already grew apart from it with title.

- A13 [application] Test literals that repeat a constant of the code: the active statuses, the 2 000
  characters of an opening, the lead of a summary — places:
  application/core/chat/__tests__/services/run-limiter.test.ts:163;
  application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:466;
  application/core/chat/__tests__/domain/message/message.util.test.ts:9;
  application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:95;
  application/core/chat/__tests__/domain/chat-context/chat-context-builder.test.ts:20;
  application/core/chat/__tests__/domain/chat-context/chat-context-cutter.test.ts:18;
  application/core/chat/__tests__/services/chat-context-summariser.test.ts:17;
  application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:631;
  application/core/chat/__tests__/use-cases/reply-to-message.use-case.test.ts:731 — shared name:
  activeRunStatuses (application/core/chat/domain/run/run.model.ts:145), MessageText.openingLength
  (application/core/chat/domain/message/message.util.ts:14), ChatContextBuilder.summaryLead
  (application/core/chat/domain/chat-context/chat-context-builder.ts:9) — both — harm (read): None:
  a changed constant fails these tests, which is their purpose. — change: None. — finder: leave;
  second reader: corrected → leave: The verdict holds, but the stated reason, that a changed
  constant fails these tests, is not true of all nine.
  application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:466 (and :468, not listed) passes
  the statuses as the count's input, and chat-context-summariser.test.ts:17 is only part of the
  input cut that the test hands back to itself at :44. Neither fails if activeRunStatuses or
  summaryLead changes. They are still rightly literal: the first tests that the where filters by the
  list it is given, the second only needs some text. The other seven are expected values, which
  one-source-per-fact says are no copy (simplicity.md:69-70).

- K4 [kernel-packages] The shape of a Run's usage: model, promptTokens, outputTokens,
  cacheReadTokens, cacheWriteTokens — places: kernel/data/chat/run.table.ts:30;
  application/core/chat/domain/run/run.model.ts:19 — shared name: none shared; each layer has its
  own RunUsage. The table's is read by RunColumns (kernel/data/chat/run.table.ts:103); the model's
  by CompletedRun and chat-assistant.llm.ts:94 — both — harm (shown): The copies already differ: the
  table says `promptTokens: Schema.Int`, the model `promptTokens: Schema.Natural`; both were
  Schema.Int at the merge base 4e31a77c48. A negative count passes RunColumns and is refused by the
  model. No user sees it: the repositories decode by the model, and the table's schema decodes only
  in kernel/data/__e2e__/chat/run.table.e2e.ts. — change: Change the four Schema.Int of
  kernel/data/chat/run.table.ts:34-37 to Schema.Natural. Do not merge the two declarations. —
  finder: unsure; second reader: corrected → leave: The difference is real: Schema.Int at
  kernel/data/chat/run.table.ts:34-37, Schema.Natural in
  application/core/chat/domain/run/run.model.ts:19-25, both Int at the merge base. But it does not
  break one-source-per-fact as the reader says. That rule exempts a copy when a decode by the
  source's own definition on the way between them refuses every difference. Here every write is
  encoded by the model (encodeInsert, makeUpdate) and every read decoded by it
  (chat.repository.ts:79, message.repository.ts:116, run.repository.ts:76 and :121). The only decode
  by the table's RunColumns is in kernel/data/__e2e__/chat/run.table.e2e.ts; message.repository.ts
  uses it as a type alone, where Int and Natural are both number. kernel/CLAUDE.md requires the
  separate declaration. Changing the four to Natural is harmless tidying that no run needs.

- K7 [kernel-packages] The log annotation keys `queue` and `queueMessageId` — places:
  packages/aws/queue/message-queue.ts:134; packages/aws/queue/message-queue.ts:173;
  packages/aws/queue/queues.ts:152; packages/aws/queue/message-queue.ts:166;
  packages/aws/queue/queue-poll.ts:56 — shared name: none — trunk — harm (read): If one place
  renames its key, a search of the logs by queue or by message id misses that place's lines, for
  example a refused delete. The tests assert the literal keys (message-queue.test.ts:73, 144 and
  169, queues.test.ts:90, queue-poll.test.ts:448), so a rename in one place would most likely fail
  one of them. — change: If wanted: one unexported helper in packages/aws/queue that annotates by
  the queue's class, and one by a message's id, read at the five places. The tests keep their
  literals. — finder: leave; second reader: confirmed → leave: The five places are real, all in
  packages/aws/queue: `queue` at message-queue.ts:134 and :173 and queues.ts:152, `queueMessageId`
  at message-queue.ts:166 and queue-poll.ts:56. Tests name the literal keys
  (message-queue.test.ts:73, :144, :169; queues.test.ts:90; queue-poll.test.ts:448), and a one-sided
  rename would drop the annotation they expect. A name for a one-key object adds a concept for no
  gain.

- K8 [kernel-packages] The stage name `prod` — places: kernel/config/config-stage.ts:55;
  kernel/config/config-stage.ts:61 — shared name: none — both — harm (read): If only the pattern is
  renamed, buildHostName would serve the renamed stage at `<stage>.<domain>` and not at the bare
  domain. kernel/config/__tests__/config-stage.test.ts:7 and :22 hold both functions to the literal.
  — change: None. A shared constant would force the pattern /^(prod|pr-\d+)$/ to be built from a
  string. — finder: leave; second reader: confirmed → leave: config-stage.ts:55 (a pattern) and :61
  (an equality) are the only code in kernel, runtime and scripts that compares with `prod`; every
  other mention is a comment, a help text or a test. Both sit in one class, and
  kernel/config/__tests__/config-stage.test.ts:7 and :22 hold them to the literal.

- K9 [kernel-packages] The closed lists: Run statuses, active statuses, message authors, usage
  outcomes, credential kinds — places: kernel/data/chat/run.table.ts:41;
  kernel/data/chat/run.table.ts:98; kernel/data/chat/message.table.ts:18;
  kernel/data/llm/llm-usage.table.ts:20; kernel/data/user/user.table.ts:17;
  application/core/chat/domain/run/run.model.ts:128;
  application/core/chat/domain/message/message.model.ts:50;
  application/supporting/usage/domain/llm-usage/llm-usage.model.ts:34;
  application/generic/user/domain/user/user.model.ts:19 — shared name: Each layer has its own. The
  domain's activeRunStatuses (run.model.ts:145) is read by run-policy.ts:6, run-limiter.ts:46 and
  message.repository.ts:70; the table's lists by its enums and by the partial index
  (run.table.ts:90) — both — harm (read): A drift would refuse a write or a read. It is already
  guarded: run.model.test.ts:166 and :172 and message.model.test.ts:70 compare the statuses and
  authors. The outcomes have no such test, but the insert's encoded rows and the typed
  decodeMany(LlmUsage) appear to make tsc refuse a difference either way; that was read, not run. —
  change: None. — finder: leave; second reader: confirmed → leave: One list per layer is forced by
  kernel/CLAUDE.md (a table imports no model). The comparisons exist: run.model.test.ts:166 and
  :172, message.model.test.ts:70. These matter because the chat repositories read by decodeUnknown*,
  so tsc would not see a wider table there. The outcomes and the credential kind have no such test.
  For the outcomes, the typed insert and the typed SchemaRowCodec.decodeMany(LlmUsage)
  (llm-usage.repository.ts:90) should make tsc refuse a difference either way; that is read, not
  run. The literal ['queued', 'started'] in run-limiter.test.ts:163 and run.repository.e2e.ts:466 is
  rightly literal.

- K10 [kernel-packages] The pattern of a user secret's hash, /^[0-9a-f]{64}$/ — places:
  kernel/data/user/user.table.ts:10; application/generic/user/domain/user/user.model.ts:12 — shared
  name: none — both — harm (read): If the hash changes its form in the model alone, the check
  credentials_hash_check refuses every new credential, loudly, at the first insert. — change: None.
  — finder: leave; second reader: confirmed → leave: The same pattern stands at
  kernel/data/user/user.table.ts:10 and application/generic/user/domain/user/user.model.ts:12. The
  table's copy backs a check constraint, which one-source-per-fact says is no copy and needs no
  comparing test, and kernel/CLAUDE.md puts a check's pattern in the table's file. Drift that
  matters shows as a refused insert.

- K11 [kernel-packages] Newest first, as an index of chats and as the order a read asks — places:
  kernel/data/chat/chat.table.ts:35; kernel/data/data-entity-order.ts:9 — shared name:
  EntityOrder.buildNewestFirst (kernel/data/data-entity-order.ts:9), read by
  user-chat-controller.ts:105, chat.repository.ts:31 and message.repository.ts:71 — both — harm
  (read): No wrong order. The index holds user_id and created_at desc, the order also id desc, so
  Postgres would sort rows of equal time itself; the index of runs (run.table.ts:92) does hold id. —
  change: None here. The planned return to a constant EntityOrder.newestFirst is already decided. —
  finder: leave; second reader: confirmed → leave: The index at kernel/data/chat/chat.table.ts:35 is
  (user_id, created_at desc nulls first) with no id, while EntityOrder.buildNewestFirst adds id
  desc, so they are not even the same order. An index is a storage choice that changes for its own
  reason. Every orderBy found in the source of application/ and kernel/ reads EntityOrder.
  message.repository.ts:69-71 puts its own term first and spreads buildNewestFirst after it, so a
  return to a plain constant has to rewrite that place.

- K12 [kernel-packages] Fixture literals: the insert of a parent user at new Date(0), the 60 seconds
  of a layer's timeout, S3's part size of 5 MiB and its 1,000 keys — places:
  kernel/data/__e2e__/chat/chat.table.e2e.ts:29; kernel/data/__e2e__/chat/message.table.e2e.ts:37;
  kernel/data/__e2e__/chat/run.table.e2e.ts:65; kernel/data/__e2e__/llm/llm-usage.table.e2e.ts:56;
  kernel/data/__e2e__/user/user.table.e2e.ts:26; kernel/data/__e2e__/file/file.repository.e2e.ts:28;
  packages/aws/s3/__e2e__/s3.client.e2e.ts:45; apps/e2e/api/chat.e2e.ts:29;
  packages/aws/s3/__e2e__/s3.client.e2e.ts:13; packages/aws/s3/s3.client.ts:88;
  packages/aws/s3/__tests__/s3.client.test.ts:30; packages/aws/s3/s3.client.ts:129 — shared name:
  ObjectUpload.partSize (packages/aws/s3/s3.client.ts:88) and deleteBatchSize (line 129) in the
  code, both unexported; none for the rest — both — harm (read): None: the user's date is arbitrary,
  and each timeout is its own suite's. A test that read partSize or deleteBatchSize from the code
  would still pass if the code took a size S3 refuses. — change: None. — finder: leave; second
  reader: corrected → leave: Right for the timeouts and S3's limits: 5 MiB and 1,000 are S3's facts,
  partSize and deleteBatchSize are unexported, and a test reading them would prove nothing. For the
  parent user the list is short and the reason incomplete. createdAt: new Date(0) stands 15 times in
  five kernel e2e files (chat.table 29, 41, 63; message.table 37, 52, 80, 81; run.table 65, 66;
  llm-usage.table 56, 79, 92; user.table 26, 42, 54). The date is arbitrary, so the value itself
  needs no name. The repeated step is another matter: test-support-lives-with-its-users counts
  writing a parent row as a helper, to be moved once to shared support when a second file needs it.
  That step is listed under missed.

- P9 [apps-runtime-scripts] 45 s, how long a Lambda's connection waits for a database that wakes,
  which the 60 s deadline must exceed — places: kernel/data/database.client.ts:70;
  runtime/apps/api-deadline.ts:4 (in prose, the bound behind Duration.seconds(60) on line 8);
  application/core/chat/infra/queues/chat.queues.ts:33 (a title's 2 minutes, which leave its Lambda
  60 s by runtime/templates/lambda-worker.template.ts:64) — shared name: none for the 45 s; the
  api's own limit is named, apiDeadline, runtime/apps/api-deadline.ts:8, used by
  runtime/apps/api.app.ts:79 and runtime/apps/web.app.ts:38 — both — harm (read): If the wait is
  raised to 60 s or more, the api's Lambda and the title's worker are cut while the connection still
  waits. Only a comment in another package links the numbers. — change: Either leave it, or move the
  wait to a named Duration in kernel/config and derive the deadline from it (the wait plus 15 s). It
  cannot be read from kernel/data, as web.app.ts loads api-deadline.ts into the stack's static
  graph, which runtime/CLAUDE.md keeps free of kernel/data. — finder: unsure; second reader:
  corrected → leave: 45 s is written in code once (database.client.ts:70); api-deadline.ts:4 repeats
  it in prose, and 60 s is another fact, already named apiDeadline and read by both of its users.
  chat.queues.ts:33 does not belong here: its two minutes are explained by how long a title takes
  (line 30), not by the database's wait. What remains is a relation between two limits, stated in a
  comment. It is no repeated value, and a new export for it buys little.

- P12 [apps-runtime-scripts] The wait for a Run to settle: getRun, then Effect.repeat until
  isSettled, then Effect.timeout(pollTimeout) — places: apps/e2e/api/chat.e2e.ts:45;
  apps/e2e/api/chat.e2e.ts:86; apps/e2e/api/chat.e2e.ts:225; apps/e2e/api/chat.e2e.ts:258;
  apps/e2e/api/chat.e2e.ts:268; apps/e2e/api/chat.e2e.ts:304; apps/e2e/api/chat.e2e.ts:358 — shared
  name: pollSchedule (line 16), pollTimeout (line 18) and isSettled (line 21) of the same file, used
  by every copy — trunk — harm (read): None found: the values that could drift are already named
  once. — change: None. — finder: leave; second reader: confirmed → leave: All seven polls are there
  and already read pollSchedule, pollTimeout and isSettled. test-support-lives-with-its-users names
  a function that polls as a helper the cases of one file do without. The same holds for the four
  'bare 500' pipes, the two title polls (51, 364) and the refuse_reply constraint's SQL (248 and
  261, 295 and 308).

- P13 [apps-runtime-scripts] The inspectors' ports, base + 2 and base + 3, and a process's Bun
  command — places: runtime/common/app-env.ts:88; Makefile:122; Makefile:125;
  runtime/common/app-process.ts:16; apps/api/package.json:14; apps/workers/package.json:14 — shared
  name: AppEnvResource.buildPorts, runtime/common/app-env.ts:88, and AppProcess.buildCommand,
  runtime/common/app-process.ts:12, both used by runtime/app.stack.ts — both — harm (read): A drift
  fails a unit test: runtime/__tests__/common/app-process.test.ts:22 compares the dev scripts and
  :43 the Makefile's offsets with buildPorts. — change: None, but the env file's path inside that
  test (P2). — finder: leave; second reader: confirmed → leave: The Makefile's + 2 and + 3 (122,
  125) and the two dev scripts are copies in files that cannot import buildPorts, and
  app-process.test.ts compares each with it (22-39 the scripts, 43-56 the Makefile). This is the
  form one-source-per-fact asks for. Only the env file's path inside that test is open (P2).

- P14 [apps-runtime-scripts] ssl { rejectUnauthorized: false } — places:
  kernel/data/database.client.ts:52; runtime/resources/database.resource.ts:31;
  runtime/__tests__/testing/e2e/e2e.test-setup.ts:38 — shared name: none; sslByKind,
  runtime/resources/database.resource.ts:29, holds the Lambdas' alone — trunk — harm (read): None:
  each is unchecked for its own reason and goes at its own time (a process has no CA file, a Lambda
  in floci trusts no floci CA, the setup starts before the CA is handed out), as each WORKAROUND
  says. — change: None. — finder: leave; second reader: confirmed → leave: The three places are
  there, each under its own WORKAROUND with its own reason and its own end: a process has no CA
  file, a Lambda in floci trusts no floci CA, the setup starts before the CA is handed out. They are
  three facts that go at different times.

- P15 [apps-runtime-scripts] The credentials floci takes, 'test', and its region 'us-east-1' —
  places: runtime/common/app-env.ts:120; vitest.config.ts:20;
  packages/aws/__tests__/testing/e2e/aws.test-layer.ts:15;
  packages/aws/__tests__/testing/e2e/aws.test-util.ts:5 — shared name: FLOCI_REGION of
  @alchemy.run/aws/Local/FlociServices, used by runtime/common/app-env.ts:122; e2eRegion,
  packages/aws/__tests__/testing/e2e/aws.test-util.ts:5, used by the e2e clients — trunk — harm
  (guessed): None for the credentials, as floci takes any. A changed FLOCI_REGION would leave the
  e2e clients signing for the old region; whether floci minds is not checked. — change: None. —
  finder: leave; second reader: confirmed → leave: The credentials are arbitrary, as floci takes
  any; the stack's own secret is another text ('floci-secret-access-key', app-env.ts:129), which
  shows no agreement is needed. The region equals FLOCI_REGION ('us-east-1') today, and the
  project's instructions let packages/ import Alchemy only inside a client's or a queue list's
  static, so the test support keeps its own. If it ever matters, the setup could provide the region
  as it provides awsEndpoint.

- P16 [apps-runtime-scripts] The project's name, 'app-template' — places:
  runtime/common/project-name.ts:2; Makefile:17; apps/rest-api/api.http.ts:15;
  .github/workflows/ci.yml (STAGE=app-template_ci); runtime/resources/database.resource.ts:40
  ('app_template') — shared name: projectName, runtime/common/project-name.ts:2, used by
  runtime/app.stack.ts:156 and runtime/app.e2e.stack.ts:26 — both — harm (read): None found: nothing
  reads one against another. The stacks' name, a stage's first part, the api's title and the
  database's name are four names that share a word, and changing the stack's or the database's name
  replaces deployed resources. — change: None. — finder: leave; second reader: confirmed → leave:
  projectName names the stacks, APP_NAME a stage's first part, HttpApi.make's id the contract, and
  'app_template' the database. Nothing compares one with another, each changes for its own reason,
  and tying them would let a rename replace deployed resources.

- P17 [apps-runtime-scripts] The page's ids 'root' and 'state'; the api's /health answer 'ok' —
  places: apps/web/app/web-page.ts:8; apps/web/index.html:9; apps/web/app/web-page.ts:11;
  apps/rest-api/health/health.http.ts:6; apps/api/health/health.handler.ts:7 — shared name: rootId
  and stateId, apps/web/app/web-page.ts:8 and :11, used by apps/web/app/main.ts and
  apps/web/__tests__/web.layer.test.ts — trunk — harm (read): A drift of the ids fails
  web.layer.test.ts:46 and :53, which read the real index.html; a drift of 'ok' fails the type
  check. — change: None. — finder: leave; second reader: confirmed → leave: index.html cannot import
  rootId, and web.layer.test.ts reads the page by that name; the health handler's 'ok' is held by
  the endpoint's literal type. The same two web files do hold a real repeat the reader missed: the
  checking paragraph (see missed).

- P18 [apps-runtime-scripts] Wire names, limits and command lines written out in tests:
  'user_secret', 31_536_000 s, 20_000 and 20_001 characters, model ids, the health texts, '-c
  runtime/app.stack.ts', '--stage=app-template_main', '.alchemy/app.env', the raw 'queued' or
  'started' of runs — places: apps/api/__tests__/identity/identity.handler.test.ts:19;
  apps/api/__tests__/identity/identity.handler.test.ts:44;
  apps/api/__tests__/testing/api.test-layer.ts:60; apps/api/__tests__/chat/chat.handler.test.ts:102;
  apps/api/__tests__/chat/chat.handler.test.ts:179;
  apps/web/__tests__/features/health/health-panel.test.ts:19;
  apps/e2e/testing/stand.test-layer.ts:20; apps/e2e/api/chat.e2e.ts:336;
  scripts/__tests__/stage/deploy-app.command.test.ts:11;
  scripts/__tests__/stage/start-app.command.test.ts:17;
  scripts/__tests__/stage/stage-command.test.ts:6; scripts/__tests__/stage/reset.command.test.ts:17;
  scripts/__tests__/stage/test-e2e.command.test.ts:12 — shared name: Each has its source in the
  code: the cookie's key at apps/rest-api/identity/identity.middleware.ts:19, cookieMaxAge at
  apps/api/identity/identity.handler.ts:7, the text's limit at apps/rest-api/chat/chat.http.ts:60,
  llmModels at application/supporting/usage/domain/llm-usage/llm-usage.util.ts:9, appStack at
  scripts/stage/stage-command.ts:12 — both — harm (read): The reverse would be the harm: a test that
  read the code's own constant would stay green when the cookie, the limit or the stack's path
  changes by mistake. — change: None. — finder: leave; second reader: corrected → leave: Right that
  these literals must not read the code's own constants: a test states by value what a browser,
  Alchemy's CLI or a row must hold. One part is a different question: the scripts' tests repeat
  their own fixtures across files. That does not call for the code's appStack, but for one shared
  test fixture beside the `alchemy` argv already in scripts/__tests__/testing/alchemy.test-util.ts
  (see missed). The rest stays as it is.

## Refuted or corrected by the second reader

- A1: corrected → unify: The 18 places are real, the trunk's, and one fact (set at the insert, never
  by an update). SchemaField is importable from each model file, since domain/ may import
  @app-template/packages/schema. The change should keep each field's type: FieldExcept takes the
  keys and returns a generic function of the schema
  (repos/effect/packages/effect/src/schema/VariantSchema.ts:454-458), and a static holds that
  function. Read, not compiled. The correction: .claude/rules/data/models.md:69-70 does more than
  show the form. Its Requirement says 'written inline', in a rule of Tier strict, and its example at
  :102 repeats it. So today's code obeys the rule, and the change is a rule change that needs the
  owner's word, not a cleanup. It also touches the never-filled field's line at
  application/CLAUDE.md:79-80 if the new static is named there. Only
  packages/schema/__tests__/schema-field.test.ts reads jsonUpdate, as the first reader said of
  production code. It is still the closest match to EntityOrder in this area.

- A6: corrected → leave: The three places are right and the form is the trunk's. It is two library
  calls, under the brief's bar of three steps, and .claude/rules/effect/modules.md:48 gives this
  very form (Effect.filterOrFail over Arr.isReadonlyArrayNonEmpty). At chat.repository.ts:124-126 an
  Effect.asVoid stands between the two calls, so the copies are not one literal pipe. A new DbQuery
  static would rename what a rule already prescribes, and the text to change with it is
  docs/knowledge/database.md:248-250. Nothing drifts today.

- A9: corrected → unsure: Both copies are the trunk's, and the field names do have a source
  (chat.events.ts:9). The change proposed is not the smallest: each handler can spread its event,
  `Effect.annotateLogs(title, { ...event })`, as buildSend does at
  packages/aws/queue/message-queue.ts:134, with no edit to the package. That adds _tag to the lines
  and so changes the expected annotations in the two handlers' tests. Moving it into buildConsume
  would gain something separate: the 'queue message failed' line is logged outside the handler, so
  today it carries no chat, message or user id. That gain is a change of behaviour. Both files are
  in apps/, outside area A.

- A10: corrected → leave: The difference is shown and as described: Schema.Int at run.table.ts:34-37
  and Schema.Natural at run.model.ts:20-24, both Int on the trunk. It does no harm: RunColumns
  decodes only in kernel/data/__e2e__/chat/run.table.e2e.ts, and every production read decodes
  through the domain's schema. The list is incomplete. Two more jsonb shapes are written the same
  way on both sides: RunFailure (run.table.ts:23 and run.model.ts:12) and ChatContext
  (chat.table.ts:12 and chat-context.model.ts:9). All three follow application/CLAUDE.md:28-30,
  where the model declares again what its table declares.

- A13: corrected → leave: The verdict holds, but the stated reason, that a changed constant fails
  these tests, is not true of all nine.
  application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:466 (and :468, not listed) passes
  the statuses as the count's input, and chat-context-summariser.test.ts:17 is only part of the
  input cut that the test hands back to itself at :44. Neither fails if activeRunStatuses or
  summaryLead changes. They are still rightly literal: the first tests that the where filters by the
  list it is given, the second only needs some text. The other seven are expected values, which
  one-source-per-fact says are no copy (simplicity.md:69-70).

- A14: corrected → unify: The rule decides it: test-support-lives-with-its-users says 'When a second
  file needs one of these, it moves, once, to the shared support nearest both files'
  (.claude/rules/tests/doubles.md:76-77, Tier form). The lab already lists it as open at
  lab.md:9673, where the four doubles named are usagesRefusing, budgetsPassing, chatsReading and
  idsOf. So the first reader's list lacks two: chatsReading (ask test :59, retry test :57) and idsOf
  (ask test :64, retry test :62). limitReached, usagesRefusing and budgetsPassing stand in three
  files, limitsPassing in two. The trunk held limitReached, usagesRefusing and budgetsPassing once
  within chat's tests, so those copies are the lab's. The home is
  application/core/chat/__tests__/testing/. Tests only, no effect on behaviour.

- K1: corrected → unify: Only the path is a copy; the three pieces of advice are not one fact.
  kernel/config/app-env.ts:84 and scripts/scripts-app-env.ts:9 both join `.alchemy/` with
  appEnvFileName, and scripts already imports kernel/config, so exporting the joined path there and
  reading it in both is legal and small. The texts differ because the readers differ: the web's
  (apps/web/vite.config.ts:33) names MODE=local because the app is being started by hand, and
  scripts' (scripts-app-env.ts:14) lists the modes that write the file. The kernel's text is
  incomplete for MODE=stack, not contradictory. Rewording it would touch more than the reader says:
  kernel/config/__tests__/app-env.test.ts:37, plus docs/knowledge/tooling.md:199 and :420, which
  quote it. The web cannot import the kernel. packages/ui/config, which kernel/config/app-env.ts
  already imports for WebEnv, could hold the path for all three. The web's text is held by
  apps/web/__tests__/vite.config.test.ts:84. Other copies that cannot import a name: the `dev`
  scripts of apps/{api,workers,web}/package.json and .misc/claude/postgres-mcp.sh:11. Unify the path
  in kernel and scripts; leave the advice.

- K4: corrected → leave: The difference is real: Schema.Int at kernel/data/chat/run.table.ts:34-37,
  Schema.Natural in application/core/chat/domain/run/run.model.ts:19-25, both Int at the merge base.
  But it does not break one-source-per-fact as the reader says. That rule exempts a copy when a
  decode by the source's own definition on the way between them refuses every difference. Here every
  write is encoded by the model (encodeInsert, makeUpdate) and every read decoded by it
  (chat.repository.ts:79, message.repository.ts:116, run.repository.ts:76 and :121). The only decode
  by the table's RunColumns is in kernel/data/__e2e__/chat/run.table.e2e.ts; message.repository.ts
  uses it as a type alone, where Int and Natural are both number. kernel/CLAUDE.md requires the
  separate declaration. Changing the four to Natural is harmless tidying that no run needs.

- K5: corrected → unsure: The dependency is real: Duration.seconds(45) at
  kernel/data/database.client.ts:70, and apiDeadline = 60 s tied to it only by the comment in
  runtime/apps/api-deadline.ts:4. The proposed home is wrong. api-deadline.ts is imported by
  runtime/apps/web.app.ts:12, which runtime/app.stack.ts:11 imports statically. runtime/CLAUDE.md
  limits the stack's static graph to the kernel's /config and /data/migrations and lets only a
  Lambda's file import kernel/data. Reading a static of DatabaseClient there would break that line.
  If the wait gets a name, it belongs in kernel/config, which both kernel/data and runtime may
  import. The literal 45 stands once in code, so this is a derived bound and not a second copy. The
  margin is a number the owner should choose, and the same value is also the edge's readTimeout
  (web.app.ts:38).

- K12: corrected → leave: Right for the timeouts and S3's limits: 5 MiB and 1,000 are S3's facts,
  partSize and deleteBatchSize are unexported, and a test reading them would prove nothing. For the
  parent user the list is short and the reason incomplete. createdAt: new Date(0) stands 15 times in
  five kernel e2e files (chat.table 29, 41, 63; message.table 37, 52, 80, 81; run.table 65, 66;
  llm-usage.table 56, 79, 92; user.table 26, 42, 54). The date is arbitrary, so the value itself
  needs no name. The repeated step is another matter: test-support-lives-with-its-users counts
  writing a parent row as a helper, to be moved once to shared support when a second file needs it.
  That step is listed under missed.

- P1: corrected → unify: 60_000 stands at chat.e2e.ts:236, :283 and :340, and the delete case
  (343-402) polls twice (359, 365) with no time of its own, so vitest.config.ts:26's 30_000 applies.
  The list misses one more case: the journey's first case (30-69) also polls twice (46, 52) with no
  time, so its polls alone may take the whole 30 s; its stand is built outside it, under `timeout:
  '60 seconds'` at line 29. That 60 s bounds the layer's build, a different fact, and must not take
  the new name. Smallest change: one constant beside pollTimeout (line 18), passed to the three
  cases, the delete case and the first journey case. The difference is read in the text; no run
  showed a timeout. Trunk's.

- P2: corrected → unify: The real copies are the three dev scripts, postgres-mcp.sh:11,
  vite.config.ts:33 (an error text) and the test literal app-process.test.ts:19.
  kernel/config/app-env.ts:84 and scripts/scripts-app-env.ts:9 read appEnvFileName, so they are
  uses, not copies. A rename would not pass unseen everywhere:
  kernel/config/__tests__/app-env.test.ts:37, reset.command.test.ts:43 and
  start-app.command.test.ts:70 expect the literal and would fail. None of them points at the dev
  scripts or the MCP script, and app-process.test.ts:19 compares one copy with another, so the gap
  is real: nothing compares those files with the source, which one-source-per-fact asks. The
  proposed change (two test files: build settingsFile from appEnvFileName, add the web's script and
  the MCP script's path) is right.

- P5: corrected → unify: Both defaults are there (config-stage.ts:28, start-app.command.ts:19), the
  trunk's, and scripts already imports AppMode from the kernel's /config, so the layering allows the
  shared name. The place missed is the flag's own help text, start-app.command.ts:17, which ends
  'Default: dev': the change must build that text from the constant too, or the help goes stale. Low
  harm: start-app always passes its mode, so the kernel's default acts only on a bare alchemy
  command.

- P7: corrected → unsure: Both helpers exist and share a name, but they are not the same function:
  the setup's (e2e.test-setup.ts:24) takes a Redacted URL, sets sslmode=require and returns a plain
  string; the other (postgres.test-layer.ts:15) takes a string and returns a Redacted. The shared
  part is two calls of the URL API, with no value of the project's in it. Exporting one makes the
  setup unwrap the result and then parse it again to add sslmode. test-support-lives-with-its-users
  (form) does point to one home and the setup already imports that entry, but the gain is about one
  line and no concrete harm was found.

- P9: corrected → leave: 45 s is written in code once (database.client.ts:70); api-deadline.ts:4
  repeats it in prose, and 60 s is another fact, already named apiDeadline and read by both of its
  users. chat.queues.ts:33 does not belong here: its two minutes are explained by how long a title
  takes (line 30), not by the database's wait. What remains is a relation between two limits, stated
  in a comment. It is no repeated value, and a new export for it buys little.

- P11: corrected → unify: The 16 copies are there. The missing evidence is that this predicate has
  already changed once: the trunk writes `argv[0] === 'make' || …` in all 7 of its copies, and the
  lab had to rewrite each as `Arr.contains(argv, 'make')`, since the recorder now puts the
  environment variables before the program (buildReset, lines 36-44). A copy left in the old form
  would match no reset, and where a case expects [] it would pass while the stage is destroyed.
  Cases that expect buildReset(a) would fail, so a drift shows in part. one-source-per-fact (strict)
  covers a formula; test-support-lives-with-its-users (form) speaks against one-call helpers but
  lets a file declare its constants, and a predicate given to Arr.filter reads no recorder. One file
  constant, this test file alone.

- P18: corrected → leave: Right that these literals must not read the code's own constants: a test
  states by value what a browser, Alchemy's CLI or a row must hold. One part is a different
  question: the scripts' tests repeat their own fixtures across files. That does not call for the
  code's appStack, but for one shared test fixture beside the `alchemy` argv already in
  scripts/__tests__/testing/alchemy.test-util.ts (see missed). The rest stays as it is.

## Named by the second readers as not listed

- [application] A reply's usage fixture, an existing shared name not used:
  application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:44-50 and
  application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:63-69 each write { cacheReadTokens:
  100, cacheWriteTokens: 20, model: 'claude-sonnet-5-5', outputTokens: 5, promptTokens: 130 }, which
  is exactly runUsage at application/core/chat/__tests__/testing/chat.test-fixture.ts:51. It is a
  fixture, not an expected value taken from the code, and test-support-lives-with-its-users asks
  that the shared support be searched first: unify. No e2e file of chat imports that fixture file
  today.

- [application] The seed of a user with two untitled chats, written twice:
  application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:53-66 and
  application/core/chat/__e2e__/infra/data/run.repository.e2e.ts:82-98 insert the same rows but for
  the ids and the time, the second adding two messages. A shared e2e helper is due by the same rule
  (form): unify, tests only.

- [application] The user 'who owns nothing here', UserId …0011, under three names:
  application/core/chat/__tests__/controllers/user-chat-controller.test.ts:21 and
  application/core/chat/__tests__/use-cases/title-chat.use-case.test.ts:19 (stranger),
  application/core/chat/__e2e__/infra/data/message.repository.e2e.ts:40 (strangerId) and
  application/core/chat/__e2e__/infra/data/chat.repository.e2e.ts:32 (bob). The owner beside it has
  a shared fixture (owner, chat.test-fixture.ts:35) and this one has none: unify at least the two
  unit tests, low value.

- [application] A price of each kind of token, the same four numbers with the same comment:
  application/supporting/usage/__tests__/domain/llm-usage/llm-usage-cost.test.ts:5-11 and
  application/supporting/usage/__tests__/domain/llm-usage/llm-usage-pricing.test.ts:17-23. It is a
  fixture two files need, so by the rule it moves to
  application/supporting/usage/__tests__/testing/; it must stay a literal there and not read
  llmPriceDefaults, as the expected costs are computed from it: unify, low value.

- [application] The option 'at most this many rows' added by hand to SelectOptionsOf, which holds
  the order alone (kernel/data/relations.ts:31):
  application/core/chat/infra/data/chat.repository.ts:75,
  application/core/chat/infra/data/message.repository.ts:111 and
  application/supporting/usage/infra/data/llm-usage.repository.ts:66. Usage's limit is required on
  purpose (lab.md:1127) and the other two are private reads where it is optional, so only chat's two
  are truly alike: unsure, leaning to leave.

- [application] The step from a where to a statement's condition, DbFilter.encode(<table>,
  Where.encode(where)), written nine times or fewer by table: eight places at chat.repository.ts:88
  and :122, run.repository.ts:73, :108 and :118, llm-price.repository.ts:62 and :97,
  llm-usage.repository.ts:97. It is two calls, application/CLAUDE.md:93-97 names both, and the lab
  records the owner's word on this form (lab.md:7674, part 331): leave, listed so it is not found
  again as new.

- [application] The purpose a call is billed for, LlmUsagePurpose.make('<purpose>' satisfies
  ChatAssistantPurpose), written at application/core/chat/services/chat-context-summariser.ts:41,
  application/core/chat/use-cases/reply-to-message.use-case.ts:108 and
  application/core/chat/use-cases/title-chat.use-case.ts:57. Each writes a different value once and
  tsc checks it against the closed type at chat-assistant.llm.ts:24, so no fact has two copies:
  leave.

- [application] The ids of an event built from a record, { ...Struct.pick(<record>, ['chatId',
  'userId']), messageId }, at application/core/chat/use-cases/ask-message.use-case.ts:95 and
  application/core/chat/use-cases/retry-message.use-case.ts:70-73, and turned back into a where ({
  chatId, id: event.messageId, userId }) at apps/queues/chat/chat-initialized.handler.ts:16-20 and
  apps/queues/chat/reply-to-message.handler.ts:15-19. The two sends read the message's id from
  different fields (message.id, queued.userMessageId) and the event classes check the fields: leave.

- [application] Two pairs that look alike and mean different things, both leave: a user's period and
  the global budget's term have the same two fields and the same length of a day
  (application/supporting/usage/domain/llm-usage-period/llm-usage-period.model.ts:7 and
  llm-usage-period-state.ts:7, against
  application/supporting/usage/domain/llm-usage-global-budget-term/llm-usage-global-budget-term.model.ts:7
  and llm-usage-global-budget-term-state.ts:10), but one is 24 hours from the first usage and the
  other a UTC day; and the two checks at llm-usage-totals-policy.ts:28 and :46 compare a spend with
  two limits and fail with two errors.

- [kernel-packages] Reading a defect off an effect, Effect.catchDefect((defect) =>
  Effect.succeed(defect)): a shared name exists, defectOf
  (application/core/chat/__tests__/testing/chat.test-util.ts:54), but only two chat model tests use
  it. The same step is inline in kernel/llm/__tests__/llm.client.test.ts:172,
  packages/config/__tests__/config-fields.test.ts:119,
  packages/config/__tests__/writer/config-writer.test.ts:186,
  packages/schema/__tests__/schema-field.test.ts:62,
  packages/schema/__tests__/schema-row-codec.test.ts:81 and :110, and in application at
  ask-message.use-case.test.ts:216, retry-message.use-case.test.ts:175,
  title-chat.use-case.test.ts:159, run.repository.e2e.ts:399, user.repository.e2e.ts:110 and :124,
  user-llm-usage-meter.test.ts:302. Suggested verdict unify: move defectOf to packages/testing,
  which all of them can import; no wrong result today.

- [kernel-packages] Writing the parent user row, db.insert(users).values({ createdAt: new Date(0),
  id: userId }): 11 single inserts across kernel/data/__e2e__/chat/chat.table.e2e.ts:29, 41, 63,
  message.table.e2e.ts:37, 52, llm/llm-usage.table.e2e.ts:56, 79, 92 and user/user.table.e2e.ts:26,
  42, 54, with two-user forms at message.table.e2e.ts:80 and run.table.e2e.ts:65. Two application
  e2e files each have their own seedUsers (chat.repository.e2e.ts:38,
  llm-usage.repository.e2e.ts:92). Suggested verdict unsure: test-support-lives-with-its-users asks
  for one shared helper, for example in kernel/data/__tests__/testing/e2e, but it is setup and not a
  fact that changes.

- [kernel-packages] The check of which constraint refused a statement,
  assert.strictEqual(error.reason._tag, ...) then assert.include(String(error.reason.cause),
  '<constraint>'): 19 places in kernel/data/__e2e__ (chat.table.e2e.ts:45, 56;
  message.table.e2e.ts:45, 72, 92; run.table.e2e.ts:116, 161, 177, 193, 211, 225, 256, 276;
  llm-price.table.e2e.ts:42, 56; llm-usage.table.e2e.ts:61, 72, 85; user.table.e2e.ts:47). The
  shared flipSqlError (packages/db/__tests__/testing/e2e/sql-error.test-util.ts) stops one step
  short of it. Suggested verdict unsure: how the constraint's name is read off the driver's error is
  one fact in 19 places, while the constraint names are rightly literal.

- [kernel-packages] The shapes of the other two JSON columns, declared in the table and in the model
  as K4's is: RunFailure at kernel/data/chat/run.table.ts:24 and
  application/core/chat/domain/run/run.model.ts:12, ChatContext at kernel/data/chat/chat.table.ts:12
  and application/core/chat/domain/chat-context/chat-context.model.ts:9. Suggested verdict leave:
  kernel/CLAUDE.md requires the separate declaration, and every row passes through the model's codec
  both ways.

- [kernel-packages] The migrations folder: kernel/data/data-migrations.ts:4 names it as
  migrationsFolder, and kernel/data/drizzle.config.ts:9 writes 'kernel/data/migrations' again, as do
  bunfig.toml:71 and Makefile:79. If only one moved, drizzle-kit would write new migrations where
  the deploy does not read them. Suggested verdict leave: drizzle.config.ts resolves its path
  against the root and is a tool's configuration, and the other two cannot import a name.

- [kernel-packages] floci's dummy credentials 'test':
  packages/aws/__tests__/testing/e2e/aws.test-layer.ts:15, vitest.config.ts:19 and
  runtime/common/app-env.ts:120. Beside them, the region 'us-east-1' at
  packages/aws/__tests__/testing/e2e/aws.test-util.ts:5, where runtime/common/app-env.ts:122 reads
  Alchemy's FLOCI_REGION. Suggested verdict leave: floci accepts any credentials, so those are alike
  by chance; e2eRegion is the only one that could read the library's name.

- [kernel-packages] The unchecked database certificate, { rejectUnauthorized: false }:
  kernel/data/database.client.ts:52, runtime/resources/database.resource.ts:31 and
  runtime/__tests__/testing/e2e/e2e.test-setup.ts:38. Suggested verdict leave: each stands for its
  own host with its own reason (the first two under their own WORKAROUND notes, the third under one
  about the e2e setup), so each goes at a different time.

- [kernel-packages] A timestamp column with a time zone, timestamp({ withTimezone: true
  }).notNull(): kernel/data/llm/llm-usage.table.ts:55 (periodStartedAt) repeats the builder in
  packages/db/db-column.ts:17 and :19. Suggested verdict leave: DbColumn names the columns every
  table has, and periodStartedAt is one table's own; a shared name is due only when a second table
  needs another time.

- [apps-runtime-scripts] The paragraph shown while the api has not answered, `h.p.attr('class',
  'health').children(checkingText)`, is written at apps/web/app/web-page.ts:23 (the server's
  fallback) and apps/web/features/health/health-panel.ts:43 (the browser's onInitial). Only its text
  is shared (checkingText, health-panel.ts:31), so a class or element changed in one makes the
  server's page differ from the browser's first render; web.layer.test.ts:47 checks the server's
  copy alone. Trunk's. Unify: health-panel.ts exports the view, web-page.ts calls it.

- [apps-runtime-scripts] The app stack's argv, `['-c', 'runtime/app.stack.ts']`, is a test fixture
  written in four files: scripts/__tests__/stage/deploy-app.command.test.ts:11,
  start-app.command.test.ts:17, stage-command.test.ts:6 and reset.command.test.ts:30 and :90; the
  e2e stack's is in stage-command.test.ts:7, reset.command.test.ts:31 and
  test-e2e.command.test.ts:25 and :59. The `alchemy` argv they are joined to already has its shared
  home, scripts/__tests__/testing/alchemy.test-util.ts:2. Trunk's. Unify by
  test-support-lives-with-its-users (form): a literal beside that fixture, never the code's own
  constant; a drift fails loudly, so the harm is small.

- [apps-runtime-scripts] The tree's `.env` content and stage of the scripts' tests,
  `STAGE="app-template_main"\n` and `--stage=app-template_main`, are declared again in
  reset.command.test.ts:17-18 (its content also at :39 and :80), test-e2e.command.test.ts:12-13 and
  deploy-app.command.test.ts:50. Unify with the fixture above, in
  scripts/__tests__/testing/cli.test-layer.ts, which holds layerDotEnvTest; form only, small harm.

- [apps-runtime-scripts] The path of a tree's `.env` is built five times in
  scripts/worktree/worktree.service.ts: path.join(main, '.env') at :194 and :200,
  path.join(other.tree, '.env') at :209 and :214, and :245. In the first two pairs one line reads
  the file and the other names it in the error, so a changed line would make WorktreeEnvInvalidError
  name a file that was not read. Unsure, leaning leave: `.env` is a fixed convention, and a local
  `const` per pair would be the whole change.

- [apps-runtime-scripts] The route piece '/chats/:chatId' is written eight times in
  apps/rest-api/chat/chat.http.ts (29, 34, 40, 44, 49, 64, 75, 80), while its params are named once
  (chatPath, :24). Leave: each endpoint reads whole as the wire's path, and openapi.json's snapshot
  test shows any change of one.

## Not judged

- application not judged: I read every source file of application/. The tests I judged only in part:
  I read most of the testing/ support files (not chat-repository.test-fake.ts nor
  user.test-fixture.ts), and searched the other test and e2e files by grep for constants, literals
  and doubles, without reading them whole. Outside application/ I read the chat, usage, llm and user
  tables, data-where, kernel/llm, the queue class, packages/schema and packages/db in part, the two
  queue handlers, the chat and usage HTTP files, runtime/apps and two runtime templates, only to
  follow a value. The rest of apps/, packages/, scripts/, runtime/ and kernel/ belongs to other
  areas. openapi.json, api.generated.ts and the migrations were left out of the searches as
  generated. Of the rules I read one-source-per-fact, one-concept-one-form, minimal-inside-each-unit
  and test-checks-a-requirement in part, each cut off by the length of my search, and only matching
  lines of data/models.md and data/repositories.md. I read docs/tickets only to learn what the owner
  had already decided.

- kernel-packages not judged: Not read: kernel/data/migrations/*/snapshot.json (generated);
  package.json and tsconfig.json of both workspaces; kernel/data/__tests__/data-where.test.ts,
  kernel/llm/__tests__/llm-call.test.ts, packages/config/__tests__/writer/config-writer.test.ts,
  packages/schema/__tests__/schema-model, schema-row-codec and schema-union tests,
  packages/aws/queue/__tests__/queue-poll, queues and message-queue tests, which I saw only through
  searches. Read in part: the other tests and e2e files of kernel/ and packages/. Outside my area I
  read only the files a candidate value led to, so copies that live wholly in application/, apps/,
  runtime/ or scripts/ are not reported here: for example, the two handlers in apps/queues/chat/
  annotate their logs with the same three ids (chat-initialized.handler.ts:29,
  reply-to-message.handler.ts:37). Origins were checked by git blame or git grep at 4e31a77c48 for a
  sample of places per item, not for each line. make review-rules was not run: I read the text of
  one-source-per-fact and effect-model-variants, and only the opening lines of the other three rules
  named in the task.

- apps-runtime-scripts not judged: Not read whole:
  scripts/__tests__/worktree/create-worktree.command.test.ts past line 130 and
  remove-worktree.command.test.ts past line 330 (searched for repeated literals only);
  apps/rest-api/openapi.json and apps/web/shared/api.generated.ts (generated). Outside my area I
  read only the files a candidate value led to in application/, kernel/ and packages/, and I did not
  look for copies that live wholly there. One seen in passing and not judged: activeRunStatuses is
  declared at both kernel/data/chat/run.table.ts:98 and
  application/core/chat/domain/run/run.model.ts. I read .env.example, bunfig.toml, vitest.config.ts,
  ci.yml and .misc/claude/postgres-mcp.sh only for copies of the values above.
