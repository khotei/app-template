# The lab skill made shorter, its reviews sized: what you read before it lands

Nothing is changed in the repository. The change is `toolkit.diff`: 11 Markdown files, over commit
`af89b5e362`. You agreed with its points in part 235; this is their text, corrected after two
reviews. An answer such as "yes to all" or "2 no, the rest ok" is enough.

Words: a **Shape** is the plan of one step, a row per unit with its place, name and signature. A
review runs in **passes**, each by a fresh agent: **Intent** (was it what you asked), **Rules**
(against the written rules), **Design** (where code lives, how it is split, what it repeats),
**Hunt** (bugs, swallowed errors), **Outside** (Claude Code's own `code-review`).

## 1. Which review runs when

| What happened | Before | After |
|---|---|---|
| A plan with something to decide: a new unit, a choice made for you, a line you decide | Rules and Design, before you read it | the same, and now written: never sized down |
| A plan with nothing of that kind | none; its code is reviewed | the same |
| A skeleton (files and signatures only) | Rules and Design | the same |
| A step is built, its plan was reviewed | Intent and Rules; where behaviour changes also Hunt, Design, Outside | Intent and Rules; Hunt where behaviour or a guard changes; **Design and Outside only where the build left its plan**, a refactor included |
| Built, but no review read its plan, or a plan row was redrawn since | the same as the row above | as before: all five where behaviour changes |
| A micro change is built | the same | as a step, and Outside wherever behaviour changes (question 2) |
| Built, and it touches security, stored data or a contract that cannot be undone | all five | all five |
| The lab's branch goes into `main` | the passes its kind of change asks for | **all five over the whole lab**; `/code-review ultra` stays yours to type |
| How many agents a pass | one Hunt per ~1,000 lines, up to three for Rules | those numbers are a ceiling; the goal is one agent where one can read it all |
| A finding is checked | not written; the session put a second agent behind each reviewer | the session runs it or reads the lines; on a build, a second agent only for a finding about behaviour that this does not settle; on a plan, a second reader as today |

A build "left its plan" when its report names a departure, even of one line, when a pass finds
one, or when the agent moved, split or re-signed a unit by its own choice. Intent now names each
unit that is not where, or what, its plan row says.

So your point stands at the centre: a plan with a new unit, a choice made for you or a line you
decide meets the rules before you see it. A plan with none of these still reaches you unreviewed,
as today; say so if you want that one audited too.

## 2. The skill in five files

One file of about 9,000 tokens became a core of about 4,300 and four files, each read when its
move runs. After a long session is compacted, Claude Code gives back only the first 5,000 tokens
of a skill you invoked.

| File | Tokens, about | Holds |
|---|---|---|
| `SKILL.md` | 4,300 | who does what; what a workflow returns first (new); the eight rails; micro or macro; every move, the Shape and its audit with it; `lab.md`'s form; the list of moves; round ids; lessons |
| `init.md` | 800 | starting a lab: its three stages |
| `step.md` | 1,500 | `step`, `run`, `close` |
| `review.md` | 2,500 | the table above, the passes, how a finding is decided |
| `branches.md` | 700 | branches, PRs, where a fix lands |

- Of the 423 lines with text, 394 stand word for word; 29 are changed or rewrapped, each listed in
  `line-map.md`.
- `lab.md` gains a `Resume:` note: the step, the move and the files to reread after a reload.
- A reviewer's report now ends with `Not judged:`, the files it did not read.
- `shaper`, the check of instruction files and `docs/knowledge/lab.md` follow the new files.
- Not in this change: no hook, lint rule or check script is added, so the table and the reread hold
  only as far as a session follows the text. No generic line is cut; that waits for your
  `/doctor prompt-audit`, with `generic-lines.md` to set beside its result.

## 3. Three questions (each "yes" takes the recommendation)

1. **Remove the limit of 400 words a review (600 for Design)?** It reached 1 of 94 reviewers, and
   the one answer that could be measured went over it (576 words). The other way: one line in the
   reviewer's definition, where it would bind for the first time, the audit of plans included.
   *Recommended: yes, remove; the diff does so.*
2. **A micro change goes to `main` with no lab's close. Does it get Claude Code's `code-review`
   whenever it changes behaviour?** In part 237 you said a whole ready branch gets the ordinary
   `code-review`, and a micro's branch is one. The other way: only where the build left its plan,
   one agent fewer. The GitHub workflow is also set to start a review on each PR that is not a
   draft, but no run of it was looked at. *Recommended: yes; the diff does so.*
3. **One clause in the root `CLAUDE.md`: reread the skill after a compaction?** When you ask in
   plain words, the skill is read as a file and nothing of it comes back; `CLAUDE.md` does. Without
   the clause the `Resume:` note is reached only by luck in such a lab, and a micro, which has no
   `lab.md`, has nothing that names the files to reread. The file stays at 120 lines. It is outside
   what you agreed to, so it is apart, in `claude-md.diff`. *Recommended: yes, with this change.*

   ```diff
   -  such a change without it, read that file and follow it as if `/lab <request>` had been typed.
   -  A typo, a version bump, a doc fix and a task in an agent's brief are no change of substance.
   +  such a change without it, read that file, and again after a compaction, and follow it as if
   +  `/lab <request>` had been typed. A typo, version bump, doc fix or brief's task is no such change.
   ```

## 4. What it may cost, and what is not verified

- **Fewer passes on a build can miss things until the lab's close.** In the one build measured
  (L3's code pass, its plan reviewed), Design alone of the five passes found the Run limit's
  startup error that blames a correct setting, which you then had changed (`L3.17`), and Outside
  alone found a doc line made false. That build declared one departure, of one line, so as I
  read the new table both would still run; without that line they would wait for the close.
- That a session opens the right file at the right move, or rereads after a compaction: no agent
  was run with the new text.
- The token counts: bytes divided by four, not a tokenizer. The core stays under 5,000 down to
  about 3.5 bytes a token.
- `make check` and the Docker link check were not run. The docs lint passed on a copy, and a
  script found every relative link and anchor in place.
- The study recorded only three of its 47 "generic" lines; `generic-lines.md` is a new sort of 44.

After it lands you are asked once whether to run the replays of the toolkit.
