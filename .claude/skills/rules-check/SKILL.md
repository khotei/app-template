---
name: rules-check
description: "Check rule files, CLAUDE.md files, agents' definitions or skills against the rules
  for rules: each check names one place and the rule it is held to, each failure the end it takes"
argument-hint: "[<file or folder>... | all]"
disable-model-invocation: false
---

Check the instruction files in `$ARGUMENTS` against the rules for rules and report each failure
with its end. `all` is every rule file, every `CLAUDE.md`, every agent's definition and every
skill of the project; a memory or a brief pasted as text is checked as a skill is. The check
reads and reports: it edits nothing and starts no agent.

## Steps

1. **Targets.** List each target with its kind: rule file (R), `CLAUDE.md` (M), agent's
   definition (A), skill (S), each file its `SKILL.md` links beside it included. Read each whole.
2. **The set.** The checks marked "set" compare a rule file with other rules, and a `CLAUDE.md`
   with the other `CLAUDE.md` files. For H1 and H2 read every rule of the project, and for H1 on a
   `CLAUDE.md` every `CLAUDE.md`. For G1-G4 and D5 read the rules that load beside the target: list
   the files its `paths:` match (every file of the project for a file with none) and the rules
   that load on them, each by the command the project's instructions name for it, and add every
   rule with no scope.
3. **Ask the checks** below that the target's kind takes, in order. A check names the place to
   look at and the rule it is held to; the answer comes from that rule's text, its Applicability
   included, as `tier-sets-how-a-rule-is-read` reads a pass that brings accepted text in line
   with the rules. The answer is yes, no, or n/a with its reason; every no cites the target's
   `path:line` and, for a set check, the other rule's.
4. **Give each no its end**, one of the three of `difference-ends-in-rule-or-code`:
   - **text**: the checked file changes (a line cut, moved, reworded, an example added);
   - **detail**: an Applicability or a detail is added to a rule: to the checked rule where the
     failure is a pull or a two-way reading, to a rule for rules where its check misfired;
   - **rule**: a rule changes.

   The table's End is the usual one; another end carries its reason. No failure is kept.
5. **Check the proposal**: each line it proposes passes the same checks, and a moved line names
   its new home (which folder's `CLAUDE.md`, which rule).
6. **Report** in the shape below, nothing else.

## Checks

Kinds: R, M, A, S as in step 1; "all" is the four.

| # | kinds | the place to look at | held to | end on no |
|---|---|---|---|---|
| L1 | R | each rule as a whole, and the version an idiom names | `line-sits-in-its-layer` | text: the project's part becomes a fact line |
| L2 | M | each line | `line-sits-in-its-layer` | text: a requirement goes to its rule |
| L3 | M | the folder each fact binds | `line-sits-in-its-layer` | text: moved |
| L4 | R, M | each house value or choice, closed list's members, definition and check | `line-sits-in-its-layer` | text: moved |
| H1 | R, M, set | each Requirement, against every other rule's; each fact, against every other `CLAUDE.md`'s | `one-home-per-requirement` | text: kept by the rule whose Subject it is, a fact where `line-sits-in-its-layer` places it |
| H2 | R, set | each rule, against each pair of others; each idiom, against its principle | `one-home-per-requirement` | text: cut |
| H3 | M, A, S | each line, against the rules; each outside guide or skill it reads for requirements | `one-home-per-requirement` | text; rule, where it holds the owner's answer |
| H4 | all | each name of something the code holds | `one-home-per-requirement` | text |
| H5 | all | each link, and each line that rests on a doc for people, a decision record or a memory | `one-home-per-requirement` | text: a requirement goes to its rule, a fact to its folder's `CLAUDE.md` |
| H6 | A, S | each line that binds what the work its agent produces must be | `one-home-per-requirement` | rule: written into its rule, the line names it by id |
| H7 | M, A, S | each rule it names | `one-home-per-requirement` | text: by its id |
| F1 | R | each block's id, fields and their order | `rule-is-one-trait` | text |
| F2 | R | each Requirement's clauses | `rule-is-one-trait` | text: split |
| F3 | R | each binding clause's field, and the text between blocks | `rule-is-one-trait` | text |
| F4 | R | each Tier, against what a break of each clause costs | `rule-is-one-trait`, `tier-sets-how-a-rule-is-read` | text |
| P1 | R | each path, link and rule id | `rule-reads-whole-alone` | text |
| P2 | R | each symbol, domain word, value and example | `rule-reads-whole-alone` | text: the value becomes a fact line |
| P3 | R | each term, read with the rule alone | `rule-reads-whole-alone` | text |
| X1 | R, M | each line a reader could apply two ways | `line-read-two-ways-has-an-example` | text |
| X2 | R | each library name an example uses | `library-facts-from-the-pinned-version` | text |
| G1 | R, set | each case the rule shares with a rule it meets | `rules-agree-where-they-meet` | detail: the narrower rule's case |
| G2 | R, set | each "always", "never" and "every" | `rules-agree-where-they-meet` | detail |
| G3 | R, set | each example, against every rule loaded with it | `rules-agree-where-they-meet` | text, or detail |
| G4 | R, M, set | each word the set defines | `rules-agree-where-they-meet` | text |
| D1 | R | the front matter | `rule-loads-where-it-can-be-broken` | text |
| D2 | R | the scope, against every file where each rule can be broken | `rule-loads-where-it-can-be-broken` | text: split or widened |
| D3 | R | each pattern | `rule-loads-where-it-can-be-broken` | text |
| D4 | R | a file with no scope, each of its rules | `rule-loads-where-it-can-be-broken` | text: scoped |
| D5 | R, set | a narrower rule's scope | `rule-loads-where-it-can-be-broken` | text |
| D6 | A, S | each plan it writes or reviews, and how it loads the rules of the files the plan would change | `rule-loads-where-it-can-be-broken` | text |
| Z1 | R, M | the file's length | `instruction-file-within-its-limit` | text: split |
| E1 | all | each line | `line-earns-its-place` | text: cut |
| E2 | all | each date, version, ticket number or removed name, and each line that retells code | `line-earns-its-place` | text |
| E3 | M, A, S | each line on which tool an agent picks | `line-earns-its-place` | text |
| E4 | all | each line cut for the load | `line-earns-its-place` | text: restored |
| T1 | A, S | each review it runs, and how it reads a rule | `tier-sets-how-a-rule-is-read` | text |
| T2 | A, S | each end it offers a finding or a lesson | `difference-ends-in-rule-or-code` | text |
| T3 | A, S | how it settles a pull of two rules | `two-rules-pull-apart` | text |

E1 is a judgement unless a run with and without the line shows it (`claim-only-what-was-seen`);
the report says which.

## Report

```
# rules-check: <targets> at <short commit>

Read: <n> targets (<n> R, <n> M, <n> A, <n> S) and <n> rules of the set.
Asked: <n> checks; no: <n> (text <n>, detail <n>, rule <n>).

## Failures
| # | where | check | rule | what fails | end | proposed line, or where it moves |

## Across the set
<each duplicate or pull: both `path:line`, the case, the end>

## Misfires
<each check whose rule for rules reads wrong on a case: its id, the case, the detail proposed>

## Not judged
<each question that needs a run or the owner's word, and what would settle it>
```
