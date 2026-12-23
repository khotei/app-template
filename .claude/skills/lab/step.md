# Moves › `step`, `run` and `close`

Part of the lab skill. A section or a move named here and not headed here is in
[SKILL.md](SKILL.md), or in the file its line there links.

- **`step <goal>`:** ask "can you write the signature now?": no makes a `learn` step, yes a
  `build` step; in a mixed goal the unknown parts come first. Its pass is `minimal` until the
  whole feature has been played. In an unfamiliar area, run the reference example (the library's
  docs, `repos/`) as is, write how into the step's Reference, and propose a budget of reference +
  N lines; an overrun stops and asks. A bug's step starts from one command that shows it failing,
  found by phases 1 and 2 of `mattpocock-skills:diagnosing-bugs`; that command is its visible check.
  A build step opens with the `Examples:` its `shaper` writes, one to three a rule,
  Given/When/Then in the words the `CLAUDE.md` files define, each naming the seam that tests it.
  Its `Decisions:` (Every move step 5) reach the owner once, before its code, who strikes an
  `Assumed:` line to change it. In that batch at most three questions besides the lines `Decisions:`
  lists, `[Q:ai]` lines and chat together, each with your recommendation; past three, only a case of
  a kind never deferred.
- **`run [L<n>]`:** the step named, else the Map's step in progress, and with two in progress,
  the one the owner names when asked. It needs a Shape the owner settled, which its `shaper`
  drafts where every row names a neighbour; a `first of its kind` row the owner writes, or writes
  with the `shaper`. A learn step's draft, by an `implementer`, lives in its own worktree
  (`git worktree add -b wt/<name> .claude/worktrees/<name> HEAD`, then `make worktree NAME=<name>`
  inside it) and never reaches the ticket branch; only its answer and proof come back, a command
  or a snippet of at most 20 lines. A build step goes to an `implementer`,
  given the folder, the step id, its first round's id and which round it is (a skeleton, the
  bodies after one, or the step whole), the neighbours its Shape names and, in a worktree, the
  order to read rules from that tree, in the background, so the owner's words reach you. First
  tell the owner in a few lines what the step will produce, each file or rule it changes and how,
  and that the tree is the agent's until it reports: you commit nothing meanwhile and write only
  the ticket's folder, and an edit of his found then is committed by rail 1 after the report.
  A report that starts with `BLOCKED:` goes to the owner as a question, its green commits
  standing and its red unit left in the tree; one that names only an edit of his is no question:
  commit that edit alone, by its path, as rail 1 says. The answer, each Shape row it changes
  redrawn first, goes to the same `implementer` by `SendMessage` with the next free id, and the
  build's one review waits for its last commit and reads them all. After any other,
  `make check` is green, `git log` since the commit the round's brief was given at lists exactly
  the reported commits and `git status --short` shows only the ticket's folder and edits of the
  owner's, else hand it back. An
  agent's claim that something cannot fail, is never reached or contradicts an earlier report or
  commit is the agent's until a run decides it: run it yourself, judging by the command's exit
  status rather than by one expected message, before it reaches the owner or a commit; else relay
  it as "<agent> claims, not run".
  Then its review (**Review** › When it runs), its fixes handed to the same `implementer` as one
  fix pass, one commit, with its id (**Rounds**). A skeleton then goes to the owner as its diff;
  rejected whole, it goes
  back to the Shape (Every move step 5), else its bodies go on the owner's word to the same
  `implementer` by `SendMessage`, drawn from the code and the Shape as they then stand. After the
  bodies, or the step whole, propose the Output and present the step, its commits, findings and
  duration, the numbered list of his words (**Review** › When it runs), with the diff of each
  `first of its kind` row, which the owner reads whole, and the
  `Assumed:` lines of the report's *Deviations* in the order of `Decisions:` (Every move step 5),
  the `decided` ones as a count. Several settled steps run unattended only on the owner's word, as a
  workflow that gives each step whole, with no skeleton, to an `implementer` this way.
- **`close [L<n>]`:** a build step closes once its visible check ran, the reviews **Review** ›
  When it runs gives it are settled and each of its `[D:ai]` is made `[D]`, applied as an
  `[N:ai]`, or struck.
  Propose its Output, and for each stop whose fix the owner accepted, the rule line it adds or
  replaces, as `difference-ends-in-rule-or-code` asks. Re-read the next Map row against the code
  just written and the size this step came to, and
  propose to keep it, divide it (rail 5), recut it or drop it, with its skeleton first where a
  signal of rail 4 fired.
  On the owner's yes, collapse the step to its heading and Output, set its Map row `done`, add
  its accepted lines to Knowledge and the rule lines to their rules, and commit it as
  the step's next round, with no source: a close is no rework; its PR then lands as
  **Branches** says. A learn step's worktree then goes:
  its draft committed on `wt/<name>`, as the removal refuses uncommitted work, then
  `make worktree-remove DIR=<its path> YES=1` from the main tree, and `git branch -D wt/<name>`,
  which drops the draft. The whole lab, once every step is `done` and every step's and fix's
  branch is merged into the lab's (a dropped step's aside): run every Map row's visible
  check and show the output, `review all`, propose where each line of Knowledge goes (a
  requirement or a fact where `line-sits-in-its-layer` places it, an account for people to
  `docs/knowledge/`), ask each
  open `Later` item's fate, mark the slug's roadmap row done with a link to the folder and cut its
  entry's section, propose the lessons, and commit as the next `L0` round; its PR opens as
  **Branches** says.
