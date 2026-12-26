<!--
Reviewer-only.
Title: a commit's subject line (gitmoji, type(scope), imperative, at most 50 characters past the prefix).
Self-check: [x] title; [x] `make check` at 8e827643c6, exit 0 (lint 365 files, unit 87 files and 550 cases, e2e 20 files and 134 cases); [x] How to read; [x] no new dependency; [x] lab.md and docs/knowledge updated.
How to test: `make check` (Docker running, `make app-start`); the chat alone, `bun --bun vitest run --project unit application/core/chat` (25 files, 191 cases); the web's entry, remove apps/web/node_modules/.vite and run `bun --bun vitest run --project unit apps/web/__tests__/vite.config.test.ts`.
Both builds are in: the code, which the owner accepted, and the rules and docs. The lab skill's change follows in a PR of its own.
-->

## Summary

L3 brings what L2 taught into the chat module's code, then into the
rules and docs, in two builds. The code: the chat's code pass in seven
units, each a commit, and the web's page kept off `packages/config`
and `packages/schema`, so the workaround import of L2.83 is gone. The
rules and docs: 27 rule files, four `CLAUDE.md` files, `README.md` and
six files of `docs/knowledge` say what the chat now shows, for the
other modules to follow. No table, migration, `openapi.json`,
generated client or queue event changes.

## What changed

- A refusal is a `Result` everywhere in the chat: `RunLimitPolicy.ensureBelow`,
  and the reply's start, split into `RunPolicy.ensureActive` and
  `RunFactory.buildStartOutcome`, which builds the next Run of either outcome.
- `RunRepository.getOne` takes one plain where; an update's where requires its status.
- Every where on a chat is keyed by the chat's `id`, each unit writing its fields itself.
- The retry stores its Run by one insert, with no transaction.
- A choice over a union is a total match: `RunNotFoundError`'s text. The Run limit's
  setting reads its count by `Config.flatMap` only while its toggle is on (L3.17, a fix:
  a toggle on with a bad count names the count's key alone at start).
- `RunFields` sits beside its model.
- `WebEnv` sits behind `@app-template/packages/ui/config`; the page's index exports
  `apiRoute` and `ClassName` alone; the root `CLAUDE.md` lists `/config`.
- The rules: 139 become 142. Four are renamed (`one-repository-per-record`,
  `command-runs-in-its-use-case`, `status-move-is-a-typed-function`,
  `choice-over-a-closed-set-is-total`), three are new (`fields-by-status-are-a-union`,
  `domain-returns-no-event`, `generic-carries-the-variant`), 38 are edited; two files are
  new, `principles/arguments.md` and `principles/choices.md`.
- `application/CLAUDE.md` describes the chat's layout; the chat's two notes on its
  language model's adapter move to a new `application/core/chat/CLAUDE.md`.
- `docs/knowledge` (architecture, glossary, ai, roadmap, testing, tooling) and `README.md`
  say what the code does.

## How it works

How to read the code (the commits follow this order, L3.5 to L3.11, then L3.13, L3.14
and L3.17):

1. [`domain/run/run.model.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/domain/run/run.model.ts#L38-L47): the error's text by
   `Match.when` over its two keys, closed by `Match.exhaustive`; `RunFields` at
   [`:128`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/domain/run/run.model.ts#L128).
2. [`domain/run-limit/run-limit-policy.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/domain/run-limit/run-limit-policy.ts#L10):
   the limit's refusal as a `Result`, raised in
   [`services/run-limiter.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/services/run-limiter.ts#L48) by `Effect.fromResult`.
3. [`domain/run/run-factory.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/domain/run/run-factory.ts#L21-L68): `RunStartOutcome`
   and `buildStartOutcome`; its caller `withRun` in
   [`use-cases/reply-to-message.use-case.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/use-cases/reply-to-message.use-case.ts#L75-L76),
   which checks by `RunPolicy.ensureActive` and then only writes.
4. [`infra/data/run.repository.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/infra/data/run.repository.ts#L17-L44): `RunWhere`,
   `RunUpdateWhere` with its required status, `getOne`.
5. [`infra/settings/user-run-limit.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/infra/settings/user-run-limit.ts#L5-L30): the
   toggle with its default of `false`, then `Config.flatMap` with `Boolean.match`.
6. [`services/chat-context-reader.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/services/chat-context-reader.ts#L12) and
   [`use-cases/ask-message.use-case.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/use-cases/ask-message.use-case.ts#L23): the
   wheres keyed by the chat's `id`.
7. [`use-cases/retry-message.use-case.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/core/chat/use-cases/retry-message.use-case.ts#L55-L58):
   the chat's read, then the bare insert.
8. The web's entry: [`packages/ui/config/ui-web-env.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/packages/ui/config/ui-web-env.ts),
   [`packages/ui/index.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/packages/ui/index.ts#L1-L10) with its marker
   `WORKAROUND(vitejs/vite#23757)`, and the case that bundles the page's dependencies from an
   empty cache, [`apps/web/__tests__/vite.config.test.ts`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/apps/web/__tests__/vite.config.test.ts#L94-L101).
9. [`lab.md`, L3's Shape](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/docs/tickets/2026-12-22-1158_chat-domain-unions/lab.md#L462):
   the plan the seven units were built from, Decisions first.

How to read the rules and docs (L3.22, L3.23, then the review's fixes, L3.25):

1. What the owner read before they landed:
   [`research/l3/owner-table.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l3/owner-table.md),
   three questions and sixty rows, each with the rule it changes.
2. [`principles/business-rules.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/principles/business-rules.md): a rule of
   the domain is pure, a refusal a check and a build apart; a status move is a typed
   function; fields that differ by status or kind are a union.
3. [`principles/records.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/principles/records.md) and
   [`principles/flows.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/principles/flows.md): one repository per
   record, one use case per command, the controller forwarding it.
4. [`principles/writes.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/principles/writes.md),
   [`principles/choices.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/principles/choices.md) and
   [`principles/arguments.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/principles/arguments.md): a write
   that commits alone opens no transaction; a choice over a closed set is total; a where
   and an insert's fields derive from the model.
5. [`effect/modules.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/effect/modules.md) and
   [`effect/schemas.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/effect/schemas.md), then
   [`data/repositories.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/data/repositories.md) and
   [`data/models.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/rules/data/models.md): the Effect and Drizzle forms
   of the above.
6. [`application/CLAUDE.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/application/CLAUDE.md) and the root
   [`.claude/CLAUDE.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/.claude/CLAUDE.md): the facts of the layout.
7. [`docs/knowledge/architecture.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/docs/knowledge/architecture.md) and
   [`glossary.md`](https://github.com/khotei/app-template/blob/972c61cbbcb6565def79aebf0ab136942c90f725/docs/knowledge/glossary.md).

Library forms, in `repos/effect/packages/effect/src/` at the pin: `Config.flatMap`
`Config.ts:269`, `Boolean.match` `Boolean.ts:93`, `Match.when` `Match.ts:676`,
`Match.exhaustive` `:2386`, `Match.valueTags` `:481`, `Effect.fromResult` `Effect.ts:1964`,
`Schema.withDecodingDefault` `Schema.ts:6190`.

## Decisions

Decision: the retry's one insert opens no transaction, on the owner's
word, against `flow-commits-whole-or-writes-nothing` as it stands; the
rule's line changes in the step's second build. A process lost between
the insert and the send, or a defect in `RunRepository.insert` after
its statement (no input is known to cause one), leaves a queued Run
with no event, as one lost right after the commit did before.

Decision: `RunFactory` also builds a start's outcome, on the owner's
word; a factory with two jobs, against `unit-keeps-one-purpose`.

Decision: the error's text is a total match over an object pattern,
the first of its kind here (`git grep 'Match.exhaustive\|Match.defined'`
over the code found none before). The Run limit's toggle was built so
too (L3.9) and, on the owner's word, reads by `Config.flatMap` with
`Boolean.match` since L3.17.

Decision: the page stops reaching the two packages (option A of
research/web-deps/) over a substitution on the generated client, over
`encode` behind `/config/writer`, and over Vite's
`optimizeDeps.exclude`. The marker stays on the page's index on the
owner's word: the upstream issue is open, and a file of the page that
imports `effect/schema` ends a cold dev server again.

Decision: two `CLAUDE.md` lines change ahead of the lab's No-go on
instruction files, each on the owner's word: `/config` in the root's
line of entries, and the web's second import in `apps/CLAUDE.md`.

Decision: the owner's three answers on the rules (request.md part 236).
`flow-commits-whole-or-writes-nothing` no longer asks a transaction of
its own for a language model's answer stored afterwards; a model is a
union where its fields differ by its status or by a fixed kind; a
named schema is asked only where two fields share a whole rule, which
narrows his earlier "a field that carries a rule is a schema of its
own".

Decision: a status move of a record that is no union keeps its check
against the closed set of moves, on the owner's word (part 239); the
landed text had dropped it without a row in his table.

Decision: an insert may leave out a field the model gives a
constructor default, the rule bent to the accepted code
(`chats.insert({ userId })`), on the owner's word (part 239).

Decision: three changes landed with no row in the owner's table and
were named to him after: a transport's middleware is outside
`wrap-or-compose-by-who-needs-it`, which fields an insert takes, and a
recovery written at the step whose failure it catches. This corrects
L3.22's message, which says each changed line is a row of that table.

## Review

L3.25 (REVIEW), of L3.22 and L3.23: Intent, and Rules in two halves,
three reviewers, the main session reading the lines each finding
cites; 19 findings, none refuted. Fixed, fifteen: the status check
above; the insert's fields; a command over two modules called by its
handler; the example of a refusal, now a reorder; an answer that may
be empty against a named record's absence; `cancelOrder` as a command;
four wordings and examples; "a literal constant is camelCase";
`AnthropicConfig` as `@effect/ai-anthropic`'s; two lines of the
glossary and one of architecture.md. In the lab's Later, for L5: the
scope of `principles/arguments.md`, and three e2e files of
`kernel/data` named for a source they do not have. The texts were
reviewed three ways before they were built (41 findings, settled in
`research/l3/rules-v2-changes.md`).

L3.17 (OWNER), the setting's form, was read by the main session alone;
it stopped once on the one environment where the two forms differ (no
variable at all: the old form failed, the new reads no limit).

L3.13 (REVIEW), of L3.5 to L3.11: five passes (Intent, Hunt, Rules,
Design, Outside), each checked by a second reviewer; 17 findings, 16
confirmed, 1 refuted; no bug, no strict break. Fixed: a case that holds
the owner of the ask's and the retry's chat read; a line of
observability.md the retry's trace made inexact; a doc comment that
said its name; two unreachable fallbacks in test texts; two message
reads that spell their where. Corrected there: L3.10's "the chat's read
under another user: 3 failed" is the context reader's read alone.
Declined, in the lab's Later: the setting read by `Config.flatMap` (the
owner's), `RunNotFoundError` split in two (a served contract), a
non-empty status list.

L3.3 (REVIEW), of L3.2, one reviewer: no bug, no strict break. Fixed:
a roadmap question L3.2 settles, and a line of architecture.md.

L3.14 and L3.15 (OWNER) were read by the main session alone.

## Refs

Refs: docs/tickets/2026-12-22-1158_chat-domain-unions/

🤖 Generated with [Claude Code](https://claude.com/claude-code)
