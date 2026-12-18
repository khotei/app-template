**Answer:** Nobody I found reads every option an agent considered. Teams that let agents decide on their own do three things. They send people only to the changes that are risky or touch flagged areas, chosen by path or classifier, never by sampling. They judge everything else against standards a person wrote once: specs, held-out scenarios, `CLAUDE.md`, `REVIEW.md` or scoped rules, lints and tests, plus a fresh agent reviewer. They turn each override into a rule, a lint or a test, and keep that set small on purpose. Two groups recorded the decisions themselves: OpenAI's Codex team in a decision log inside the plan, and Every in plan files with `session-settled:` decisions that later reviews may not reopen.

## By practitioner (questions 1–6)

**Anthropic, Claude Code team** ("How the Claude Code team does code review", https://claude.dev/blog/solving-code-review-at-anthropic/; read through WebFetch)
- (1) Risk tiers. Low risk ("Docs, copy, internal-only features, additive changes behind a flag") needs no person once automated review and security checks are green. Medium needs one person, high needs two. "A classifier reads the change and picks its risk tier." "Some paths always need a person, anything owners have listed as sensitive and any CI workflow file." "Only authors on the repo's trusted list get the lighter paths." "Automated review can clear a low-risk change, but it can't fill a slot that calls for a human." Simon Willison quotes the same post (https://simonwillison.net/2026/Oct/16/code-review/): "We think 'did a human read the code?' is an imprecise proxy for… what could go wrong with this change, and which check—automated or human—is the right one to catch it?"
- (2) Where decisions are recorded: "The PR template asks how the change was tested and how to undo it."
- (3) The standard: `CLAUDE.md` ("Every review loads it") and a `REVIEW.md` written by code owners. The post says `REVIEW.md` should state "what failure looks like in that repo", cap nits, list paths to skip, and ask for "a file and line as evidence instead of a guess". Several bug-hunting agents run in parallel, then a vote: only findings enough agents agree on are posted. "A PR can't merge while any finding from the bug review or the security review is still open."
- (4) After an override: "When the automated reviewer keeps flagging the same thing, we fix it at the source: in the skill, with a lint rule, or with updates to instructional files." "Any incidents are now an eval." The reviewer runs against that set daily, and a change to prompts, tools or model is kept only if the score rises. Advice: "start strict and loosen with evidence". Admitted gap: "We don't yet have circuit breakers that tighten approval when those numbers move."
- (6) Numbers from the post: merged PRs to Claude Code more than doubled from June to September while the share reverted fell more than 40%. One review-and-fix round was enough for 65% → 78% of changes; five or more rounds went 8.9% → 1.5%.
- A December 2026 Anthropic post adds that about a third of changes ship with no human review, and reverts per 1,000 merges fell from 4.9 to 1.6. I saw these only in secondary coverage (fourweekmba.com); the primary was not found.

**Anthropic, Claude Code best practices** (https://code.claude.com/docs/en/best-practices)
- (3) "`CLAUDE.md` is for guidelines, and Claude is allowed to decide a guideline doesn't apply." "If something has to happen every time, make it a hook, a deny rule, or a managed setting." "With the actual code in front of it, Claude is usually better placed to make that call than a rule you wrote in advance."
- (3) On reviewers: "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers and tests for cases that can't happen." Suggested reviewer prompt: "review … against SPEC.md … report gaps that affect correctness and skip style".
- (4) Growth control: "Keep CLAUDE.md short … only holds what Claude couldn't work out from the code itself", including "Anything you've had to correct twice already". "If the line is getting lost in a long file, the file needs to be shorter." "If you ever find yourself at forty of them [hooks/deny rules], most are probably preferences that Claude could have weighed on its own."
- (5) For unattended runs, a person signs off on "the merge, the deploy, or anything else you can't take back".

**Anthropic, auto mode** (https://www.anthropic.com/engineering/claude-code-auto-mode)
- (5) Blocked by default: irreversible loss (force push, mass delete, sending data out), weakening monitoring or defences, acting on untrusted things, and skipping safeguards on shared systems ("pushing directly to main or running production deploys"). "everything the agent chooses on its own is unauthorized until the user says otherwise."
- (6) Users accept 93% of manual prompts ("approval fatigue"). After "3 consecutive denials or 20 total … escalate to the human." The full pipeline misses 17% of real overeager actions.

**OpenAI Codex team, harness engineering** (https://openai.com/index/harness-engineering/)
- (1) "Humans may review pull requests, but aren't required to." "Over time, we've pushed almost all review effort towards being handled agent-to-agent."
- (2) "complex work is captured in execution plans with progress and decision logs that are checked into the repository". `docs/` is "the system of record".
- (3)(4) "Review comments, refactoring pull requests, and user-facing bugs are captured as documentation updates or encoded directly into tooling." "When documentation falls short, we promote the rule into code." Lint error messages "inject remediation instructions into agent context". "Human taste is captured once, then enforced continuously." Entropy is handled by a recurring doc-gardening agent and background cleanup PRs ("reviewed in under a minute and automerged"). Before that, every Friday (20% of the week) went to cleaning "AI slop", which "didn't scale".
- (5) "Escalate to a human only when judgment is required."
- (6) A short `AGENTS.md`, "roughly 100 lines … a map". About 1,500 PRs, 3 to 7 engineers, 3.5 PRs per engineer per day, about 1M lines, 0 written by hand.

**OpenAI ExecPlans** (https://developers.openai.com/cookbook/articles/codex_exec_plans)
- (2) The Decision Log requires "Record every decision made while working on the plan", with Decision, Rationale and Date/Author fields. There is also a "Surprises & Discoveries" section with evidence.
- (5) No escalation list. Instead: "do not prompt the user for 'next steps'; simply proceed", "Resolve ambiguities autonomously", "Do not outsource key decisions to the reader."

**StrongDM software factory** (https://factory.strongdm.ai/, plus https://simonwillison.net/2026/Feb/7/software-factory/)
- (1) "Code must not be written by humans" / "Code must not be reviewed by humans".
- (3) Scenarios are end-to-end user stories, "often stored outside the codebase (similar to a 'holdout' set in model training)". They are scored as "satisfaction" ("what fraction of them likely satisfy the user?") and run against digital twins of Okta, Slack and similar services. "The loop runs until the holdout scenarios pass (and stay passing)."
- (6) "$1,000 on tokens today per human engineer".
- The site does not say who writes the scenarios. Willison's objection: "How could that possibly be a sensible strategy" given LLMs' inhuman mistakes.

**Stripe Minions** (part 1: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents; part 2: https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)
- (1) Every PR gets human review: "Though humans review the code, minions write it from start to finish."
- (3) "almost all agent rules at Stripe are conditionally applied based on subdirectories". "we use unconditional global rules very judiciously", because otherwise "the agent's whole context window would fill with rules before the agent even starts." Blueprints mix deterministic nodes with agent nodes. CI runs at most twice, then the branch goes to a person.
- (6) More than 1,300 PRs merged per week.

**Every, compound engineering** (https://github.com/EveryInc/compound-engineering-plugin; I read `docs/guides/ce-code-review.md`, `docs/guides/ce-compound.md` and `skills/ce-code-review/references/action-class-rubric.md`)
- (1) Each finding gets a severity P0–P3 (P3 = "User's discretion") and an `autofix_class`: `gated_auto`, `manual` (needs "product intent, architecture, or cross-cutting refactors") or `advisory`. "When reviewers disagree, keep the more cautious class." "A person decides whether to loosen a protection the reviewed change adds or tightens."
- (2) Plans live in `docs/plans/`. "When a discovered plan carries `session-settled:` decisions, a finding that merely prefers a different approach is discarded. A real defect inside a settled approach keeps its full severity." A behaviour rule the diff adds that the plan never asked for is "reported as a P3 advisory finding for you to keep or remove".
- (4) Escalation of form: "When a Full capture's overlap check scores High against an existing learning, the problem has happened again although the note was there. The skill treats that as evidence the note did not work". The lesson moves up to a test or lint rule, then to `CODING_STANDARDS.md`. "The learning is replaced only after the stronger form is written and has passed its validation." Each run writes "At most one added test, added or tightened lint rule, or standard, and at most one doc". A refresh consolidates or deletes stale learnings.
- Guide (https://every.to/guides/compound-engineering, via search snippet, not opened): "If you trust the plan, there's no need to watch every line of code."

**Mitchell Hashimoto** (https://mitchellh.com/writing/my-ai-adoption-journey, https://mitchellh.com/writing/non-trivial-vibing)
- (4) "anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again." "Each line in that file [`AGENTS.md`] is based on a bad agent behavior."
- (1) "Please don't ever ship AI-written code without a thorough manual review." "I'm not shipping code I don't understand." He runs "anti-slop sessions" and redesigned the data model himself (a struct of optionals became a tagged union).
- He has no post on an orchestrator: his writing index (https://mitchellh.com/writing) shows no such post through November 2026.

**Simon Willison**
- "Don't file pull requests with code you haven't reviewed yourself." "Agents write convincing looking pull request descriptions. You need to review these too!" (https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns)
- "Your job is to deliver code you have proven to work." "A computer can never be held accountable." (https://simonwillison.net/2025/Dec/18/code-proven-to-work/)

**Kent Beck** (https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes, summarised by WebFetch)
- Warning signs: "Loops. Functionality I hadn't asked for (even if it was a reasonable next step)", and disabled or deleted tests. He "intruded more on the design" and kept the design direction for himself.
- His system prompt: TDD, and "Never mix structural and behavioral changes in the same commit."

**Birgitta Böckeler / Thoughtworks** (https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- "Whenever an issue happens multiple times, the feedforward and feedback controls should be improved." A harness should "direct [human input] to where our input is most important." "Correctness is outside any sensor's remit if the human didn't clearly specify what they wanted."
- Open question she names: "How do we keep a harness coherent as it grows, with guides and sensors in sync, not contradicting each other?"

**Geoffrey Huntley, Ralph** (https://ghuntley.com/ralph/)
- "Each time Ralph does something bad, Ralph gets tuned - like a guitar." "update your standard library to steer it", or "your specifications may be incorrect".
- On the plan file: "The TODO list is what I'm watching like a hawk. And I throw it out often." Ralph updates `@AGENT.md` itself, "but keep it brief". "There is no way this is possible without senior expertise guiding Ralph."

**Peter Steinberger** (https://steipete.me/posts/2025/shipping-at-inference-speed)
- "These days I don't read much code anymore." "The important decisions these days are language/ecosystem and dependencies." "I maintain docs for subsystems and features in a docs folder."

**Armin Ronacher**
- "the pull request review clearly turns into the bottleneck … it cannot really be automated." "Non-sentient machines will never be able to carry responsibility." (https://lucumr.pocoo.org/2026/2/13/the-final-bottleneck/)
- Agents "add fallbacks instead of making bad states impossible … invent bad abstractions". "Looping is powerful but it removes responsibility more and more." (https://lucumr.pocoo.org/2026/6/23/the-coming-loop/)

**Cursor Bugbot** (https://cursor.com/blog/bugbot-learning)
- (4) Learns rules from reviewers' reactions and replies: "promote a candidate rule to active status" as signal builds; "if an active rule starts generating consistent negative signal, Bugbot can disable it". "You can also edit or delete rules directly in the UI."
- (6) More than 44,000 learned rules across more than 110,000 repos. 78.13% of flagged bugs were resolved by merge, across 50,310 PRs.

**Cognition / Devin** (https://cognition.com/blog/how-cognition-uses-devin-to-build-devin)
- Humans review Devin's PRs ("We review the PR, not the logs"). A Playbook is written when "the same instructions" recur, with "Advice to correct Devin's priors". 659 Devin PRs merged in a week.

**Others, thinner:**
- Gas Town (https://github.com/gastownhall/gastown): a "Bors-style merge queue — polecats never push directly to main", with escalations routed "Deacon -> Mayor -> Overseer based on severity".
- Ramp (https://ramp.com/blog/introducing-inspect): 74% of merged PRs, "fully reviewed".
- Shopify careers page: River wrote "about one in eight pull requests … reviewed by us".
- Amp: `.agents/checks/*.md`, one review agent per check, scoped by folder. Seen only in search snippets of https://ampcode.com/news/liberating-code-review.
- Dan Shapiro's Level 5 "dark factory", "a black box that turns specs into software": secondary sources only.

## The patterns

1. **Risk-tiered human gate.** Used by Anthropic, and Stripe, Ramp and Shopify in the "review everything" variant.
   - How it works: a classifier or path list picks the tier, low risk merges on automated checks alone, and listed paths always need a person.
   - Known failure: the tiers are only as good as the classifier, and there are no circuit breakers yet (Anthropic's own words). Ronacher: review becomes the bottleneck.
2. **Holdout validation, nobody reads the code.** Used by StrongDM and OpenAI's harness team.
   - How it works: the standard is scenarios the agent cannot see, plus digital twins or lints.
   - Known failure: costly (StrongDM's $1,000 per engineer per day). Correctness is only as good as the spec (Böckeler). Slop builds up and needs garbage-collection agents (OpenAI's lost Fridays).
3. **Ratchet: every mistake becomes a harness change.** Used by Hashimoto, Huntley, Böckeler, Boris Cherny (secondary), Cognition Playbooks and Every.
   - How it works: a repeated override moves to the strongest form that can hold it: rule, then lint or test, then hook.
   - Known failure: rules grow and contradict each other. The counter-measures are size caps (OpenAI about 100 lines, Stripe scoped-only, the Claude docs' "forty hooks"), promote-or-disable by signal (Bugbot), and deleting the note once a stronger form holds the lesson (Every).
4. **Recorded and settled decisions.** Used by OpenAI ExecPlans (Decision Log) and Every (`session-settled:` in plans).
   - How it works: the agent decides and logs Decision, Rationale, Date/Author. Later review may challenge a settled decision only for a real defect, not a different taste.
   - Known failure: a long log nobody reads; OpenAI forbids shortening milestones ("Never abbreviate").
5. **Fresh adversarial reviewer with triage classes.** Used by Anthropic (several agents plus a vote), Every (P0–P3 × `gated_auto`/`manual`/`advisory`), Amp checks and Devin Review.
   - Known failure: reviewers always find something, and fixing every finding adds needless layers (Claude docs). The documented counter-measures are "skip style", nit caps, and demanding file and line evidence.

## Fit for a solo owner with a large rule set and stacked per-step PRs

The evidence points to combining patterns 4, 5 and 3, and adapting pattern 1 with paths only:
- The agent logs each design decision, with the rule it relied on, in the PR report.
- A fresh reviewer checks each decision against the written rules and tags it: "follows rule X", "no rule covers it", or "conflicts with rules X and Y".
- The owner reads only the decisions tagged "no rule" or "conflict", plus anything on listed paths: data model or schema, public API, a new dependency, and the irreversible actions from Anthropic's auto mode list.
- An override becomes a stops pair, and a pair that comes back becomes a rule or check, as Every does.

This is my synthesis. None of the sources describes this exact combination.

The main risk is rule-set size, measured here:
```
.claude/rules/**/*.md : 51 files, 2937 lines, 23451 words   (find … | xargs cat | wc)
docs/knowledge/decisions.md : 3225 lines
.claude/skills/lab/stops.md : 92 lines
```
Compare OpenAI's `AGENTS.md` of about 100 lines, Stripe's "very judiciously" global rules, and Boris Cherny's `CLAUDE.md` of about 2.5k tokens (secondary). The sources' answer is scoping rules by folder (Stripe, Amp) and a reviewer per rule group (Amp), not loading everything.

The weakest point is pattern 2, holdout validation. The repo has `make test-e2e` but no held-out scenarios, so I would not rely on validation without a human reader.

## Unverified
- I found no post where Hashimoto describes an "inbox" of tasks to accept or an adversarial second review. Nor did I find any post on an orchestrator through November 2026 (https://mitchellh.com/writing).
- I could not open the primary sources behind these:
  - Anthropic's December 2026 figures (a third of changes with no human review, reverts 4.9 → 1.6).
  - Boris Cherny's habit of adding a lesson to `CLAUDE.md` from a PR, and its size of about 2.5k tokens.
  - Yegge's Medium post (HTTP 403).
  - Factory's maturity model.
  - Dan Shapiro's post.
  - Amp's checks page.
  - Shopify's review flow.
- I could not extract text from the "How Anthropic teams use Claude Code" PDF (no PDF tool installed), so it is not used.
- No source gave a measured override rate for agent design decisions, or the share of options a human reads.