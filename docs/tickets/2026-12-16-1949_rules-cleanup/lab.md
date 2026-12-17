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
| L1 | Every line of the corpus has a verdict (keep, merge into, rewrite, delete) with its evidence and its score on the matrix of Notes, and each pair of lines that ask for different code is listed · visible: `research/` beside this file, one inventory per topic and one merged table | minimal | learn | ready to close |
| L2 | The rules for rules: the cascade as traits of its own (three layers, `Applicability`, the paste test, no two rules on one requirement, one tie-break), replacing what `workflow/claude-md.md`, `instruction-patterns.md` and `design/rule-conflicts.md` say today, and a skill that checks a rule set or a skill against them · visible: the skill run on today's rules names the blocks L1 found | minimal | build | ready to close |
| L3 | `.claude/rules/` is the basis L1 derives: portable rules per group, each block of today absorbed, derived by a combination, rehoused as a project fact or dropped · visible: the L2 skill passes on it, and `make review-rules` on a past range lists fewer lines | minimal | build | ready to close |
| L4 | `docs/knowledge/` is a person's reading and binds no agent: each requirement only a doc states moves into a rule, each fact an agent needs into a `CLAUDE.md`, and `decisions.md` keeps the why · visible: its diff and `make check` | minimal | build | ready to close |
| L5 | `CLAUDE.md` files, the lab skill, `stops.md`, the agents and each other skill say each thing once and pass the L2 skill · visible: their diff and the skill's report | minimal | build | ready to close |
| L6 | The roadmap and the memory hold only what is open and still true · visible: their diff, and the memory folder's listing | minimal | build | ready to close |
| L7 | Later: the items of the open list the owner picks | hard | build | todo |

L3–L6 are rough on purpose: L1's basis recuts them.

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
  - [A:ai] The owner, 2026-12-16: "plugin" was a metaphor for a set that works once dropped in
    and leaves nothing behind once taken out; no mechanism is asked for. One fact stands from
    the docs (code.claude.com/docs/en/memory, read by an agent, not by the main session): rule
    files are "concatenated into context rather than overriding each other", and on a
    contradiction "Claude may pick one arbitrarily", so a cascade exists only as far as the
    rules' own text writes it.
- [A:ai] The research, each file under `research/` and each an agent's report, checked by the
  main session only where a line below says so:
  - per topic, a verdict for each unit: `design.md`, `libraries.md`, `toolkit.md`,
    `decisions.md`, `roadmap-memory.md`; what became of past review findings: `history.md`;
  - what the code does with no rule at hand: `code-<area>.md` and `code-sweep.json`, 192
    conventions, and of 111 claimed places where one job is done two ways a second agent
    confirmed 71, about 42 of them in test code;
  - each unit on the matrix: `matrix-<slice>.md`, 643 rows; each claimed conflict reopened by a
    second agent: 88 checked, 52 real, 41 after grouping, of which the code and the owner's
    recorded word settle 38 and 3 need the owner: `merged.md`;
  - how portable each rule block is: `portability-<slice>.md`, of 212 blocks 35 portable as
    they stand, 82 once their links are cut, 44 patterns of a library, 46 a pattern mixed with
    a fact of this application, 5 such facts alone; 22 pairs where a narrower rule changes a
    general one and neither says so;
  - the format at its source and what a cascade can rest on: `format.md`.
- [A:ai] Checked by `grep` in the main session: `decisions.md:90,118` "a review alert" against
  `module-imports.md:31` "a critical review finding"; `handlers.md:32` forbids `Effect.ignore`
  where `errors-and-logs.md:19` shows it; `handlers.md:14` shows `buildApiOrder` where
  `decisions.md:521` rejects `buildApi<Model>`.
- [A:ai] The report's three unverified points, re-checked by nine agents (`research/verify-*.md`,
  merged in `research/verified.md`); the numbers above stand corrected by these:
  - recounted by script: 645 matrix rows, not 643 (keep 277, sharpen 156, pointer 34, merge 115,
    delete 28, owner 35); 213 rule blocks, not 212 (portable 35, after a trim 83, a library's
    pattern 45, mixed 45, a project fact 5), each scored exactly once; the undeclared overrides
    are 20 to 28 by how a marker is counted, not 22;
  - wrong as first reported: "243 of 341 `(REVIEW)` commits changed only `.md` files" counted
    commits that touched at least one; only `.md` are 174, of which 73 touch `docs/tickets/`
    alone, and 139 of the 341 touch a `.ts` file;
  - rejections: 132 records, 118 with a reason, "the rule does not apply here" 61 of them by a
    second reader's labels (50 of 121 by the first), and the chat of the later labs names 30
    more, none of them a misread of the code, 7 against a commit already pushed;
  - of the 13 owner overrides of a rule, 11 went against a written line; in 2 the rule's own
    clause sided with the owner and the agent had read it short;
  - what reaches an agent, from 37 sessions' transcripts: since the rules were grouped an
    implementer writing a `.ts` file holds on average 1,886 rule lines from 34 files;
    `docs/knowledge/` is never injected and is read in fragments, by implementers often and by
    Rules reviewers rarely (`database.md` 22 of 69 against 1 of 64); no implementer, reviewer or
    shaper of 295 read a memory topic file, only the index line arrives;
  - the rest of `docs/knowledge/` is scored: `architecture.md` is the project's map,
    `domain-map.md` folds into it, 62 of the glossary's entries are vocabulary of the rule set
    and 27 are the domain's; the requirements that only a doc states are listed in
    `verified.md`, each to move into a rule before its link is cut;
  - disputes by cost, 30 cases: one case, a Shape rewritten five times against a word of the
    owner kept in memory, cost 207k of the 341k main-session output tokens counted.
- [A:ai] The basis, derived from the rule files alone (`research/basis-<group>.md`, each the
  merge of two independent derivations) and replayed (`research/replay-*.md`); the agents'
  counts:
  - 234 units of today become 130 rules (structure 40 → 26, roles and naming 50 → 23, Effect
    59 → 33, tests, Drizzle and Alchemy 55 → 30, workflow 30 → 18), 53 more are derived by a
    combination, 110 lines are facts of the project, 39 units are dropped;
  - against 68 recorded disputes: 45 settle one way as recorded, 8 still split, 1 goes against
    the owner's recorded word, 14 no rule speaks of and rightly so;
  - against 25 units of accepted code: 2 draw no false or split finding; the basis raises 17
    findings the owner would reject and 17 that hang on a two-way reading. So as written it does
    not yet cut findings below today's rules;
  - why: a reason was moved out with the project fact that carried it, an Applicability was
    fitted to the rule and not to the code, and the groups, derived apart, state one requirement
    in two to five rules (14 pairs across groups, one requirement in five);
  - where the cascade's model did not fit, by each group's own account: a rule about rules, a
    convention of the house (a line length, a commit template), a language's own form and a
    project's extension of a closed list have no layer; some principles do nothing without the
    project's facts; a definition has no field of the trait.
- [A:ai] The basis against every source its derivation did not read (`research/cover-*.md`,
  merged in `research/readiness.md`); the agents' counts: of 1,149 binding lines outside the
  rules, 406 the basis already yields, 71 ask a clause of an existing rule (95 clauses once
  deduplicated), 7 a new rule, 234 are facts of the project for a `CLAUDE.md`, 246 are a
  person's reading, 119 bind the lab's process, 66 are cut. After coverage about 118 rules and
  1,840 lines stand against 213 blocks and 2,942 lines; a service file would load 1,397 rule
  lines against 2,108. The verdict: no rule is written yet. First one consolidated basis with
  one home for each requirement, re-replayed until accepted code draws no false finding; then
  the owner's round; then L2.
- [N:ai] Blockers the readiness names beside that: the root `CLAUDE.md` is asked to hold about
  94 lines against the 40 the doc lint enforces; four probes nobody ran (the path matcher's
  patterns, a worktree subagent's rule paths, two code facts); the Rules pass split by rule
  folder puts 18 of 21 co-loaded pairs of rules from different groups before different
  reviewers, and `lab-team-harness` is about to settle that split.
- [A:ai] The five bases consolidated into one set and replayed three times
  (`research/consolidated/`, `research/check-*-r<n>.md`); the agents' counts:
  - 104 rules in seven folders (always 3, structure 32, roles and naming 20, Effect 17,
    TypeScript 2, tests 18, data and deploy 12), 2,562 lines against today's 2,942; the text
    grew from 2,350 lines over the rounds, as each fix added a clause of Applicability;
  - units of accepted code that draw no false or two-way finding, by round: of the 25 the fixes
    were written for, 3, 13, 15; of 25 the fixes never saw, 1, 7, 6. The set does not converge
    on code it was not fitted to;
  - recorded disputes settled as recorded or rightly left to no rule: 62, 62, 65 of 68;
  - after round 3, 23 rules still draw a failure on code, among them the layer's place, a
    name's verb and suffix, a filter's name, the Effect module for a shape, a test's
    comparator, a comment: rules of form.
- [N:ai] Stop (three rounds of fixes, the unseen code no better): back to the Intent. The
  owner asked that the agent take the style from the code and the rules say why; a rule that
  fixes a form in words is read against every site of that form, and the code has more sites
  than a text lists.
- [A:ai] The hypothesis of two tiers, tested with a baseline (`research/tiers.md`,
  `research/tier-*.md`); the agents' counts, each run one reader's:
  - the tiers of the 104 rules: 43 strict, 25 form, 36 split between a strict and a form
    clause; two classifiers working apart agreed on 74; the strict rules and clauses are 995
    lines;
  - units of accepted code with no false or two-way finding, of 25 each:

    | Reading | the fixes' 25 | the unseen 25 | a fresh 25 |
    |---|---|---|---|
    | The rules of today, read as written | 7 | 4 | not run |
    | The consolidated set, every rule by its text | 15 | 6 | not run |
    | The consolidated set, by tier | 21 | 15 | 19 |

  - false and two-way findings: today's rules 26 and 13 on the first 25, 24 and 31 on the
    second; by tier 3 and 2, 4 and 7, 2 and 7 on the three; an implementer's rules of today are
    34 files and 1,970 lines a unit;
  - what the tiered reading gives up: the code's own two styles, which a reviewer no longer
    flags where the neighbours differ (13 of the 29 recorded or verified defects it did not
    flag in the first 25; today's rules left 9 unflagged there). Those are the alignment of the
    first `Later` line, not a review's;
  - what is left false comes from strict clauses that fix how a case is built or ban a spelling
    outright ("a failure compared whole", "never a cast"), each wanting its Applicability, and
    one rule tiered strict that reads as form (`unit-test-doubles-only-its-boundaries`).
- [A:ai] One pass of edits to the clauses that read two ways, then a tiered replay a second
  reader re-judged (`research/fix-r4.md`, `research/tier-r4-*.md`, `research/units-r4.md`;
  `research/consolidated/` and `research/tiers.md` now hold the edited text). 14 edits: 9
  Applicability, 4 tiers, the neighbour test (a neighbour counts only where it faced the same
  choice); the seven files 2,562 to 2,597 lines. The second reader's counts, of 25 units each:

  | Sample | clean | false | two-way | true |
  |---|---|---|---|---|
  | unseen A | 14 | 7 | 11 | 3 |
  | unseen B | 20 | 4 | 4 | 2 |
  | the earlier fresh 25, now seen | 22 | 1 | 2 | 6 |

  The criterion, no false finding on unseen code, is not met. Of the 11 false findings on the
  two unseen samples the readers call 10 "the rule is right, the code lags and nothing records
  it" (two string parameters that swap unseen, a library's cast that drops `undefined`, a copy
  of a fact with no comparing test, a limit tested short of its edge) and 1 a clause wider than
  its harm (`callback-is-a-lambda` on an overloaded predicate). The 15 two-way readings sit in
  `parameters-readable-at-the-call`, `assertion-sees-what-it-claims`, `behaviour-only-as-asked`,
  `one-source-per-fact`, `test-checks-a-requirement` and the neighbour test's "its folder". No
  edit silenced a true finding of the fresh sample. 229 application files remain unread by any
  round, of 351.
- [N:ai] Stop (the same thing fixed twice): no further round of edits fitted to a sample. Each
  new 25 units brings new places, so a sample cannot end it. The scheme that counts a finding
  on accepted code as false is also the owner's objection of L0.11: most of what it calls false
  is code to change. What ends it is one reading of all the code by the set's text, each
  finding ended as a detail of the rule, a change of the code, or a change of the rule.
- [A:ai] Whose word stood behind each clause the draft bent to the code
  (`research/owner-word-*.md`, each trace re-checked by a second agent, which changed 61 rows):
  79 clauses; the replaced line was the owner's in 32, an agent's in 33, a library's in 6,
  unknown in 8. Outcomes: 37 keep the draft clause, 24 add an Applicability, 9 restore the rule
  and change the code (among them a test-support export's doc naming its role, 13 places with
  it and 62 without; a partial call passed as a callback; an effectful helper as
  `Effect.fnUntraced`; `chats.user_id` without a delete action), 9 where two of the owner's
  words pull apart.
- [A:ai] The final text (`research/final/`, `research/rules-for-rules/`). The set: 105 rules
  in seven files, 2,953 lines, each with Subject, Requirement, Applicability, Purpose and Tier
  (41 strict, 26 form, 38 split); 13 places where two rules said one thing or asked for
  different code ended. The rules for rules: 11 rules and the refined tie-break, with the
  skill `rules-check`; two critics raised 51 findings, 45 fixed, 7 rejected with their basis.
  `final/alignment.md`: 457 places of the code under 27 rules that the text now asks to change
  (60 against a strict clause, 397 against a form clause). `final/settled.md`: 104 choices
  made in the owner's place, each with its other side and what reversing it costs.
  `final/project-lines.md`: 53 lines for the `CLAUDE.md` files. The agents' counts.
- [A:ai] The four probes (`research/probe-*.md`): a `paths:` pattern is a glob relative to the
  folder holding `.claude`, braces and a slash-less pattern are documented, and a rule loads on
  a Read, Write, Edit or a one-file `cat`, `head`, `sed -n`, `grep`; a subagent in a worktree
  under `.claude/worktrees/` gets the main tree's rules, not the worktree's; a Run's statuses
  are written out in the model and in the table, the compiler refusing a mismatch of the full
  list and only a test one of the active subset; in effect 4.2.1 `tapCauseIf`, `tapCause` and
  `catchCause` do not run on an interrupt, `onError`, `onExit`, `onInterrupt` and `ensuring` do.
- [N:ai] `merged.md` and the matrices were written before the owner's word on portable rules:
  where they say "replace by a pointer to the exemplar `path:line`", read "state the pattern
  free of the application, or drop it".
- [D] (the owner, 2026-12-16: "Вроде бы все звучит отлично", to the report whose two questions
  took the recommendation on a yes) **The cascade.** Three layers by generality: a principle, an
  idiom of one library, a fact of the project, which is no rule and lives in the project's map.
  A rule is one trait with Subject, Requirement, Applicability and Purpose, neutral examples
  only, no link, no path and no symbol of this application; a narrower rule names its own
  scope; no two rules state one requirement, and what follows from two others is dropped.
- [D] (the owner, the same word) **One tie-break.** `design/rule-conflicts.md` is the only way
  two lines that pull apart are settled: the agent decides where one loss is concrete, leaves
  the code where neither is, and asks the owner only where both are.
- [D] (the owner, 2026-12-16) "поставь задачу либо создать скилл, либо тоже создать правила для
  правил […] вот эту каскадность […] чтобы ее можно было перепроверить, да, существующие
  скиллы": step L2, and L5 runs it over the skills.
- [D] (the owner, 2026-12-16) "мы в конце можем запустить, может быть, отдельной веткой то
  изменение там кода, тестов": the first `Later` line.
- [D] (the owner, 2026-12-16) "не соответствует нашим целям, тем выводам, которые мы пришли,
  изучая материалы, можем спокойно резать. То есть […] родмапы, памяти, правила, cloud-MD,
  decision. […] мы не просто отрезаем, а проведя исследование, оценив эти правила […] можем
  смело отрезать вещи, которые действительно мешают агенту работать, которые запутывают его,
  запутывают меня." A unit the research scores as serving neither the goal nor the cascade is
  cut in its step without a question to the owner; the step's report lists what went and the
  row of the matrix it rests on.
- [D] (the owner, 2026-12-16) "все, что должно быть для и-агента, оно должно быть в файлах для
  и-агента, который он читает […] автоматически. То, что у нас в knowledge и в доках, это чисто
  для человека записи. […] А все, что для и-агента, должно находиться в соответствующих
  правилах […] или в CloudMD, или в рулах, там, в соответствующей группе." What an agent must
  know loads by itself: a pattern in a rule of its group, a fact of the project in a
  `CLAUDE.md`. `docs/knowledge/` is written for a person and binds no agent; no rule, agent
  file or `CLAUDE.md` rests a requirement on a link into it.
- [N:ai] That decision moves the third layer of the cascade: the project's facts an agent needs
  live in the `CLAUDE.md` of the root and of each workspace, not in `architecture.md`, which
  stays the person's account of the same.
- [D] (the owner, 2026-12-17: "ok", to the question "Принимаю два уровня чтения как основу
  набора?") **Two tiers.** A strict rule or clause, whose break costs a bug, data, security, an
  irreversible contract or the structure, a reviewer flags from its text. A form rule or clause
  tells the implementer how to write and why; a reviewer raises it only where the unit departs
  from at least two agreeing neighbours of its kind. The code's own two styles are aligned by
  the first `Later` line, not by a review. The tier is a field of a rule (L2).
- [D] (the owner, 2026-12-17: "ok", to the question "Добавляю это уточнение в правило о двух
  уровнях?", asked after his "если правило нарушено, а сосед нарушен тоже то, правило не
  применяется?") **Form on new code.** The neighbour test guards accepted code. In code a
  change adds, where the neighbours differ among themselves a reviewer raises a form rule from
  its text, so new code takes the rule's side; where the neighbours agree against the rule the
  code follows them, no finding, and a `Later` line records that the rule and the code differ.
- [N:ai] No replay covers that refinement: every run read accepted code, where it changes
  nothing. Its first evidence is the first step built under the new set.
- [D] (the owner, 2026-12-17) "Lets try to strive to write code by rules. If there are
  conflicts then we should revisit rule. Write details and есть Applicability, or others, chage
  code, change rule." Code is written by the rules. A place where a rule and the code differ is
  never kept: it ends as a detail or an Applicability added to the rule, as a change of the
  code, or as a change of the rule. Earlier the same day, on "Код везде написан одинаково, а
  правило требует иного": "What if agent write same code but write it with not align with
  rules? Then this code become trully, but this is agent issue": code written one way is no
  proof against a rule.
- [N:ai] What follows for the set: a strict rule never yields to the code; a form rule the
  owner dictated or a library's own source shows does not yield to a majority in the code; the
  code decides only where a rule was an agent's and nobody chose it. The two tiers say what a
  reviewer may hold a step for; they do not let a difference stand, which is recorded and
  ended one of the three ways.
- [D] (the owner, 2026-12-17, on "устанавливается, чьё было правило — Ваше, библиотеки или
  агента") "We should refine these things. There should no be conflicts and everyting should be
  in rules. Memory,decisions should be removed by conflicts." The rules are the one place a
  requirement lives. Whose word stood behind a line is asked once, to choose the side; the
  chosen text goes into the rule, and the memory file or the decision that said it, or said
  the opposite, is removed.
- [D] (the owner, 2026-12-17) "Just remove memories&decisions and apply what you found (refined
  rules, md files) to current system and rules, md files." and "My initial goal is to remove
  conflicts, between rules, agents reviwers, ... everything what did we discuss". The draft set
  replaces `.claude/rules/`, the project's facts go into the `CLAUDE.md` files, the memory
  files and `docs/knowledge/decisions.md` are removed, and the agent files and the lab skill
  lose each line that contradicts the set. The steps of the Map are built now, without a
  further round of questions.
- [N:ai] The memory folder is copied to
  `/Users/v/.claude/projects/-Users-v-lab-app-template/memory-backup-2026-12-17/` (38 files,
  `ls | wc -l` on both), which the No-go asks before any memory file goes. The agent files and
  the skill are also edited in the `lab-team-harness` worktree: only contradicted lines and
  paths of renamed rule files change here, no move.
- [D] (the owner, 2026-12-17) "lets allow insteaddd of 80 120, in order if rule includes code
  examples. others are ok." A rule file's limit is 120 lines, so a rule keeps its code
  examples; a `CLAUDE.md` stays at 40. The order of the apply and the choices named with it
  stand.
- [D] (the owner, 2026-12-17) "CLAUDE.md I think could be 80". A `CLAUDE.md`'s limit is 80
  lines, a rule file's 120.
- [D] (the owner, 2026-12-17) "Let 120 too". A `CLAUDE.md`'s limit is 120 lines, as a rule
  file's; this replaces the 80 of the line above.
- [N:ai] The neighbour lab already measured part of this (`decisions-coverage.md`): of 68 cases
  where the owner did not take the agent's pick, a written line gave the owner's answer in 29,
  and 20 of those lines sit in `docs/knowledge/`, the lab skill, a `CLAUDE.md` or a brief, which
  `make review-rules` never lists. Not re-run here.

### Output

## L2–L6 — The install

### Notes

- [A:ai] The set is in the tree, one commit a step, by a workflow of `opus xhigh` builders and
  three read-only reviewers: L2.1 `210bc3e1e0` (rules for rules, the `rules-check` skill), L3.1
  `24c93ca8e6` (the 102 rules of research/final/ in new folders, 43 old files deleted), L4.1
  `88f6fb2983` (`docs/knowledge/decisions.md` deleted, `domain-map.md` folded into
  `architecture.md`, lint messages cite rule ids), L5.1 `b20b8cad1c` (seven `CLAUDE.md` files as
  the project layer), L5.2 `91ba3abdf6` (agents and the lab skill cite rule ids, `stops.md`
  deleted), L6.1 `68f6ea911e` (memory cut to two machine-fact files, roadmap 1,442 → 1,301
  lines), L6.2 `3020c20cb3` (the review's 43 findings ended: 32 a line cut or repointed, 6 a
  detail or Applicability, 5 a rule changed).
- [A:ai] Counted at `3020c20cb3` by `find`, `wc -l` and `grep -c '^### '`: `.claude/rules/` 46
  files, 3,466 lines, 137 rules; the seven `CLAUDE.md` files 410 lines, the root 120; the lab
  skill 276 lines, the four agents 200. `make review-rules` on
  `repos/effect/packages/effect/src/Layer.ts` lists 6 rule files, 344 lines. `make check` run by
  the main session on that commit: exit 0, 480 unit and 117 e2e tests passed.
- [N:ai] Stop (a foreign edit): the first run stopped before L5.2 on
  `application/core/chat/domain/message/message.model.ts`, `}) {}` turned `}) { }` twice by no
  step of the run; the main session kept it as a patch outside the tree, restored the file by
  name and started the run again from L5.2.
- [N:ai] The builders' choices made for the owner are listed in each commit's body and in
  research/final/settled.md; the code places the rules now differ from are the roadmap's entry
  `rules-alignment` (research/final/alignment.md, 459 places).
- [N:ai] Not shown by a run: that an agent writes fitting code under the new set at once; that
  Claude Code's loader matches `application/**/CLAUDE.md` against `application/CLAUDE.md`.

## Knowledge

## Later

- For `lab-team-harness`, not written into its tree from here: a Rules pass split by the diff's
  files or held by one reviewer, never by rule folder, each reviewer handed the touched
  `CLAUDE.md` files; and the 119 lines of the corpus that bind the lab's process —
  research/readiness.md, sections 4 and 7 — open
- The code does one job two ways in 71 places a second agent confirmed, about 42 of them in
  tests (how a mock's calls are recorded, where a test's layer is built, how models are
  compared): aligned in a branch of its own once the rules are settled, on the owner's word of
  2026-12-16 — research/code-sweep.json — open
- The review procedure sends findings to `Later` or to the owner by construction (a `judgement`
  finding, up to four review occasions a step) — research/merged.md, root cause 6 — open, for
  `lab-team-harness`
- The requirements that only a doc of `docs/knowledge/` states (`tooling.md`, `database.md`,
  `aws.md`, `testing.md`, `architecture.md`, `domain-map.md`) move into rules before their links
  are cut — research/verified.md, section 2 — open, for L3 and L4
- The rules' totals verb is `sum` (`verb-marks-the-kind-of-work`, the `Store` and `Repository`
  rows of `name-carries-its-role`), the code's `aggregate`: `LlmUsageRepository.aggregate`,
  `LlmUsageStore.aggregate`, their callers and the e2e tests (`git grep -n -w aggregate --
  application`); no `CLAUDE.md` line names the verb, so the code changes — the L3.1 and L5.1
  reports — open
- `comment-says-why` names a test-support export's role in the doubles' words (a stub, a
  recorder, a scripted sequence), while the code's docs say fake or mock and 9 files carry the
  `.test-fake` suffix the root `CLAUDE.md` lists: the words and the suffix change together — the
  L3.1 report — open
- The limit against irreversible loss (a command that destroys, recreates or wipes what the
  session did not create runs only on the owner's word) is a line of `runtime/CLAUDE.md` and of
  the briefs, and no rule states it, nor the rule that every brief carries the safety lines
  (research/rules-for-rules/revision.md, CD5) — the L3.1 and L5.1 reports — done in L6.1: the
  rule `destroy-or-expose-only-on-the-owners-word`, the kept branch a line of the root `CLAUDE.md`,
  and `runtime/CLAUDE.md`'s order line cut

- The memory's process lines, deleted in L6.1, which no agent file or skill holds yet: ask only
  for what is hard to undo or others see; a spike's draft PR opened unasked; a push after each
  green commit once a PR exists; a GitHub comment opening `🤖 **Claude:**` (against the owner's
  "no emoji", research/cover-memory.md Q1); upstream issues collected before one filing pass;
  audits by topic cross-read before a plan; a term checked at a primary source; a web page's
  images read; a workflow brief opening with the owner's dated words; no commit into a tree an
  implementer builds in; issues sharing a tree built one after another; the owner's reading of a
  step as a pass to strip weak decisions; after an "ok", the part that departs restated —
  research/cover-memory.md §1 (U4, U10, U12, U13, U17, U23, U31, U39, U40, U42, U44, U47, U53),
  their text also in the memory's backup folder of 2026-12-17 — open, for `lab-team-harness`
- `/lab` made model-invocable again, and `CLAUDE.md`, `sdd.md` and the README no longer restating
  it (the design audit of 2026-11-19, not verified; the skill's front matter still sets
  `disable-model-invocation: true`) — moved from the roadmap in L6.1 — open, for
  `lab-team-harness`
- `review-brief` cites the owner's private style file and Russian literals (the design audit of
  2026-11-19, not verified; its step 4 still names `communication-style.md`) — moved from the
  roadmap in L6.1 — open
- The test-file layout the root `CLAUDE.md` states, one `<flow>` per operation and a `describe`
  per method, against the code: 18 test files outside `application/` hold their cases under one
  `describe`, 5 in chat's tests keep cases at file level, most over several methods, and 33 in
  `application/` have no `<flow>` (counted by `ddd-structure`, not recounted) — moved from the
  roadmap in L6.1 — open
- `LlmPriceRefresher.layer` closes `LlmPricePageClient.layer`, where
  `unit-closes-over-its-own-dependencies` keeps a client open in every construction over it: the
  rule's Applicability names a client of ours with no settings, or the refresher leaves it open —
  moved from the roadmap (`spend-limits`) in L6.1 — open
- The glossary has no entry for a user's active-Runs limit (`USER_ACTIVE_RUNS_LIMIT`) — moved
  from the roadmap (`spend-limits`) in L6.1 — open
- Ask the owner whether to run the toolkit's replays for this lab's rule edits, naming their cost,
  as `toolkit-replays-on-the-owners-word` asks; the roadmap's item for `spend-limits` L4's rule
  edits folds into it — moved from the roadmap in L6.1 — open
- `screen-ranks-its-elements` was written in L6.1 from the memory `design-hierarchy-and-reach`, an
  option the research left to the owner (research/consolidated/allocation.md, P13): the owner
  keeps it, or it goes with its file — open
