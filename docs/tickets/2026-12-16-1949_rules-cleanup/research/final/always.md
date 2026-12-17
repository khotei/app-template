Loads in every agent, whatever file it reads or writes, a plan or a report with no file included:
proposed `paths:` none (the rule file has no front matter).

### two-rules-pull-apart
- **Subject:** a case where two rules each ask for code the other forbids, or where the owner (the
  person who decides for the codebase) explicitly instructs a change against a line of the
  project's instructions (a rule or a `CLAUDE.md` line).
- **Requirement:** the change takes the side this order gives, and its message (its commit
  message, or the plan it carries) names both rules, or the line the owner's instruction bends,
  and what the losing side costs: the owner's explicit instruction for that change; else, where
  both losses are concrete harm, no side until the owner picks one of the two options, each put
  with its cost; else, where only one rule's loss is concrete harm, that rule; else, in code the
  change edits, the code as it stands, and in code the change adds, the side two or more of its
  neighbours of the same kind agree on, or either side where they differ or fewer than two faced
  the choice.
- **Applicability:**
  - Concrete harm: a behaviour the changed code would show going wrong in a run a test or a user
    can make (a lost or doubled write, a skipped check, a wrong answer, a charge never billed); a
    loss only a reader or a later change would feel (convenience, consistency) is none.
  - The owner's explicit instruction: one written in the change's message with the line it bends
    and its cost; it holds for that change alone, and no finding is reported against it.
  - Two rules of equal scope. Where one rule's Applicability names a narrower case covering this
    one, that rule holds there and there is no pull. A reviewer reports a pull only where the
    change took a side other than this order gives.
- **Purpose:** a silent pick hides the trade-off from whoever lives with it; two agents that weigh
  the same losses in one order reach the same code, and the owner is asked only where both cost.
- **Tier:** strict: the side taken where one or both losses are concrete harm, and the message
  that names both rules and the cost there; form: the side taken where neither loss is concrete
  harm (the code as it stands, the neighbours' side).

### library-facts-from-the-pinned-version
- **Subject:** a name, option, default or behaviour of a library or tool from outside the codebase
  that a change writes, or that a plan, a report or an instruction states.
- **Requirement:** it is as the library's own code declares it at the version the project pins
  (installed, and kept as a copy the project can read, where the project's instructions name it),
  checked there before it is written; never taken from memory, from the library's website, or
  from how the codebase already calls it.
- **Applicability:**
  - Every library and tool the project pins, most of all a beta, a release candidate, a new major
    version or an API marked unstable; its guides and examples are read at the same pin, and where
    they differ from its code, the code holds. After a version bump the pin is the new version:
    each name the codebase uses is checked against it, the changelog listing the breaks.
  - A stable language or platform API is read in its own reference; a tool kept only as an image
    (an emulator), at the tag the project pins.
  - Where the library's guides prescribe a workflow (how a command runs, how a migration is made)
    that the project's instructions (the files an agent loads by itself: each `CLAUDE.md` and the
    rules) prescribe otherwise, the project's way holds.
  - Not the codebase's own code, which is read where it is declared.
- **Purpose:** memory holds an older release and the website the newest branch, both off the pin;
  a name from the wrong version fails to compile at best, and at worst compiles with other
  behaviour. A call in the codebase shows what its author expected, not what the library does.
- **Tier:** strict.

### claim-only-what-was-seen
- **Subject:** a statement of fact a later reader trusts without rerunning it, or an example,
  written in one of five kinds of text and no other: a commit message, a change's description, a
  report, a review finding, an instruction to an agent.
- **Requirement:** it names what showed it (a command and its result, a probe seen refused, a link
  opened on the lines it cites at a fixed revision, an example run through the project's checks),
  or it is marked unverified, or it is left out.
- **Applicability:**
  - Facts: a number, a behaviour, "X fails", "this link lands on these lines", "this example
    passes", "this instruction line changes what an agent does" (seen by running its task once with
    the line and once without). A choice and its trade-off need no run; a fact inside them does.
  - Text others already hold (a commit once pushed or shown for review): it stays, and its false
    fact is corrected by a new statement in the next text the trunk (the branch every change lands
    on) keeps of the change: its description where changes land by squash, else the next commit's
    message.
  - A fact or an example a rule states is shown in the message of the change that writes the rule,
    since a rule carries no link or path.
  - A comment in code is none of the five: the code it sits beside is its reader's evidence.
- **Purpose:** a fact nobody saw is trusted as if seen, and a change is decided on it; with the
  observation named, a reader trusts the text without rerunning anything, a reference stays true
  after the branch moves, and a dispute ends at an observation instead of a round of argument.
- **Tier:** strict.

`Tests pass` → `` `<test command>`: 212 passed, 0 failed ``

## Derived, not written

- A loss a change's message calls concrete harm is a statement of fact: it names the test or run
  that shows it, or is marked unverified, so a reviewer sees which side rests on a run (tie-break +
  claim-only).
- An owner's instruction to use a library form against a rule: the form is still checked at the
  pin before it is written, and the instruction bends only the rule (tie-break + library).
- A report or finding about what a library does names the pinned lines it read (library +
  claim-only).
- A version bump's message lists only the breaks the changelog or the pinned code showed (library
  + claim-only).

## Left out

- `behaviour-only-as-asked`: the Homes table (S20) homes it in `principles-structure`; a copy here
  would give it two homes. Cost: a plan written before any source file is touched does not load
  it (CC defect 6).
- The library basis's "Context" field ("start from the nearest complete example, then read the
  file that declares it"): a method, no yes/no on a diff, and the form has no such field.
- Claim-only's "a dispute is settled by making the observation, never by argument" as a
  requirement: a finding that disputes a fact is itself a statement of fact, which the Subject
  already lists, so it names its observation; the rest is Purpose.
- The tie-break's "say what each rule protects": the message names what the losing side costs,
  which is what a reader decides by; what each protects stays implicit.
