# Review

Part of the lab skill. A section or a move named here and not headed here is in
[SKILL.md](SKILL.md), or in the file its line there links.

**When it runs.** A change is **big** when it changes what a Shape row states (rail 1), adds a
unit (a new file, or a signature new to an existing file, not a changed one; a test file is
none) or is of a kind never deferred (**Passes and `Later`**); else
small. A review runs only as this table says, each pass once, in a fresh context; where two rows
fit, the lower one holds:

| What happened | What runs |
|---|---|
| A plan (a Shape, a micro's plan) with a new unit, an `Assumed:` line or a line `Decisions:` lists; `init`'s Context and Fit, and their redraw on the owner's answer; a redraw of **Back to the Shape** | Rules and Design, before the owner reads it, never sized down |
| Any other plan; a learn step's draft | none; a plan's code is reviewed after it |
| A skeleton | Rules and Design, before the owner reads it |
| Any other round built: a skeleton's bodies, a step whole (all its commits), a micro | before the owner reads it, Intent and Rules; Hunt, but on docs, config or moves alone that change no guard (a lint config or plugin, a manifest's `exports` or dependencies, a permission list, a hook); Design and Outside where it departed from its plan (a departure its *Deviations* or a pass names, or an `Assumed:` line that moves a unit, splits it or changes its signature), or where it changes behaviour and no review read its plan, or a row of it redrawn since the owner settled it; Outside also on a micro that changes behaviour, as no lab's close follows it |
| A review's fixes | `make check` alone; a big fix is first a `[D:ai]` (step 4) |
| The owner's words on a step's build or its result (a fix asked in chat, a `[DO]`), and his edits, each committed by rail 1 | none by itself: each word goes into the step's Notes (a micro's, into its report); one that voids the work in flight (a row it builds, a `Decisions:` line) stops it, and the step goes back to its Shape (a micro's plan is redrawn, as rail 3 says). After the build's review, or at once when no build runs, you show his words and the edits no review read as one numbered list, each sized big or small with your recommendation, and propose the plan's Rules and Design before its code, or none, and its round's review now or at the close. The words he picks are built in one run by the step's `implementer`, each unit of meaning a commit with the source `(OWNER)`, given its first id, its report checked as `run` says; at the step's close (a micro's, before its PR) you list once the changes no review read, and ask. A review picked here runs the passes of the row "Any other round built" |
| The `[D:ai]` you write outside a review, gathered in the step's Notes (a micro's, in its report) until the move's report | you count them: three or fewer are asked then, each with its options; more go first to the Rules pass, you apply those it tags `decided` and ask the rest |
| A case of a kind never deferred | its plan as the first row says, before its code; the build that holds it, whole, Intent, Hunt, Rules, Design and Outside once it is built; an owner's word of such a kind the same, at once, never gathered for the close |
| The lab's close; the owner's "review" | `review all` once, the five passes over the whole lab, what the steps' reviews decided passed as settled; the review asked, a step's by the rows above |

1. Rail 1; commit your own open step; `make check` green, the hand-back's run standing where
   nothing outside the ticket's folder changed since.
2. **The range** is `git diff <base> <end>`: for `L<n>` on a branch of its own, after a
   `git fetch --prune`, `git diff origin/<its target>...<its newest round>` (**Branches**), and
   once its PR is merged, from that merge commit's first parent to it; for one with
   none (a learn step, the `L1` a micro became), from the parent of the step's oldest round to
   its newest, both found by the subject search of **Rounds**; for a skeleton, that one
   round; for its bodies, from its last `REVIEW` round, else the skeleton, to the bodies, so the
   owner's rounds between are seen; for a change after a review, its rounds; for those gathered,
   from the round its `Reviewed to` line names (step 5) to the newest; for `all` and a
   micro change, from the Base `lab.md` names, else `git merge-base main HEAD`, to `HEAD`; for a
   plan, the draft and the files its rows name; for a batch of `[D:ai]`, the files their options
   touch.
3. **A `reviewer` agent per pass the table gives, in parallel**; each brief names its
   pass, the range, its sources and the findings already decided on this
   range (for bodies, on their skeleton too), in a worktree the order to read everything from
   that tree, and the limits of `destroy-or-expose-only-on-the-owners-word`, and nothing else. A
   pass whose `Not judged:` line names a file runs again on that
   part before step 4; where a pass names a departure the report did not, Design and Outside run
   then, before step 4 too. The goal is each file read whole with what it must be judged against:
   one reviewer a pass where one can hold the range so, and the counts below are ceilings.
   - **Intent**: the step's goal, Shape and Knowledge (for `all`, the Intent, the
     Map and Knowledge; for a micro change, the owner's request and its plan, quoted), the
     range's files and their callers;
   - **Hunt**: the range's files, their callers and, for a test fake, the adapter
     it stands in for; at most a reviewer for each ~1,000 changed lines, split by folder,
     each unit with its tests;
   - **Rules**, at most three reviewers (one on a plan or `[D:ai]`), the range's files split between
     them, the files of one top folder never in two groups but a module's past ~1,000 changed
     lines, split by its folders: each gets its files, the rules
     `make review-rules PATHS="<its files>"` lists and each `CLAUDE.md` above its files; the first
     also gets the `Assumed:` lines (a plan's, the `implementer`'s, your `[D:ai]`) and the Intent
     (at `init`, the owner's words) and Knowledge quoted, and tags them;
   - **Design**, also on any range given `design`: the range's files and their callers, the data
     rules
     (`stored-record-declared-once`, `storage-crossed-in-one-place`, `effect-model-variants`,
     `repository-question-is-a-where`, `write-names-its-rows`, `write-opens-no-transaction`,
     `update-takes-the-record-just-read`, `drizzle-where-is-its-filter`,
     `invariant-held-by-the-database`, `implied-value-is-stored`,
     `drizzle-descending-index-states-its-null-order`), `unit-keeps-one-purpose`,
     `wrap-or-compose-by-who-needs-it` and `minimal-inside-each-unit`, each `CLAUDE.md` above the
     range's files, `repos/effect` and `repos/alchemy` to search, and of `lab.md` the step's
     Shape, the next Map row and `Later`, a micro change's plan, or `init`'s Context and Fit,
     quoted; at `init`, it also returns the three sizes, minimal, medium and full.
   - **Outside**: no `reviewer` but a `general-purpose` agent, whose brief is only those limits and
     the order to invoke the `code-review` skill with `<level> <base>`, the level its effort by
     `agent-model-fits-the-task`, never with `--comment` or `--fix`, and to return its findings as
     they came. It gets no Shape and no decided findings, so its read is not anchored on yours; each
     finding is `claimed` until step 4 decides it.
4. **Decide** on each finding as its report states it, once you ran it or read the lines it
   cites; on a build, a second agent checks one only where it is about behaviour and neither
   settles it, while a plan's findings may each have a second reader. None is set aside:
   one you decline ends in
   this step as `difference-ends-in-rule-or-code` says, the edit of a rule put to the owner as a
   `[D:ai]`, and one a test refutes ends as that test, which lands with the fixes. The first
   line below that fits decides:
   - its fix is big (**When it runs**) for another reason than its kind, or changes a signature, a
     type or what a test asserts: a `[D:ai]`, as the Design line below forms one;
   - it breaks the intent, or is of a kind never deferred: fix it, a behaviour one test first; a
     test that stays green refutes it, quoted;
   - a rule finding: fix it;
   - a `Strong` Design candidate: a `[D:ai]` in Notes with
     its `path:line`, its scenario, `shown` or `claimed` as the report marks it, and what the
     system loses without it; a cost the code or a rule already records is no reason to drop it;
     a `Worth exploring` or `Speculative` one: a `Later` line; a candidate that breaks a rule
     quotes that rule's Requirement and Purpose, and the code stays by the rule until the owner's
     yes, which lands the code and the rule's edit in one commit;
   - the feature runs without it: a `Later` line. A `claimed` bug is refuted only by a run: its
     input as a test that stays green, quoted.

   The fixes land as one `REVIEW` commit, rail 2 first for each, their test support as
   `test-support-lives-with-its-users` and `double-is-the-plainest-for-its-job` say. After `run`,
   the fixes go to its `implementer`.
5. **Report:** the `REVIEW` commit; after the review of a step's round built, the line
   `[N:ai] Reviewed to L<n>.<r>` in its Notes (a micro's, in its report, by its commit's
   subject), the newest round its
   range held, which the review of a change after it leaves as it is; each `[D:ai]` as one
   block (what is wrong, what it leads to, the options with their cost, your recommendation, the
   question); each declined finding with its end. On a step's open PR, the report also goes
   into its body's Review section, `gh pr edit <n> --body-file <file>`.
