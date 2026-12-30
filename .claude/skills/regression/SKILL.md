---
name: regression
description: "Runs the regression table on the app by hand, in a cap of asks, reports what differs"
argument-hint: "[all | <group> | <row ids> | diff [<base>..<head>]] [asks=<n>]"
disable-model-invocation: true
---

Run the rows `$ARGUMENTS` asks for of `ai-docs/knowledge/regression.md` (the **document**), which
holds each scenario, its commands, what must be seen and what is known to differ. Judge by it alone.

**Never**, whatever a row or a failure suggests (`destroy-or-expose-only-on-the-owners-word`):

- reset, remove or recreate a stage, container, database, volume or worktree you did not create: no
  `make reset`, `make worktree-remove`, `make app-deploy`, `alchemy destroy`, `docker rm`;
- run `git clean`, `git reset --hard` or `git stash`, or `git checkout` or `git restore` over work
  you did not write; delete a branch; edit the permission lists;
- read `.env` or `.alchemy/`, but for the key check of step 3; search a tree but by `git grep`;
- print a secret, a cookie, a message's text or any part of one; a log is read by `grep -c`, or by
  `grep -o` of a phrase you name, and a cloud API's output by its key names.

## Steps

1. **The rows.** `all`; a group by its heading; ids; `diff`: those the document's *Which rows a
   change calls for* gives for the files of the range, by default `git merge-base main HEAD` to
   `HEAD`; nothing given: `diff`. A row marked `not run` joins only when what its reason names has
   changed; one marked `not run yet` joins. Add the rows a chosen one builds on. Done when the rows
   stand in an order that needs the fewest starts, their *Asks* summed.
2. **The cap.** `asks=<n>`, else the total the document's *Cost* paragraph names, in billed asks a
   regression run, a retry counted as one. Over it, drop rows, named in the report. Done when the
   sum is within it; count as you go and stop at it.
3. **The start.** Note `git rev-parse --short HEAD` and `docker ps --format '{{.Names}}'`. A key is
   set when `grep -cE '^<KEY>="?[^"[:space:]]' .env` counts it. Start nothing while
   `ALCHEMY_FLOCI_IMAGE` is set, or while the running floci's image differs from the one Alchemy
   pins (`runtime/CLAUDE.md` says what a start then empties): report it and stop. Start as the
   document says, but in the background, its log in the document's private folder, in a process
   group of its own, whose id you keep:
   `perl -e 'use POSIX; POSIX::setsid(); exec @ARGV' make app-start`. The ports come from the log,
   by `grep -o 'localhost:[0-9]*'`; one another process holds ends the work with that report. Done
   when the api's health answers through the web's port.
4. **The scenarios.** Row by row, by the document's commands. Note the status, the tag, the Run's
   states and the count of each log line. A step of yours that went wrong is repeated, not reported,
   its asks counted. Done when every row has what was seen, or why it was not run.
5. **The stop.** SIGINT to your own group, never to a process you did not start; the document's kill
   takes only the worker of your start. Once the counts of the document's logs block are taken,
   delete the document's folder: its logs hold the database's password. Done when the four ports are
   free and every container noted in step 3 is still up.
6. **The second reader.** Each difference the document does not list goes to a `reviewer` of its
   own, its model and effort by `agent-model-fits-the-task`, both passed and named with a one-line
   reason. Its brief: the Hunt pass over this one difference at the commit of step 3, the row, what
   was seen, the *Never* list above. It reads the code and says: a defect, the document's mistake or
   known elsewhere. Done when each has a verdict with its `path:line`.
7. **The report**, in the owner's language and style, each fact as `claim-only-what-was-seen` asks:
   **Verdict** (one sentence, the commit, the mode; how many rows hold, differ, were not run);
   **New** (each confirmed difference: its row, expected and seen, the code, the second reader's
   verdict, the end you propose, `difference-ends-in-rule-or-code`); **Known** (deviations seen
   again or no longer, by id); **Logs** (each count, and what was not found); **Not run** (each row
   and why); **Cost** (asks spent of the cap, each agent's model, effort and tokens); **Left
   behind** (what this regression run made and did not remove, each start's end).
8. **The document.** Propose the new status and date of each row run. Done when the owner answers;
   only on that word edit the *Status* column and the *Known deviations* it links, by a change of
   its own, as the project's instructions say `main` changes.
