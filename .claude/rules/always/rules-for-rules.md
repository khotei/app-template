# Rules for rules: one home for a requirement, two tiers, no difference kept

### one-home-per-requirement
- **Subject:** where a requirement or a fact an agent needs is written: a rule, a `CLAUDE.md`, an
  agent's definition, a skill, an agent's memory, a decision record, a doc written for people, a
  guide or a skill from outside the project, a brief that starts an agent, a plan.
- **Requirement:** a requirement is written once, in one rule, and a fact of the project once, in
  one `CLAUDE.md`; no other place states, paraphrases or contradicts it.
  - Two rules never state one requirement; what two rules yield together is not written as a
    third; an idiom adds only its library's form to the principle it serves.
  - An agent's definition or a skill holds its agent's steps, inputs and tools and the shape of
    what it hands back. A line of one, or of a brief or a plan, that binds what the work must be
    names its rule by the rule's id; a `CLAUDE.md` does the same, and none names a rule by the
    path of its file.
  - A memory, a decision record, a doc for people, an outside guide, a brief and a plan hold no
    requirement: an answer of the owner (the person who decides for the codebase) that decides
    one is written into its rule, and the place that said it, or its opposite, drops it.
  - What the code holds (a name, a signature, a list a search reproduces) has its home there. A
    line outside a rule shows it by its pattern (`<Name>Repository`) or names a stable anchor (a
    folder, a command, a package, a library's API, a unit of the project's infrastructure that a
    rule asks the project's instructions to name), never an instance a rename would make false.
    A home is searched for before a line is written; a line a rename would force to change is
    cut.
- **Applicability:**
  - A limit against irreversible loss (destroying work, exposing a secret) may be repeated in an
    agent's definition or a brief as a second barrier.
  - A record of a change (its message, its plan once done) says what was true when it was
    written, and a later rule does not make it a second copy.
- **Purpose:** a requirement in two places goes stale in one of them, and an agent that meets two
  versions may follow either; the one home that loads where the thing acts is what every agent
  reads.
- **Tier:** strict.

### tier-sets-how-a-rule-is-read
- **Subject:** how code is written and judged by a rule or clause of each Tier. Strict: a break
  costs a bug, lost or wrong data, a security hole, a contract that cannot change once deployed,
  or the structure (what a module exports, the direction of a dependency, where a kind of code
  lives as far as the place changes what imports it: a rule in a shared part is structure, a file
  in another folder of its own module form). Form: a break costs reading and consistency only. A
  neighbour: a unit of the same kind in the same folder or module that met the same choice,
  settling at its cited line the question the clause decides between the same options.
- **Requirement:** a strict clause is written and judged from its text wherever its Subject is,
  whatever the neighbours do. A form clause is written from its text and judged:
  - in code a change writes, from its text, except where at least two neighbours agree against
    it: there the code takes their side and no finding is raised;
  - in code a change leaves as it was, only where the unit departs from at least two agreeing
    neighbours, each cited.
- **Applicability:**
  - A unit that never met the choice (it computes inline, where no named function stood to be
    passed) is no neighbour for that clause.
  - A pass whose task is to bring accepted code or text in line with the rules, not a review of
    one change, reads every clause from its text.
  - For a rule about instruction files the structure is the set's: a requirement two agents
    would read two ways, find in two places, or miss where it binds. For a rule about a text
    others decide by (a commit message, a report, a finding), a false fact a reader acts on
    unseen is a bug.
- **Purpose:** a strict break does harm whatever the code around it does, so the text decides; a
  form break costs only consistency, which agreeing neighbours already give. New code then takes
  the rule's side wherever the code has not settled one, and accepted code is held for form only
  where it breaks from its neighbours.
- **Tier:** strict.

### difference-ends-in-rule-or-code
- **Subject:** a place where code and a rule that applies to it, or two rules in one case, ask
  for different things, however it is found (a review's finding, an implementer's doubt, a form
  clause that agreeing neighbours outvote, an instruction of the owner, the person who decides
  for the codebase, for one change, a lesson a run teaches that no rule states yet), and a
  finding raised against code.
- **Requirement:** it ends one of three ways, named in the change that settles it:
  - a detail or an Applicability added to a rule, where its Purpose is not at stake there or its
    text reads two ways;
  - a change of the code, where the Purpose is at stake;
  - a change of the rules, where one asks for the wrong thing or none states the lesson: the new
    text replaces the line it corrects rather than standing beside it, and the change names that
    line.

  The end is chosen by the rule's Purpose, a run that shows the harm, or the owner's word, never
  by the count of places written otherwise; each end that edits a rule is made on the owner's
  word. A pull of two rules ends only in their text. A finding is never set aside without one of
  the three, and one that misread the rule ends as the detail that prevents the misreading. No
  end is a new hook, lint rule or check script that refuses the break, nor one that counts a
  unit's lines. Until its end is made, the difference is an item of the open work the project's
  instructions name, naming each rule and each place.
- **Applicability:** a gate the owner orders as a change of its own is no such end. What a run
  teaches of an agent's own steps, which no rule holds, ends as a line of the skill or the agent's
  definition that holds them, in place of the line it corrects.
- **Purpose:** a difference kept is copied from either side by the next agent and raised again by
  the next review; ended, it costs one decision once, and the rules and the code say one thing.
  Code written one way is no proof against a rule.
- **Tier:** strict.
