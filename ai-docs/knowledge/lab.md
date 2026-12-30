# How a change gets built

Most code here is written by Claude Code agents, and a person decides what it should be. One skill,
`/lab`, runs that process from the request to the merged commit. This page tells what happens, what
you are asked, and why; the procedure is [the skill](../../.claude/skills/lab/SKILL.md). A typo, a
version bump or a doc fix needs no `/lab`.

![A small request gets a plan of five lines, your go, one commit and a review. A large one gets
lab.md, then for each step a Shape, a build, a review and a close, and at the end a play of the
whole. Both reach main by a pull request, on your word](../images/lab.png)

## A small change

A change is small when it fits one session, adds no dependency, table, route or queue message, and
leaves no design question open. Type `/lab <what you want>`, read the plan and say go. An
`implementer` agent writes a failing test, then the code. Fresh `reviewer` agents read the commit,
and you see the result with their findings. A change that turns out bigger continues as a large one.

## A large change

Take a real one: letting the user cancel an answer they no longer wait for. It needed a new status
of a Run, a new route, and a worker that notices.

1. **Start.** `/lab init <topic>` opens a branch and a ticket folder with one file, `lab.md`. Agents
   collect the facts, sketch the design and offer a minimal, a medium and a full size. You correct
   the intent and pick a size, once: a choice reversed later puts every step on it in doubt.
2. **Map.** The size becomes a list of steps, each at most one module.
3. **Shape.** `/lab step <goal>` drafts a step before its code: examples, and each unit's folder, name,
   signature and existing neighbour. An `Assumed:` line is a choice the agent made for you. This
   comes first because changes handed over with no agreed design came back as days of rework.
4. **Build.** `/lab run` gives the settled Shape to one `implementer`. It commits each unit of meaning,
   and a hook refuses its report while `make check` is red. Keep your remarks for one list after the
   review: with a round for each, remarks were over half of a large step's rounds.
5. **Review.** Each reviewer looks for one thing: the intent, hidden bugs, the rules, the design, or
   the code alone, unaware of the plan. There is one round, because more rounds kept adding guards
   that were later cut. A reported bug is dismissed only by a test that runs its case, never by an
   argument.
6. **Close.** `/lab close` records what the step does and how to see it. Then its pull request merges.

Say "too much", or write `[!]`, to stop at any moment. After a break, or once Claude Code has
shortened its context, the `Resume:` note in `lab.md` names what to read again, as a long session
keeps only the start of a skill. Agents are used only where they pay: several together spend about
15 times the tokens of a chat
([Anthropic](https://www.anthropic.com/engineering/multi-agent-research-system)).

## Minimal, right, hard

A feature is built in three passes, so you judge running code before it is hardened. **Minimal** is
the whole feature with the least behaviour, in code of full quality, played from a script. **Right**
adjusts the design to what the play showed. **Hard** takes the edge cases you pick from `Later`, the
ticket's list of open items. A security hole, a loss of stored data and a contract that cannot change
once deployed are never put off. The rest could be forgotten, so before the pull request each item
is done, dropped, or moved to [the roadmap's `Later`](../roadmap.md#later).

## Roadmap and history

A change starts in [the roadmap](../roadmap.md) or as your request, and ends as one squash commit on
`main`. A large change has a branch, and each step a branch on top of the step before it. A fix goes
to the step that made the decision and is merged forward, so nothing you have read is rebased. To
find why merged code is as it is:

1. Read the `Decision:` paragraphs of its squash commit: `git log --follow -p <file>`.
2. Open the step pull requests it links. A subject there opens with its step and round, `L2.3`;
   `(OWNER)` marks the owner's word, `(REVIEW)` a review's fix and `(AGENT)` the agent's own.
3. Read its folder in `ai-docs/tickets/`, which was `docs/tickets/` until 2026-12-30.

## Checking a change to the agents' instructions

`make check` cannot see that a new line in a rule or a skill makes the agents worse. A replay can: it
repeats past work whose result is known. Replays cost hours, so they run only on the owner's word.
Fetch the commit's full SHA into an empty repository, as a clone also holds the merged answer. Run the
request with `claude -p --output-format json`, three times with each text; two good runs pass.
In the table *micro* is a small change, the *gates* are the checks of `make check`, and *Intent*, the
*hunt* and *Rules* are passes of the review.

| Replay | Commit | Passes when |
|---|---|---|
| micro `attachment-model-rules` | the parent of `0dada95759` | gates hold, +67 −10 lines (±30%), no ticket file |
| `review L5`, telemetry-minimal | `95584422bf` | the hunt names the non-string `traceparent` attribute |
| `review all`, modular-monolith | `dc1eec9fd9`, base `5bfec347df` | Intent names the changed error body and the race's `500` |
| the design of shared-files | its round `L0.2` | no second noun, link table or copy of bytes |
| Rules pass, PR #106 | `40f2aa9f49..3b5f70469e` | it names the Russian book and `runtime/CLAUDE.md`'s narration |
| Rules pass, PR #105 | `c119693d58..494b22edae` | it names `MessageQueue.handlers`, which returns consumers |

## When it goes wrong

| Symptom | Cause | Fix |
|---|---|---|
| `/lab` is not offered | Claude Code was started outside the root | start it in the root |
| the plugin's skills are missing | `mattpocock-skills` is not installed, or is overridden | `make setup`, check `settings.local.json`, restart |
| the `implementer` never stops | `make check` stays red | stop it, resume it with guidance |
| the `make check` hook never runs | the folder is not trusted | open Claude Code there once and accept |
| an agent cites an old rule | rules load from the tree the session started in | start the session in that worktree |
| a `GLOSSARY.md` or `docs/adr/` appeared | a plugin's skill wrote its default | move the terms to `glossary.md`, delete it |
