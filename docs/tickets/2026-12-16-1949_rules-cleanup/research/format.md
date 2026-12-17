# Format: traits.sh, our use, and "cascade"

**Answer:** In traits.sh, a trait is one standalone requirement in its own file. Conflicts are removed when a trait is written, and the format has no precedence. Claude Code joins rule files without precedence. Of the CSS cascade only the relevance filter (`paths:`) has a counterpart, so any precedence must be written into the rules' text.

## 1. traits.sh (site + github.com/crosshatch/traits @ f23043f)
- **What a trait is:** one file per trait, `.agents/traits/<name>.md`, with YAML frontmatter (README.md:10).
- **Fields** (`traits/Trait.ts:9-41`):
  - `name`: kebab-case, at most 80 characters, also the filename.
  - `subject`: "The kind of artifact, action, … or situation to identify and assess."
  - `requirement`: "The authoritative, standalone assessment criterion."
  - `applicability` (optional): "Circumstances and exceptions."
  - `purpose`: "why that matters; not additional obligations."
  - `context` (optional, the body): "examples, diffs, references … not hidden requirements."
- **Length:** the format sets none. One rule per trait is enforced: `checkDecomposability` splits "multiple independently applicable rules" (Trait.ts:77). The repo's 123 traits run 8–43 lines, about 15 on average (`wc -l`).
- **References:** allowed in `context`. In practice no trait names another trait (searching each name: 0 hits). One trait in 123 names project paths. Library APIs are named freely.
- **Grouping:** none. The folder is flat. Scope comes from `applicability`: 64 of 123 traits have one, mostly "File types or languages: text/typescript".
- **Conflicts:** "incompatible requirements within an overlapping scope" (TraitConflict.ts:39). They are resolved at write time into "standalone, mutually compatible traits"; "The proposed trait takes precedence only where requirements directly conflict" (TraitDerivation.ts:255, 260).
- **Sharing:** "share them with your team" (README.md:24). Nothing is said about other projects.
- **Adoption here:** commit `9b2b9f8f3c` "Group rules by domain as traits".

## 2. Where our use departs from the source
1. Several traits share one file, as `### name` blocks, with prose and tables between them.
2. Binding prose sits outside any block: claude-md.md:15-25. This breaks claude-md.md:57, "Everything that binds is in Requirement or Applicability".
3. Links in Purpose: claude-md.md:61 and :72, instruction-patterns.md:20.
4. Requirements that depend on the outside:
   - "by the table" (claude-md.md:31) points outside the block.
   - `make doc-lint` (:68) is a project command.
   - Two requirements oblige linking: "link to its decision" (:46) and "link there" (instruction-patterns.md:24).
5. Several rules in one block:
   - `link-the-owner` holds three.
   - `size-limits` holds limit, check and split.
   - `requirement-is-a-traits-block` uses Applicability for a second rule, not for "when".

## 3. Cascade
**(a) Claude Code** (code.claude.com/docs/en/memory):
- Files are "concatenated into context rather than overriding each other"; files closer to where Claude was launched are "read last".
- Rules without `paths` load "with the same priority as `.claude/CLAUDE.md`".
- A path-scoped rule loads on Read, Write or Edit of a matching file.
- User rules load before project rules: "Neither set overrides the other … Claude may follow either one."
- On contradictions: "Claude may pick one arbitrarily."
- The docs set no general-vs-path-scoped precedence.

**(b) CSS** (MDN, Cascade introduction):
- A relevance filter keeps only the rules whose selector matches.
- Origin/layer: sort by origin and `!important`, then by layer order.
- Specificity: "the highest specificity wins."
- Source order: at equal specificity "the last declaration … is applied."

**(c) Counterparts:**
- Relevance: yes, `paths:`.
- Origin: the levels exist but have no precedence.
- Specificity: none.
- Source order: there is a load order, but the docs deny that it overrides anything.

## Options
- **A. Disjoint subjects** (the source's model; exceptions sit in the rule's own Applicability): every rule stays copyable. Cost: no "default plus narrower exception" pairs.
- **B. "narrows `<name>`":** the precedence is explicit. Cost: the reference dangles when a rule is copied alone; the source has 0 such references.
- **C. One precedence sentence per group** ("a narrower Subject wins"): specificity written as text. Cost: it binds only when loaded.
- **D. `paths:` alone:** free, but it resolves no conflict.

## Unverified
- Whether the site's "COPY SETUP PROMPT" implies use across projects; its text sets up "this project" only.
- MDN was read only up to 100k characters.
