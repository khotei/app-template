# Moves › `init`

Part of the lab skill. A section or a move named here and not headed here is in
[SKILL.md](SKILL.md), or in the file its line there links.

- **`init <topic> [worktree]`:** the slug is the topic in kebab case, the type (`feat`, `fix`,
  `refactor`, `chore`, `docs`) the kind of change. Cut `<type>/<slug>` from `main` once
  `git status --short` is empty (a micro's branch stays as it is); with `worktree`,
  `git worktree add -b <type>/<slug> .claude/worktrees/<slug> main`, then
  `make worktree NAME=<slug> KEEP=1` inside it, and continue in a session started there, as
  [Every move](SKILL.md#every-move) step 1 says; with `worktree`, the stages below run in that session.
  A roadmap entry of the slug seeds the lab, and its status becomes a link to the folder. Three
  stages follow, each once the one before it ends, each section they write held to a page; they
  run at `init` alone, so a micro made macro runs none:
  1. **Business**, into Context: `researcher`s in parallel, given the owner's words and the
     entry, if any, one each on the idea, the
     requirements, the risks and the constraints, the entry's dated facts re-checked among them.
     You write Context: each answer an `[A:ai]` with its sources, each question no fact settles
     as open, the entry's lines it relies on quoted and the entry linked at the commit read. An
     entry's fact a `researcher` finds false stands corrected in Context, and the entry's line is
     named to the owner.
  2. **Architecture**, into Fit: one `shaper`, given the owner's words, the entry and Context,
     drafting rows as Every move step 5 asks, their review and showing left to stage 3 and the
     end of `init`, in two cuts: across the layers, `repos/`, AWS and the runtime, then through
     the module the feature changes most, which you name. You write its lines into Fit, `init`'s
     sketch: a line per unit the feature adds or changes, with its neighbour; a unit the two cuts
     draw apart is an `Assumed:` line with both as its options. Past the owner's answer Fit is
     never redrawn: a step's `shaper` is given the sketch lines of the units it draws, and its
     Shape is their home from then.
  3. **The audit**: its review (**Review** › When it runs) on Context and Fit, each finding
     decided as its step 4 says. The same `shaper`, continued by `SendMessage`, then
     revises Fit by the decided findings and drafts from the Design report Options: minimal,
     medium and full, each with its Map rows, trade-offs, risks and what it leaves to `Later`,
     from the entry's options where it holds some; and the Intent and its `No-gos:`, the owner's
     words quoted.

  Write `lab.md`, commit it as `L0.1 Start the lab` and show it as Every move step 5 does. The
  owner answers once: rewrites the Intent, picks a size, strikes `Assumed:` lines, answers the
  questions, capped as `step` says, and says whether to be asked along the way. An answer that
  changes Fit or a size goes back to the `shaper` first, its redraw reviewed as **Review** › When
  it runs says. The answer lands as the next `L0` round, its `[D]` lines in Knowledge and the Map
  drawn from the size picked; the first step opens as `step` does.
