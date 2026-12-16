# Rules cleanup

Flow: lab

## Intent

Proposed by the agent from the owner's words of 2026-12-16; the owner rewrites it.

The written corpus an agent builds and audits by (`.claude/rules/`, each `CLAUDE.md`, the lab
skill with `stops.md`, the agents, `docs/knowledge/decisions.md`, `docs/knowledge/roadmap.md` and
the session memory) is read as if the project were new: every line that is stale, repeats
another, contradicts another or never changes what an agent writes is merged or deleted. What
stays is strict in what it asks and says where it bends. Visible: a plan audited before the code
and the code audited after it meet fewer findings, fewer of them rejected, and fewer questions
reach the owner.

The owner's words, verbatim:

> у нас накопилось огромное количество устаревших вещей, которые между собой, во-первых,
> конфликтуют, во-вторых, мешают самой клауде писать код. […] мы за многое время накопили
> decision, memory, roadmap и рулы, которые между собой пересекаются, конфликтуются.

> наши правила были строгими, максимально строгими, но в то же время они были гибкими в их
> применении и использовании.

> когда мы планируем задачу и уже получаем какой-то план, то после имплементации этого плана
> очень многие вещи конфликтуют с нашими правилами. И тратится очень много времени на сам аудит,
> перепроверку, на ответы на вопросы.

> постоянно все равно появляются конфликты, и многие ты их вообще отклоняешь. […] в процессе
> появляется куча каких-то вещей, которые просто не применяются, применяется малая часть.

> попытайся сделать вот свежий как будто проект, вот, у которого уже нет вот этого какого-то
> legacy […] если нужно, можешь вообще поудалять decision, поудалять memory, почистить
> родмапы, оставить только то, что там важно. Ну и, собственно, те же рулы.

> Эти вещи должны быть сведены к минимуму за счет того, что AI-агент сразу будет писать
> подходящий код из тех правил. Но сначала […] нужно как бы очистить вот это legacy.

The owner's words of 2026-12-16, after the lab's start:

> Это не только что там жестко резать вещи, то есть разделить на действительно важные, неважные,
> существенные, несущественные, то есть построить какую-то матрицу оценки содержимого и пользы
> самого скилла, потому что скилл может быть полезен, содержимое не очень, или наоборот, и
> вырезать все, что действительно заставляет агентов путаться между собой.

> задача в том, чтобы он максимально точно следовал за правилами кода, которые находятся внутри
> самого кода. То есть подхватывал тот стиль, ту интуицию, которая в нем есть, и вот это не
> спорил сам с собой бесконечно о правках. То есть сам что-то реализовал, потом запустил аудиты,
> потом опять с этим спорит.

> правила […] должны быть как бы как агностики. Они не должны ссылаться на код, на какие-то
> ссылки там и подобные вещи. Каждое правило должно быть самодостаточным, чтобы я мог его
> условно сделать Ctrl-C, Ctrl-V, другой проект, и оно заработало. […] самодостаточные шаблоны
> […] проектирования, стиля, рекомендаций, которые усиливают агента и объясняют ему, когда он
> смотрит на код, почему код такой. Но в этих правилах […] не должно присутствовать сам код
> приложения как таковой. Потому что тогда […] получаются неявные ссылки.

> каждое правило […] должно быть самодостаточным, оно должно дополнять свою группу. […] Они
> должны быть вот в этом же формате [traits.sh], но […] не конфликтовать между собой, а
> дополнять себя, быть строгими, но гибкими в использовании. Как каскадная таблица в CSS.

> Они за счет небольшого количества, но гибкого использования покрывают многие случаи. То есть
> мы не описываем все случаи, раздувая правила […] а наоборот за счет такого подхода каскадности
> мы пишем минимальный набор правил, которые в совокупности так друг другу усиливают, что дают
> очень многого за счет своих комбинаций.

> Эти правила в каком-то смысле должны работать как вот плагин. Ты подключил, они заработали. Ты
> отключил, они перестали работать. Возможно, некоторые правила должны детализировать какой-то
> проект, но в большинстве своем они должны быть вот такие, как агностики.

No-gos (proposed): no change to application code, a rule is fitted to the code or the mismatch
becomes a `Later` line; no new hook, guard or lint check; no change to the lab's moves, which
belong to `lab-team-harness` (branch `chore/lab-team-harness`); no replay of
`sdd.md › Evaluating the toolkit` unless the owner asks; no memory file deleted before a copy of
the folder exists, as it lives outside git.

## Map

| Step | Goal, and how to see it | Pass | Kind | Status |
|---|---|---|---|---|
| L1 | Every line of the corpus has a verdict (keep, merge into, rewrite, delete) with its evidence and its score on the matrix of Notes, and each pair of lines that ask for different code is listed · visible: `research/` beside this file, one inventory per topic and one merged table | minimal | learn | in progress |
| L2 | `decisions.md` holds only decisions that bind today's code and that no rule states · visible: its diff and `make check` | minimal | build | todo |
| L3 | `.claude/rules/` without duplicate or contradicting lines, each line marked by how it bends · visible: `make review-rules` on a past range lists fewer lines, none in conflict | minimal | build | todo |
| L4 | `CLAUDE.md` files, the lab skill, `stops.md` and the agents say each thing once · visible: their diff | minimal | build | todo |
| L5 | The roadmap and the memory hold only what is open and still true · visible: their diff, and the memory folder's listing | minimal | build | todo |
| L6 | Later: the items of the open list the owner picks | hard | build | todo |

L2–L5 are rough on purpose: L1's table recuts them.

## L1 — What each line of the corpus is worth

Reference: the neighbour lab's research on the same history, read as is from the branch
`chore/lab-team-harness`, `docs/tickets/2026-12-16-1745_lab-team-harness/research/`
(`decisions-coverage.md`, `ownerRounds.md`, `corpusA.json`, `corpusB.json`) · Budget: none, the
step writes no code

### Notes

- [R] Per topic, which lines are stale, duplicated, contradicted or never applied: the design
  rules; the Effect, Drizzle and Alchemy rules; the toolkit (workflow rules, `CLAUDE.md` files,
  the lab skill, the agents); `decisions.md`; the roadmap and the memory; and, from the history
  of past labs, which rule lines a review's finding cited and what became of it.
- [R] What the code itself teaches: per area, the conventions it follows consistently, each with
  an exemplar `path:line`, and the places where two styles coexist, so a neighbour copied from
  the wrong one earns a finding.
- [N:ai] The matrix each unit is scored by, from the owner's words above: (1) the worth of its
  subject, what a break costs (a bug or lost data, the structure, reading, taste); (2) the
  quality of its text (one requirement, answerable from a diff, says where it bends); (3) whether
  the code already shows it, consistently, so a pointer to an exemplar replaces the prose;
  (4) its record, the findings that cited it and how many were rejected. A worthy subject with a
  poor text is rewritten, an unworthy one goes whatever its text, and what the code shows becomes
  a pointer.
- [R] How portable each rule is: what in it names this application (a path, a symbol, a domain
  word, a link to another file), whether it reads whole when pasted into another project, and
  where the project's own facts it carries would live instead.
- [N:ai] The owner's word on portability reverses the matrix's `pointer` verdict: a rule the code
  shows is not replaced by a pointer into the code; it stays as a pattern free of the
  application, or goes. Counted by `grep` over `.claude/rules/` on 2026-12-16: 239 Markdown
  links (design 124, effect 76, drizzle 24, workflow 15) and 50 repository paths in backticks
  (design 39).
- [R] The basis: which few general rules today's blocks derive from, so a case is covered by a
  combination of rules and not by a block of its own; asked once the matrices and the
  portability tables are in.
- [R] Whether Claude Code can load a set of rules as a unit that is switched on and off (a
  plugin, a symlinked or imported folder, user-level rules), with path scoping kept.
- [N:ai] The neighbour lab already measured part of this (`decisions-coverage.md`): of 68 cases
  where the owner did not take the agent's pick, a written line gave the owner's answer in 29,
  and 20 of those lines sit in `docs/knowledge/`, the lab skill, a `CLAUDE.md` or a brief, which
  `make review-rules` never lists. Not re-run here.

### Output

## Knowledge

## Later

