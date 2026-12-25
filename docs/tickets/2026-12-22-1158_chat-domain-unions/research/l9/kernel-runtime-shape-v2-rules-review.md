# L9's Shape, second draft: its instruction texts read against the rules for rules

What one `reviewer` (`opus medium`, 166,136 tokens, 25 tool calls) returned on 2026-12-24
for the four small diffs of [kernel-runtime-shape-v2.md](kernel-runtime-shape-v2.md):
`rule-choices-v2.diff`, `rule-scopes-v2.diff`, `claude-line-v2.diff`, and the Shape's claims
about them. Under each finding: how the main session ended it (`review.md`, step 4). No
refuter read it; "claimed" is the reviewer's own mark.

## Findings

### 1 — `effect-module-for-the-shape`, the added item (strict)

- **Rule:** `one-home-per-requirement`: "Two rules never state one requirement".
- **What:** the item restates the condition and the outcome of the item added to
  `choice-over-a-closed-set-is-total` ("every arm takes the same arguments, or none, is a
  table"), where the first review's end asked it to leave the case to the rule on choices.
  Naming that rule by its id is no way out: `rule-reads-whole-alone` says a rule names "no
  other rule".
- **Harm:** a later fix of one copy leaves the other wrong.
- **End:** fixed in `rule-choices-v3.diff`, the reviewer's wording: "A choice written as a
  table keyed by the literal, its rows functions or effects included, is outside the
  `Match.value` clause; whether a choice is a match or a table is not decided here."

### 2 — `choice-over-a-closed-set-is-total`, "every arm takes the same arguments, or none" (strict)

- **Rule:** `line-read-two-ways-has-an-example`.
- **What:** an "arm" can be a match's arm, and `() => publish(site, key)` always takes
  none, so the condition excludes nothing. Wrongly admitted:
  `{ dev: () => preview(site), prod: () => publish(site, key) }[stage]()`.
- **End:** fixed in `rule-choices-v3.diff`, one text with finding 3: the item speaks of
  rows and of one call that fits every row, and its example is the refused form.

### 3 — the same item, "a key's literal" (strict)

- **Rule:** the same.
- **What:** the rule's Subject gives "a status" as a key's literal, and a status can also
  tell a union's variants apart. Wrongly refused then: `ApiRun.match({ completed: () =>
  true, … })` (`apps/e2e/api/chat.e2e.ts:19`) and the match over `author`
  (`application/core/chat/infra/data/message.repository.ts:61`), whose every arm takes
  nothing. "The flow that asks for a row" also misses `refusalByKind`, read in a getter.
- **End:** fixed in `rule-choices-v3.diff`: "a plain key (`stage`, never a field that tells
  a union's variants apart)", and "the code that asks for a row". The reviewer's example
  named `Match.value`; the main session wrote it without a library's name, as the rule is
  a principle.

### 4 — `application/CLAUDE.md`, the shortened clause (strict, claimed)

- **Rule:** `tier-sets-how-a-rule-is-read`: a requirement agents "miss where it binds".
- **What:** the clause is true of the entry, which exports neither name after the step.
  But `kernel/package.json:13` still exports `./data/migrations`, and no other instruction
  line keeps `services/`, `use-cases/` and `controllers/` off it; the Shape's "review holds
  it" would have no line to hold it by.
- **End:** fixed in `claude-line-v3.diff`: "… and of `@app-template/kernel/data` no
  `Database…` name, nor its `/migrations` entry." Seen by the main session:
  `kernel/package.json:13` holds that export.

### 5 — the Shape, question 2, "The others stay" (form, claimed)

- **Rule:** `rule-loads-where-it-can-be-broken`: "globs over every kind of file where any
  of its rules can be broken".
- **What:** `.claude/rules/principles/deliveries.md` falls under the same reasoning for
  `kernel/`: the Shape's one ground for keeping it is the queue package, and no kernel file
  imports it. `runtime/` is arguable, as it sets up the workers' Lambdas.
- **End:** a `Later` line, not a third file in question 2: the reviewer read no rule of
  that file against the kernel's files one by one, and the main session read one,
  `started-work-always-ends`, whose Subject is "each unit on the path" of started work; a
  unit of `kernel/llm` is on a Run's path, though the write that ends the Run is the use
  case's. Asked at L9's close.

## Checked with no finding

- **The eight places** of question 1: both the second wording and the third admit all
  eight, by reading each in the copy: `stateByKind` and `serverByCommand` (functions of no
  argument), `databaseOutputByKind`, `appsByShape`, `webByKind` and `refusalByKind` (one
  call fits every row), `shapeByKind` (a config), `stage.service.ts:90` (an effect).
- **The code as it stands:** no table calls its rows while it is built, none has rows that
  need different arguments, and no `Match.value`, `Match.when` or `Match.valueTags` is over
  a plain key.
- **The first review's ends** RD2, RD4 and D4 are met.
- **Line counts**, `make doc-lint` exit 0 in the reviewer's copy with the second wording:
  `choices.md` 63, `modules.md` 112, `arguments.md` 55, `module-flows.md` 48. With the third
  wording, by the main session: 65 and 111 lines, none of the added lines over 100 columns;
  `make doc-lint` in an export without `docs/tickets/` reports two errors, both
  `README.md`'s paths into that folder, none on a rule file.
- **Scopes**, by `make review-rules` with `rule-scopes-v2.diff` applied: `llm-call.ts`,
  `db-filter.ts` and `app.stack.ts` list neither file; `file.repository.ts` lists
  `arguments.md` alone. `argument-shapes-derive-from-the-model` can be broken under those
  folders in `kernel/data/file/` alone; `sync-call-or-event` and
  `cross-module-flow-is-one-use-case` by no file there. The diff meets the scope rule.
- **Other lines** on `relations` or `migrationsFolder`: none repeats the ban or turns
  false.

## Not judged

Option (a)'s diff, L9's code diff, the Shape's other rows and decisions, and `make
doc-lint` over the stacked `application/CLAUDE.md` (113 lines there by `wc`).
