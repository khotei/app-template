# The text of `red-test-questions-the-code-first`, checked against the rules for rules

What one `reviewer` (`opus medium`, a Rules pass) returned on 2026-12-24 for the rule text the
audit proposed as R-C ([plan.md](plan.md), section 3), which the owner allowed to land once an
agent had checked it (`request.md`, part 274, answer 7). Kept as returned; the rule is not
landed by this file.

## Findings

1. **rules-agree-where-they-meet (strict).** On: "is edited only where the change's request alters that requirement, or where the test is shown to be wrong", against minimal-inside-each-unit, test-checks-a-requirement and rule-tested-once-at-its-lowest-unit
   Must change: "only" forbids edits that three rules ask for. (a) .claude/rules/principles/simplicity.md, minimal-inside-each-unit: dead code "goes with its tests and doubles, without a proposal". That test is neither altered by a request nor wrong. (b) .claude/rules/tests/cases.md:56-74, rule-tested-once-at-its-lowest-unit: a case goes from the outer unit when a lower one holds its rule. (c) cases.md:31-34, test-checks-a-requirement: no case restates the code, so a red case of that kind is dropped. Fix: name (a) and (b) as outside the rule in Applicability; make (c) part of "shown wrong": "it misstates its requirement, or checks none".
2. **rules-agree-where-they-meet (strict).** On: "only where the change's request alters that requirement"
   Must change: behaviour-only-as-asked (.claude/rules/principles/simplicity.md) allows "only the behaviour its request names or a rule requires". A change made because a rule requires it can turn a test red with no word in the request, and the proposed text forbids editing that test. Fix: "what the change was asked to do, or a rule it follows, alters that requirement".
3. **line-read-two-ways-has-an-example (strict).** On: "a mechanical edit (a rename, a moved path) that leaves each assertion as it was"
   Must change: a renamed field edits the assertion's text and keeps what it checks. One reader exempts it, another does not. A new constructor argument in a test's setup is the same doubt. Fix: "leaves what each case checks as it was", with the example `order.total` -> `order.amount` over the same expected 90, never over a new one.
4. **line-read-two-ways-has-an-example (strict).** On: "A test written to fail first is outside it"
   Must change: a skeleton's test is `it.effect.fails` (.claude/agents/implementer.md:48-51). It passes before the bodies and goes red once the body works, so by the Subject's words it is a test that passed and now fails. Fix: "one marked as expected to fail and made plain by its code included".
5. **line-read-two-ways-has-an-example (strict).** On: Subject: "a test that passed before a change and fails after it"
   Must change: an agent that edits the code and the test in one go never sees the test red, and can read itself as outside the rule. That is the likeliest way to break it (my judgement, no run). Fix: "it passed before, and fails after the change or would if left as it was".
6. **rule-is-one-trait (strict).** On: "the code suspected first"
   Should change: that clause describes a thought, so it cannot be judged yes or no from a diff or a text. Fix: "the test is held right until it is shown wrong". It puts the burden of proof on the test, keeps the owner's sense, and is judged by the message. "The cause is found before the code or the test is edited" stays: it is his "first don't fix it, try to understand", and test-verdict-is-determined already uses "has its cause found and fixed" (.claude/rules/tests/verdicts.md:23-24).
7. **line-read-two-ways-has-an-example (strict).** On: "the change's message names the case and which of the two it was"
   Must change: "which of the two" can mean code or test, or altered requirement or wrong test. It can also be read as owed when only the code was fixed. Fix: "names each case so edited and which of these two reasons held, a wrong test with what showed it wrong".
8. **one-home-per-requirement and rule-loads-where-it-can-be-broken (strict): no break.** On: the last clause, the change's message
   It belongs in this rule; do not move it. (1) No message rule states it: decision-paragraph (.claude/rules/workflow/commits.md) asks a paragraph only for a "non-obvious choice". (2) set-and-loading.md says a rule a file can break binds "the message of a change to it, through that file", and keeps the file's scope. (3) Two rules already carry such a clause: behaviour-only-as-asked and two-rules-pull-apart. (4) It is what makes the rest checkable by a reviewer.
9. **rule-is-one-trait and tier-sets-how-a-rule-is-read (strict).** On: "Tier: strict." over the message clause
   Should change: editing the test over a real bug costs a bug, so that part is strict. A message that omits the case costs its reader. behaviour-only-as-asked marks its like clause form. Fix: "strict; form: what the change's message names". This is a judgement: two-rules-pull-apart keeps its message clause strict.
10. **rule-loads-where-it-can-be-broken (strict).** On: paths: of .claude/rules/tests/source.md
   The file is the right home. The rule is broken by editing a test file or its support, and it must be present while the source is edited; the six globs match both. cases.md and verdicts.md load only on test folders, so they would miss the source side. `make review-rules PATHS="application/core/chat/chat.service.ts"` lists tests/source.md and no other tests/ file. No tracked test or support file under __tests__/, __e2e__/, packages/testing or apps/e2e is other than .ts, but for apps/e2e's package.json and tsconfig.json. One gap: the root vitest.config.ts holds `exclude`, `include` and `testTimeout`, so an edit there can take a red test out of the run, and no glob matches it. Fix: add "/*.ts", as principles/comments.md does; it matches vitest.config.ts alone today (`ls *.ts`). The other two rules of the file then load there too, at no harm I see.
11. **line-read-two-ways-has-an-example (strict).** On: "The test (an assertion, an expected value, its setup, its deletion)"
   Should change: a skip and a loosened double also turn a test green and are not named. Fix: "its setup or a double, a skip, its removal".
12. **line-read-two-ways-has-an-example (strict).** On: "where the code broke the requirement the case checks, the code is fixed"
   Should change: one neutral example fixes the reading meant: a change drops an order's discount, and `the expected total edited from 90 to 100` -> `the discount restored, the expected 90 kept`. It names no library and no word of this project.
13. **one-home-per-requirement (strict): no duplicate and no opposite found.** On: the requirement as a whole
   No change. behaviour-lands-with-its-failing-test (source.md:13-22) covers the new test a behaviour owes; its "the tests it keeps stay green" does not say which side is edited. check-change-seen-failing (tests/checks.md:26-39) covers checks that refuse code. test-verdict-is-determined covers a test that fails at random; it also asks for the cause, and a value the code leaves open is a wrong test here, so the two agree. The lab skill's rail 3 is a stop signal, a step. The reviewer's list of widened assertions is a step too. The preloaded tdd skill's SKILL.md states no opposite.
14. **rules-agree-where-they-meet (strict): only when R-B lands.** On: behaviour-proven-at-its-lowest-level, plan.md section 3: "A change that removes or moves a case names the case that still proves its behaviour"
   Nothing now. When R-B lands, a red case that is removed falls under both rules: this one asks for the reason, R-B asks which case still proves the behaviour. They add up and do not conflict, but R-B's clause is strict and this one is form. Check the two together then.
15. **line-sits-in-its-layer, rule-reads-whole-alone, line-earns-its-place, instruction-file-within-its-limit: no break.** On: the whole block
   No change. It is a principle, true in any project. It names no path, link, other rule or project word. The Purpose adds no obligation. No check prints this fix, and the ticket's record shows the need: plan.md says L6's draft weakened an assertion and a wrong secret then passed 147 unit cases (read there, not rerun). The file stays well under 120 lines.

## The corrected text

```markdown
### red-test-questions-the-code-first
- **Subject:** a test that a change turns red (it passed before, and fails after the change or would
  if left as it was), and what is edited to turn it green.
- **Requirement:** the cause is found before the code or the test is edited, and the test is held
  right until it is shown wrong.
  - Where the code broke the requirement the case checks, the code is fixed and the test stays: a
    change drops an order's discount, and `the expected total edited from 90 to 100` →
    `the discount restored, the expected 90 kept`.
  - The test (an assertion, an expected value, its setup or a double, a skip, its removal) is edited
    only where what the change was asked to do, or a rule it follows, alters that requirement, or
    where the test is shown wrong: it misstates its requirement, or checks none.
  - The change's message names each case so edited and which of these two reasons held, a wrong
    test with what showed it wrong.
- **Applicability:** a test the code once satisfied. Outside it are a test written to fail first,
  one marked as expected to fail and made plain by its code included; a case removed with the dead
  code it tested, or moved to the unit that now holds its rule; and an edit that leaves what each
  case checks as it was (a rename, a moved path, an argument a signature now takes):
  `order.total` → `order.amount` over the same expected 90, never over a new one.
- **Purpose:** a test edited until it passes stays green over the bug it had just caught.
- **Tier:** strict; form: what the change's message names.
```

Lines after: 56 lines, limit 120. Today .claude/rules/tests/source.md has 34; the block adds 20, a blank line 1, the path "/*.ts" 1. Without the path it is 55. Counted by wc -l on a copy, /private/tmp/claude-501/s/081770698815/scratchpad/q9-rule-text/source.md, where the block sits between the two existing rules; no line there is over 100 characters (awk). make doc-lint was not run on it.

## Lines elsewhere

- MUST, same commit: .claude/skills/lab/SKILL.md:43-44, rail 3: "Stop yourself / on something not asked for, the same thing fixed twice, or a test weakened." By one-home-per-requirement, a skill's line that binds the work names its rule by id. Replace "or a test weakened" with "or a test weakened against `red-test-questions-the-code-first`" and rewrap. It also stops rail 3 from firing on an edit the rule allows.
- MUST, same commit, if the scope is widened: the front matter of .claude/rules/tests/source.md gains `  - "/*.ts"` after line 8, `  - "scripts/**/*.ts"`.
- SHOULD, same commit: .claude/rules/tests/source.md:11, the heading: "# Tests from the source: a failing test with each change, test support kept apart" -> "# Tests from the source: a failing test with each change, a red test read first, support apart". A heading binds nothing; it only lists what the file holds.
- NO CHANGE: .claude/skills/lab/SKILL.md:55, rail 4: "Shape missed or a review confirmed a lost or weakened test or showed a bug by a run." It is a signal for proposing a skeleton, after a review has judged the test.
- NO CHANGE: .claude/agents/reviewer.md:27-30: "Over a whole / branch, / also each change a caller outside the diff sees (...) that the quoted intent does not ask for, and each test assertion / the branch widens or deletes." It is the Intent pass's step. The Rules pass gets the new rule through its paths.
- NO CHANGE: .claude/skills/lab/review.md:79-80: "its fix is big (...) for another reason than its kind, or changes a signature, a / type or what a test asserts: a `[D:ai]`". It says who decides such a fix, not when a test may change.
- NO CHANGE: .claude/agents/implementer.md:40-41: "by the rules that / load on the test files, which win where `tdd` differs". The new rule loads on those files, and on the source.
- NO CHANGE: no CLAUDE.md states the requirement, part of it or its opposite (word search over the eight tracked CLAUDE.md files).
- AFTER LANDING: toolkit-replays-on-the-owners-word (.claude/rules/workflow/toolkit.md) asks that the owner be asked whether to run the replays, with their cost.

## Not read

- The seven CLAUDE.md files under application/, application/core/chat/, apps/, kernel/, packages/, runtime/ and scripts/: searched for test words, not read whole. The root one was read whole.
- Rules that load on every .ts file but were only searched for test, red, green, breaks: .claude/rules/effect/*.md, .claude/rules/typescript/typescript.md, and .claude/rules/principles/*.md except simplicity.md and comments.md. A pull with a line that uses none of those words is not excluded.
- .claude/rules/tests/effect.md, .claude/rules/data/*.md, .claude/rules/deploy/deploy.md: searched only. .claude/rules/ui/screens.md: first 25 lines.
- .claude/agents/researcher.md, .claude/skills/lab/init.md, .claude/skills/review-brief/: searched only. .claude/hooks/make-check.sh, .claude/settings.json: not opened.
- plan.md outside lines 60-175 and 215-250; the other files of research/test-levels/; docs/knowledge/testing.md (searched only).
- The tdd skill's mocking.md and tests.md, and the diagnosing-bugs skill.
- Unverified: that the rule changes what an agent does (no run with and without it), the L6 case of 147 green tests, and make doc-lint on the new file. The working tree was read at 977c32451f.
