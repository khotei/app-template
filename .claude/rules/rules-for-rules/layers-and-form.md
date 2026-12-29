---
paths:
  - ".claude/rules/**"
  - ".claude/agents/**"
  - ".claude/skills/**"
  - ".claude/CLAUDE.md"
  - "api/**/CLAUDE.md"
  - "domain/**/CLAUDE.md"
  - "application/**/CLAUDE.md"
  - "apps/**/CLAUDE.md"
  - "core/**/CLAUDE.md"
  - "e2e/**/CLAUDE.md"
  - "kernel/**/CLAUDE.md"
  - "packages/**/CLAUDE.md"
  - "runtime/**/CLAUDE.md"
  - "scripts/**/CLAUDE.md"
---

# Rules for rules: the layer of a line, the shape of a rule, a rule read alone

### line-sits-in-its-layer
- **Subject:** a line of the project's instructions (the files an agent loads by itself: each
  `CLAUDE.md` and the rules), by what it states.
- **Requirement:** it sits in the layer of what it states.
  - A principle, true in any project, and an idiom, the form one language, library or tool gives
    a principle, are rules.
  - A fact of the project (its folders, names, commands, values, the order of its parts) is no
    rule. It is a line of the `CLAUDE.md` of the folder where it binds: the root's where it binds
    every folder, and where it binds two, that of the folder a change that breaks it edits first.
  - A fact states what is, what a folder admits included, never an order to its reader:
    `never import the payment client in orders/` →
    `orders/ imports only its own models and the core library`.
- **Applicability:** what fits no layer at first sight lives here:

  | what the line states | where it lives |
  |---|---|
  | a language's, a library's or a tool's form | its idiom, naming the major version it holds for; dropping that language, library or tool leaves the other rules whole |
  | a house value or choice (a limit, a share, a message template, a list of pairs, one of the forms a language allows) | a fact line; the rule asks for "the <value> the project's instructions name": `at least a fifth` → `at least the share the project's instructions name` |
  | the project's members of a closed list | a fact line; the rule lists the members other rules define, "and those the project's instructions add" |
  | a principle that needs a fact to bind | its Applicability says what binds while no fact is named |
  | a definition | the Subject of the rule whose Subject the term is |
  | a check that refuses a break here and whose message does not print the fix | a fact line |
  | a procedure (an agent's steps) | a skill or an agent's definition |
  | why it is so | the rule's Purpose; its history, in the change's record or a doc for people |
- **Purpose:** a principle and an idiom paste into another project and work; a fact copied with
  them carries this project into that one, and a fact kept in a rule goes stale unseen.
- **Tier:** strict.

### rule-is-one-trait
- **Subject:** a rule of the set, as a block of its file.
- **Requirement:** it is one block holding one requirement: one property its Subject must have,
  each clause a part of that property, a case of it or its form, each judged yes or no from a
  diff or a text. The block is `### <kebab-case-id>`, then `- **Subject:**` what it applies to,
  `- **Requirement:**` what must be true, its parts as nested items, `- **Applicability:**` where
  it binds, where it does not and its exceptions, left out where it binds wherever its Subject
  is, `- **Purpose:**` why, adding no obligation, and `- **Tier:**` `strict`, `form`, or `strict`
  with its form clauses named. All that binds sits in Requirement or Applicability.
- **Applicability:** an ordered list whose first yes decides stays a list, and a lookup a table,
  inside the field it belongs to. Beside its blocks a file holds a heading and nothing that binds.
  A skill's steps are no rule and keep their own shape.
- **Purpose:** a reader finds what binds, where it stops, why, and how it is judged at the same
  place in every rule; the shape is a traits.sh trait's, its fields kept in the body.
- **Tier:** strict; form: the list and table layout.

### rule-reads-whole-alone
- **Subject:** a rule's text: its fields and its example.
- **Requirement:** pasted alone into another project on the same languages, libraries and tools,
  it reads whole and binds the same: it names no path, no link, no other rule, and no symbol,
  domain word or value of this project; its examples use a neutral domain (`Order`,
  `OrderService`, `<Name>Repository`); where it needs what only the project can give, it asks for
  "the <thing> the project's instructions name".
- **Applicability:** the names a library, a language or a tool gives are named, as they paste with
  it. A term the set defines in another rule carries its sense in a few words where this rule
  would not read without it. The file's heading and its `paths:` are the project's, re-pointed on
  a paste.
- **Purpose:** the owner copies a rule into another project and it works; a symbol of this project
  in a rule is a link nobody sees, which a rename turns false.
- **Tier:** strict.

### line-read-two-ways-has-an-example
- **Subject:** a line of a rule or of a `CLAUDE.md` that a reader could apply two ways.
- **Requirement:** one example shows the reading meant: `wrong → right` in the line, or after the
  rule's block a `diff` whose removed line ends in a comment that says why and whose added line
  passes.
- **Purpose:** an example settles which of two readings is meant where the words leave both.
- **Tier:** strict.
