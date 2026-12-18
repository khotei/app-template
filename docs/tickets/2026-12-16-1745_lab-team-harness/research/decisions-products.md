**Answer:** No product I checked makes a person read every option of every agent decision. Products do three things instead:

1. **Match rules to the change.** Each tool picks the rules that apply by path glob, by the nearest file in the directory tree, or by matching a description.
2. **Check with a model, then filter.** A model checks the change against those rules, and a second pass or past reactions remove false findings. Code-based checks (ArchUnit, dependency-cruiser, PR-Agent's deterministic gates) only cover what can be written as code.
3. **Show only what needs a person.** Findings are capped and sorted by severity. PR-Agent and Claude Approvals go further and route a PR to a human only when risk, sensitive paths or a failed check call for it.

Agent-written lists of decisions and assumptions exist only as document formats: Spec Kit's `Assumptions` section, Codex ExecPlans' `Decision Log`, MADR's `Considered Options`. No tool checks those lists. Published evidence favours filtering on outcomes (reactions, whether findings were fixed) over showing a confidence number. The one measured design for a limited human budget is: a monitor ranks outputs and the human audits the top 2%. It beat auditing the first 2% by 62% to 15% safety.

## Evidence, by product

The five points asked for: (1) the unit a rule is written in and how rules are picked, (2) who checks, model or code, (3) how feedback becomes rules, (4) how decisions and findings are shown, (5) stated caps.

**GitHub Spec Kit** (v1.5.1, released 2026-12-15, from `api.github.com/repos/github/spec-kit/releases/latest`). Files downloaded to `<tmp>`.
- **(1) Rule unit:** one `/memory/constitution.md`, loaded whole.
- **(2) Check:** by a model. `analyze.md:60`: "Constitution conflicts are automatically CRITICAL and require adjustment of the spec, plan, or tasks—not dilution, reinterpretation, or silent ignoring". `analyze.md:170` defines CRITICAL as "Violates constitution MUST…". `analyze.md:267`: "**NEVER modify files**".
- **Plan gates:** `plan-template.md:37-39` has "Constitution Check … GATE: Must pass before Phase 0 research. Re-check after Phase 1 design." `plan-template.md:104-108` has "Complexity Tracking … Fill ONLY if Constitution Check has violations that must be justified", with columns `| Violation | Why Needed | Simpler Alternative Rejected Because |`.
- **(3) Feedback:** none.
- **(4) Format:** `analyze.md` findings table `| ID | Category | Severity | Location(s) | Summary | Recommendation |`. Clarify questions put "`**Recommended:** Option [X] - <reasoning>`" first (`clarify.md:155`). The spec template has an `## Assumptions` section of "reasonable defaults" (`spec-template.md:120-130`).
- **(5) Caps:**
  - "Limit to 50 findings total; aggregate remainder in overflow summary" (`analyze.md:125`).
  - "Maximum of 5 total questions", "top 5 by (Impact * Uncertainty)" (`clarify.md:130,138`).
  - "Maximum 3 [NEEDS CLARIFICATION] markers", prioritised "scope > security/privacy > user experience > technical details" (`specify.md:132-133`).
  - Checklist "Soft cap: If raw candidate items > 40, prioritize by risk/impact" (`checklist.md:238`). The checklist is defined as "UNIT TESTS FOR REQUIREMENTS WRITING" (`checklist.md:11`).

**AWS Kiro** (kiro.dev/docs/steering, /hooks, /specs)
- **(1) Rule unit:** steering files with `inclusion:` set to always, `fileMatch` (+`fileMatchPattern`), `manual`, or `auto` ("included when your request matches the description").
- **(2) Check:** hooks either run a `"command"` or inject an `"agent"` prompt. Triggers include PreToolUse, which can "Gate dangerous operations", PostFileSave and Stop. The docs' example is ESLint run on save.
- **Spec review:** three phases (Requirements, Design, Tasks), each opened in a "Review" view. Quick Spec runs "without approval gates".
- **(5) Size:** warns at 40,000 characters for one always-included file and 100,000 for all of them together.

**Cursor / Bugbot.** cursor.com/docs/* now returns 308 to docs.grok.com, branded "Grok Build".
- **(1) Rule unit:** rules have Always Apply, Apply Intelligently, Apply to Specific Files (`globs`) or Apply Manually; "Keep rules under 500 lines." Bugbot always loads the root `.cursor/BUGBOT.md`, plus the `BUGBOT.md` in each directory from a changed file up to the root. Caps: 30,000 characters per rule file, 100,000 combined.
- **(2) Check:** a model. "running multiple bug-finding passes in parallel and combining their results with majority voting" and "a validator model to catch false positives" (cursor.com/blog/building-bugbot).
- **(3) Feedback:** learned rules come from "Reactions to Bugbot comments", "Replies" and "Comments from human reviewers". They become "candidate rules", are promoted "to active status", and a rule with "consistent negative signal" can be disabled. No human approval is described; users can "edit or delete rules directly in the UI" (cursor.com/blog/bugbot-learning, Apr 8 2026). Numbers from that post:
  - resolution rate 52% at launch, now 78.13% on 50,310 PRs; the post's comparison gives Greptile 63.49%, CodeRabbit 48.96%, Codex 45.07%;
  - "resolved" is judged by "an LLM judge", on public repos only;
  - more than 110,000 repos enabled learning, producing more than 44,000 learned rules.
- **(4) Format:** inline comment with severity; the check run reports success, neutral or failure.
- **(5) Caps:** no cap on findings. Autofix makes at most 3 attempts per PR.

**Claude Code**
- **(1) Rule unit:** CLAUDE.md and `.claude/rules/*.md` with `paths:` globs. "A path-scoped rule loads when Claude uses the Read, Write, or Edit tool on a matching file." The docs say "Claude treats CLAUDE.md files and auto memory as context. They aren't enforced configuration. To block an action … use a PreToolUse hook", and "target under 200 lines per CLAUDE.md file". Saved docs page: `<claude-project>/c75a9482-751d-46b7-8f41-d0d1f1ab4327/tool-results/toolu_01TGXrHtRmFzQ8xYrJijhQE1.txt`, lines 44, 98, 230. `/doctor prompt-audit` checks instruction files for conflicts (line 104).
- **(2) Hooks:** there are `prompt` hooks ("single-turn evaluation … decision as JSON") and `agent` hooks ("experimental"). A Stop hook can return `decision: "block"` with a `reason` (code.claude.com/docs/en/hooks).
- **Auto mode classifier** (permission-modes page):
  - it blocks "actions that go beyond your request, target unrecognized infrastructure, or follow hostile content";
  - it sees "your CLAUDE.md content";
  - "boundaries you state in the conversation" act as a block signal but "are not stored as rules";
  - after "3 times in a row or 20 times total" it pauses auto mode and goes back to prompting.
  - Measured (anthropic.com/engineering/claude-code-auto-mode, Mar 25 2026): FPR 0.4% on 10,000 real calls; FNR 17% on 52 "real overeager" actions; FNR 5.7% on 1,000 synthetic exfiltration tasks. Users "accept 93%" of manual prompts. The classifier is "reasoning-blind by design".
- **Code Review service** (code-review, -customize, -pull-requests pages):
  - it "reads them [CLAUDE.md] as project context and flags changes that violate them";
  - `REVIEW.md` is read from the base or default branch, never from the PR;
  - stages: Find → Verify ("filters out false positives") → Rank → Post;
  - severities are 🔴 Important, 🟡 Nit, 🟣 Pre-existing, with a collapsed "**Why this was flagged**";
  - the check run lists one table sorted by severity, and its last line carries `<!-- bughunter-severity: {"nit":1,"normal":2,"pre_existing":0} -->` for CI gating;
  - suggested REVIEW.md lines include "Report at most five Nits per review" and "treating any `CLAUDE.md` violation as Important".
- **Local `/code-review`** (code-review-local page). This one matters for this repo:
  - Nit is defined as "code that breaks a `CLAUDE.md` rule";
  - on Opus 5.5 below `max` effort, `/code-review` "hides … nits by default", unless the finding is a security or `REVIEW.md` violation;
  - `ReportFindings` reports "at most 32".
  - This repo has 51 rule files under `.claude/rules`, 49 of them with `paths:`, 213 `###` rule blocks, and no `REVIEW.md` (`find`/`grep` in ./). So a rule break that `/code-review` finds is hidden by default.
- **Claude Approvals** (approvals, approvals-classifiers pages; public beta):
  - `.claude/approvals.yml` rules set `paths` and a `verdict: { claude: comments, seats: N }`;
  - a custom classifier lives in `.claude/classifiers/<name>/def.yml` with a prompt and an ordinal output `[low, medium, high]`;
  - an override can lower seats, for example `{ if: "repo/change_risk = low", verdict: {seats: 1} }`;
  - suggested rollout: "observe mode" first, and "Once you trust the answers, read them from a rule";
  - a classifier run does not see "`CLAUDE.md`, `AGENTS.md`, `.claude/`".
- **Decision/assumption guidance:** none found. A search of the docs for "report assumptions decisions made" returned only advisor and telemetry pages.

**OpenAI Codex**
- **(1) Rule unit:** AGENTS.md files "from the root down", "at most one file per directory", built "once per run", capped by `project_doc_max_bytes` "32 KiB by default" (learn.chatgpt.com/docs/agent-configuration/agents-md, 308 from developers.openai.com).
- **(2) Review rubric** (`codex-rs/prompts/templates/review/rubric.md`, last changed 2026-07-21). A finding is "rule-supported only when applicable guidance materially contributes…", and the review must "include one compact … reference" to the rule's line range (`:50-52`). Titles carry `[P0]`–`[P3]` (`:56`). Each finding has `confidence_score` 0.0–1.0, plus `overall_correctness` and `overall_confidence_score` (`:77-87`). "If there is no finding that a person would definitely love to see and fix, prefer outputting no findings" (`:36`).
- **GitHub:** "Codex flags only P0 and P1 issues"; rules go in a `## Code Review Rules` section.
- **ExecPlans** (openai-cookbook `articles/codex_exec_plans.md`). Line 34: "do not prompt the user for 'next steps' … Resolve ambiguities autonomously". Line 87 makes `Progress`, `Surprises & Discoveries`, `Decision Log` and `Outcomes & Retrospective` required. Lines 127-133 give the format `- Decision: … Rationale: … Date/Author: …`. The log is flat, with no ranking or cap.

**Devin**
- **(1) Rule unit:** Knowledge items with a trigger, retrieved "when relevant, not all at once". They are "deprecated", moving to Skills.
- **(3) Feedback:** Devin "will automatically suggest Knowledge … based on your feedback"; the user can edit or dismiss each suggestion.
- **Confidence** (cognition.com/blog/devin-2-1, 2025-05-15): 🟢🟡🔴, "wait for user approval when it is unsure". "🟢 scores resulting in twice the likelihood of a merged PR compared to 🔴."
- **Devin Review** (docs.devin.ai/work-with-devin/devin-review):
  - it groups related changes across files, with an overview first;
  - bug triage tabs are "Needs your attention", "Devin is fixing", "Fixed" and "Invalidated";
  - it reads REVIEW.md, AGENTS.md and CLAUDE.md, among others;
  - Autoapprover (beta) "either approves … or leaves the PR for a person". Its rubric is Intent, Code quality and Incident risk, and "Instructions guide the reviewer's judgment; they aren't enforced as exact rules".

**Factory**
- **Spec Mode:** read-only research, then `ExitSpecMode` asks the user to approve and pick an autonomy level (docs.factory.com).
- **Code review:** rules live in `.factory/skills/review-guidelines/SKILL.md`, used "in both candidate generation and validation". Priorities run P0–P2. `show_dropped_findings` will "Show findings that validation dropped and why". A cap written in the guidelines is "not an enforced comment limit".

**Amp**
- **(1) Rule unit:** subtree AGENTS.md files "included when the agent reads a file in the subtree". @-mentioned files with a `globs` field load only on a matching file.
- **(2) Check:** files in `.agents/checks/` are scoped to the directory that holds them, and "kick off a separate agent for each check" (ampcode.com/news/liberating-code-review, 2026-02-04). No severity is described.
- **Oracle:** a "read-only subagent" for review and debugging, used mostly when the user asks for it (2025-07-04).

**Graphite Agent** (formerly Diamond)
- **(1) Rule unit:** custom prompts, or file-based rules picked by glob.
- **(4) Metrics:** per rule, "acceptance rate" and upvote/downvote rates.
- **Claims:** the product page says "Less than 5%" negative comment rate and "3.5%" of comments downvoted.

**CodeRabbit**
- **(1) Rule unit:** `path_instructions` (Minimatch glob, at most 20,000 characters each); AGENTS.md is auto-detected.
- **(3) Learnings:** created from replies. If the org requires approval, a pending request "auto-approve[s] after the configured delay unless an admin rejects". Learnings are loaded each time a comment is prepared.

**Greptile**
- **Experiment** (greptile.com/blog/make-llms-shut-up, 2024-12-18):
  - comments were "~19% good, 2% … incorrect, 79% … nits";
  - asking the model for fewer nits by prompt failed;
  - an LLM judging severity was "nearly random";
  - an embedding filter that blocks a comment similar to ≥3 downvoted comments raised the address rate from 19% to "55+%".
- **Docs:** rules are inferred from team comments, with no approval step described.

**Qodo / PR-Agent**
- **Qodo Rule Miner:** mines rules from "accepted [comments] that led to code changes". With auto-approve off, they wait in "Pending rules", and "No rules are enforced until an admin explicitly accepts them". Rules whose findings are rarely fixed are deactivated unless "locked".
- **Open-source PR-Agent** (cloned at 4cde855, 2026-12-14):
  - `configuration.toml:218` sets `num_max_findings = 6`;
  - `:187-193` adds optional risk level, merge recommendation, priority files and `min_finding_confidence`;
  - `docs/docs/commands/review.md:724-743`: deterministic checks (CI, sensitive paths, `max_changed_lines=100`, human authors) must all pass for `no_concerns_found`; "The model can only make the verdict more cautious"; anything it cannot evaluate "fails closed".
  - The self-reflection scoring was removed (`self_reflection.md:8`).

**Sourcery:** a rule is path globs plus free text of at most 3,000 characters, checked only on changed lines. The comment quotes the rule.

**Danger:** rules are code in a dangerfile ("build out the rules specific to your team's culture", danger-js README).

**dependency-cruiser:** each rule has a severity `error|warn|info|ignore` and a `comment` that "document[s] why". A `--baseline` of known violations means only new violations are reported (`doc/rules-reference.md:261-291`, `doc/cli.md:26-29`).

**ArchUnit:** `FreezingArchRule` "recording all existing violations to a ViolationStore. Consecutive runs will then only report new violations" (user guide §8.6).

**ADR formats**
- MADR 4.0.0 (2024-09-17) has `Considered Options`, `Decision Outcome`, `Consequences` and `### Confirmation`: "Is there any automated or manual fitness function? … a test with a library such as ArchUnit" (`template/adr-template.md:27-50`).
- Y-statement: "In the context of …, facing … we decided for … [and neglected …] to achieve …, accepting …" (adr.github.io/adr-templates).
- ADRs written by agents: AgenticAKM (arXiv 2602.04445, Feb 2026) uses separate Extraction, Retrieval, Generation and Validation agents. A user study on 29 repos reports "better ADRs"; the abstract gives no numbers.

## Research on report formats

- **Tiering by reversibility.** Bezos's 2015 letter (sec.gov …d168744dex991.htm) says one-way doors "must be made methodically", while two-way doors "can and should be made quickly by high judgment individuals". Two shipped templates use it:
  - the installed `mattpocock-skills` pr skill: `**Door:** <one-way or two-way>` and `**Blast Radius:**` (`/Users/v/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/1.3.1/skills/engineering/pr/SKILL.md:26-30,168`);
  - Warp's `merge-risk` skill (warpdotdev/common-skills, post 2026-11-29). Factors are Alignment ("Behavior assumptions and drive-bys must be documented"), Impact ×2, Verification ×2, Rollback cost ×1.5 and Error detection. Output is `**Merge risk: <low-medium-high>**`, each factor marked ⚠️/👀/✅ and only the gaps listed.
- **Reporting only exceptions.**
  - Anthropic (anthropic.com/research/measuring-agent-autonomy, 2026-02-18): full auto-approve goes from about 20% of sessions (under 50 sessions) to over 40% (by 750). The interrupt rate goes from about 5% to 9% of turns. "effective oversight doesn't require approving every action but being in a position to intervene when it matters."
  - PRINCE2's "manage by exception" (escalate when a tolerance is forecast to be breached) I saw only in secondary sources.
- **Showing confidence.**
  - Zhang, Liao and Bellamy (arXiv 2001.02114): a confidence score "can help calibrate people's trust" but "trust calibration alone is not sufficient to improve AI-assisted decision making".
  - Bansal et al., CHI'21 (2006.14779): "explanations increased the chance that humans will accept the AI's recommendation, regardless of its correctness".
  - Vasconcelos et al. (2302.07248, N=30 programmers): highlighting by generation probability "does not provide any benefit"; highlighting by predicted likelihood of edit "leads to faster task completion".
  - Greptile: model-rated severity was "nearly random".
- **Assumptions lists the human strikes.** Spec Kit has `## Assumptions`, ExecPlans have a `Decision Log`, and Warp's Alignment factor asks for assumptions. I found no product that turns a struck assumption into a check or a rule.
- **Sampling.**
  - NIST e-Handbook §6.2: acceptance sampling is used when "100% inspection is very high [cost]" or "takes too long". AQL is "the base line requirement for the quality"; LTPD is "unacceptable to the consumer".
  - FRC thematic review (ISA (UK) 530): key items, meaning high value or fraud risk, are tested in full and the rest is sampled. A common weakness is that "the evidencing of the key judgements was poor".
  - Applied to agent output: Greenblatt et al., "AI Control" (arXiv 2312.06942v5). With a 2% human audit budget, "audit the top 2% most suspicious proposals" gave 62% safety, against 15% for auditing the first 2% ("upfront auditing").
  - Kim (arXiv 2605.16354): LLM rates everything, humans rate a subsample, with sample sizes set for a target power.
  - I found no coding-agent product that samples decisions for a human audit.

## Table

| Mechanism | Who ships it | Evidence it works | Known failure |
|---|---|---|---|
| Rules picked by path glob | Claude Code `paths:`, Kiro fileMatch, Cursor globs, Copilot `applyTo`, CodeRabbit, Sourcery, Amp checks | None measured | Loads only when the agent touches a matching file; CLAUDE.md is "context, not enforced" |
| Nearest-directory rule file | Codex AGENTS.md, Bugbot, Claude Code Review, Devin REVIEW.md | None measured | Codex: 32 KiB cap, built once per run |
| Model check plus verify pass | Claude Code Review, Factory, Bugbot | Bugbot resolution 52%→78% (judged by an LLM) | Local `/code-review` hides rule breaks (Nits) by default |
| Model finding must cite its rule line | Codex rubric | None measured | Prompt only |
| Constitution conflict = CRITICAL | Spec Kit `/analyze` | None measured | Read-only; checks the spec, not the code |
| Learned rules from reactions | Bugbot (auto), Greptile, CodeRabbit (optional approval), Qodo (admin approves when auto-approve is off) | Greptile address rate 19→55%; Bugbot 78% | Bugbot and Greptile describe no approval step; CodeRabbit auto-approves after a delay |
| Cap and severity sort | Spec Kit 50/5/3; PR-Agent 6; REVIEW.md "five Nits"; ReportFindings 32; Codex P0/P1 on GitHub | Greptile: 79% of comments were nits before filtering | Factory: a cap is "not an enforced comment limit" |
| Risk-routed human approval | Claude Approvals, PR-Agent merge recommendation, Devin Autoapprover | None published | A classifier reads author text that can steer it; Approvals says ask for a person on paths that matter |
| Deterministic gate, model can only tighten it | PR-Agent | Not measured | Covers only what code can express |
| Confidence label | Devin 🟢🟡🔴, Codex `confidence_score` | Devin: 🟢 merges 2× more than 🔴 | Confidence calibrates trust but does not raise accuracy (Zhang 2020); model-judged severity "nearly random" (Greptile) |
| Reversibility tier (one-way/two-way door) | mattpocock pr skill, Warp merge-risk | None measured | Self-assessed by the agent |
| Decision log / ADR | ExecPlans, MADR, Y-statements | AgenticAKM user study, no numbers in the abstract | A flat list, nothing ranks it |
| Baseline (freeze) of known violations | ArchUnit, dependency-cruiser | None measured | Only checks what can be written as code |
| Audit the most suspicious items | AI Control paper (research only) | 62% vs 15% safety at a 2% audit budget | Not shipped in any product found |

## Options for this repo

1. **Rule breaks as Important.** Add a `REVIEW.md` saying that a `.claude/rules` or `decisions.md` violation is Important, and quotes its rule id. Cost: one file. Without it, `/code-review` hides those breaks below `max` effort.
2. **Report with an exceptions section first.** Agent report = decisions that touch a one-way door or a recorded decision, each with its rule id; then a count of the rest. Cost: a template, but the agent rates itself (see the table: self-assessed, and confidence does not raise accuracy).
3. **Learned rules only after the owner approves.** Turn the owner's stops into candidate rules, as Qodo and CodeRabbit do. Cost: the owner approves each one; without approval, rules drift as Bugbot's and Greptile's can.
4. **Spot audit.** A reviewer agent ranks decisions by risk and the owner reads the top few per PR, plus one random decision as a check on the ranking. Cost: the 62%/15% evidence comes from a backdoor-detection setting, not from design decisions.

## Unverified

- Cursor background-agent summaries: not checked.
- Devin playbooks: not checked.
- The full Kiro feature-spec approval page: not read.
- The Y-statement original article: Medium returned 403.
- PRINCE2 wording: seen only in secondary sources.
- ISA 530 primary text: not obtained.
- AQL in ISO 2859 itself: not read.
- Graphite numbers come from its own marketing page. All vendor rates are self-reported.
- The Codex `confidence_score` calibration: not measured anywhere I found.