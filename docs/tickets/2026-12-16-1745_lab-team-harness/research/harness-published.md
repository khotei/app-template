**Answer:** No source measures what the owner's intended sequence adds: separate business research and technical research, then a cross-audit, then minimal-vs-full options. The measured evidence backs three narrower things:

- **Distinct requirement and design steps help naive code generation.** In MetaGPT and ChatDev ablations, removing these roles or steps lowers executability and raises revisions.
- **Verification against the task objective helps.** It added +15.6% task success on ChatDev in MAST, the Cemri et al. study of why multi-agent systems fail.
- **Parallel research subagents help breadth-first research, at about 15x tokens.**

The negative evidence is consistent:

- Heavy spec artefacts for features of a few days are reported as overkill that doubles review time.
- Agents debating each other often does no better than single-agent baselines. In some studies it makes answers worse.
- Reviewers that must produce findings almost always produce them, and no published study separates real defects from noise.

## Evidence by harness

**BMAD-METHOD** (cloned at `466d3822`, 2026-12-12, into `<scratchpad>/bmad`)
- **Stages and artefact:** v7 has four activities: Clarify (Mary, analyst: brief, business case, PRFAQ) → Plan (John PM, Sofia PO, Winston architect) → Build and verify (Amelia dev) → Learn and adjust. Its README says "the ticket is the spec". `docs/start/how-bmad-works.md:39`: "The activities are not a sequence. … most work never touches every skill". `:88`: it "recommends the smallest one that fits".
- **Roles were merged, not added.** The Scrum Master (Bob), QA (Quinn) and quick-flow solo dev (Barry) agents were folded into the dev agent: `CHANGELOG.md:514` (#2177, #2179, #2186). v7 retired `bmad-agent-sm`, `bmad-agent-qa`, `bmad-agent-quick-flow-solo-dev` and the tech writer (`CHANGELOG.md:96`).
- **Party mode** (`docs/customize/run-multi-agent-discussions.md:70`): the default is one model voicing every persona. Separate subagents "cost roughly three times as many tokens, and tend to deliver longer prepared statements". An "Anti-Consensus Club" panel exists because "a single assistant might agree too quickly" (`:114`).
- **Adversarial review, the only measured claim, without numbers:**
  - PR #2675 (merged 2026-08-03): "Pilot A/B on Claude and Codex … showed persona and the word 'adversarial' do not change residual-bug hit rate; the floor of ten findings and looking for what is missing do. Long candidate lists remain appropriate because triage runs downstream."
  - The lens itself: "Find at least ten issues" and "If you have zero findings, re-check" (`skills/core-tools/bmad-review/references/lens-adversarial.md:5,8`).
  - A separate triage step rejects findings with a reason (`skills/method/bmad-code-review/step-03-triage.md:72,74`).
  - In v6.x the PRD validation replaced the adversarial reviewer with "a quality-rubric synthesis pass" (`CHANGELOG.md:372`).

**MetaGPT** (https://arxiv.org/html/2308.00352v7)
- **Pipeline:** standard operating procedures encoded as prompts; PRD → design → tasks → code.
- **Role ablation, Table 3 (executability on a 1–4 scale / human revisions):**

| Roles | Executability | Revisions | Cost |
|---|---|---|---|
| Engineer only | 1.0 | 10 | $0.915 |
| + Product manager | 2.0 | 6.5 | |
| + Architect | 2.5 | 4.0 | |
| All four roles | 4.0 | 2.5 | $1.385 |

  The paper's reading: "the addition of roles different from just the Engineer consistently improves both revisions and executability".
- **vs ChatDev on SoftwareDev, MetaGPT's own Table 1:** executability 3.75 vs 2.25; human revision cost 0.83 vs 2.5; tokens 31,255 vs 19,292.

**ChatDev** (https://arxiv.org/html/2307.07924v5)
- **Their own Table 1, executability:** ChatDev 0.88, MetaGPT 0.4145, GPT-Engineer 0.3583.
- **Ablation, Table 4 (executability):** "Remove Roles" 0.88 → 0.58. "Halt after Coding" 0.77. "Remove CDH" (communicative dehallucination, i.e. agents ask for missing detail before answering) 0.84.
- **Cost:** ChatDev 148.2 s and 22,949 tokens vs GPT-Engineer 15.6 s and 7,182 tokens.
- **Caution:** each paper wins on its own benchmark against the other.

**MAST**, the Cemri et al. failure taxonomy (https://arxiv.org/abs/2503.13657; percentages from the current HTML version)
- **Data:** "1600+ annotated traces … across 7 popular MAS frameworks"; inter-annotator κ = 0.88; "performance gains on popular benchmarks are often minimal".
- **FC1, system design (≈44.2%):**
  - FM-1.1 disobey task specification: 11.8%
  - FM-1.2 disobey role specification: 1.5%
  - FM-1.3 step repetition: 15.7%
  - FM-1.4 loss of history: 2.8%
  - FM-1.5 unaware of termination: 12.4%
- **FC2, inter-agent misalignment (≈32.4%):**
  - FM-2.1 conversation reset: 2.2%
  - FM-2.2 fail to ask for clarification: 6.8%
  - FM-2.3 task derailment: 7.4%
  - FM-2.4 information withholding: 0.85%
  - FM-2.5 ignored other agent's input: 1.9%
  - FM-2.6 reasoning-action mismatch: 13.2%
- **FC3, verification (≈23.5%):**
  - FM-3.1 premature termination: 6.2%
  - FM-3.2 no or incomplete verification: 8.2%
  - FM-3.3 incorrect verification: 9.1%
- **Interventions:** better role specification gave +9.4% ChatDev success. The paper's text also attributes this to giving the CEO the final say, so the cause is unclear. A high-level objective-verification step gave +15.6%. Conclusion: "not all failure modes are resolved, and task completion rates still remain low"; "the presence of a verifier is not a silver bullet."

**GitHub Spec Kit** (cloned at `a5f53678`, 2026-12-15, into `<scratchpad>/speckit/sk`)
- **Two paths** (`docs/quickstart.md:35-52`):
  - "Shorter path — for smaller features": specify → plan → tasks → implement → converge.
  - "Full path": adds clarify, checklist and analyze "as quality gates".
- **`/analyze`** (`templates/commands/analyze.md`):
  - It checks `spec.md`, `plan.md` and `tasks.md` against each other: duplication, ambiguity, underspecification, constitution alignment, coverage gaps, inconsistency.
  - It is "STRICTLY READ-ONLY" (`:58`), caps at "50 findings total" (`:125`), and treats constitution conflicts as "automatically CRITICAL" (`:60`).
  - On findings, "return to the earlier step that owns them" (`docs/reference/agentic-sdd.md:121`).
- **`/clarify`:** "up to 5 highly targeted clarification questions", "EXACTLY ONE question at a time", multiple choice (`templates/commands/clarify.md:2,129-141`).
- **Measured results:** none published. The repo shows only star counts.

**Kiro** (https://kiro.dev/docs/specs/)
- **Stages and artefacts:** requirements → design → tasks, as `requirements.md` / `design.md` / `tasks.md`; `bugfix.md` for bugs.
- **Human step:** a Review button for comments on each document.
- **Lighter option:** Quick Spec can "auto-generate all three artifacts without approval gates".
- **Numbers:** none.

**Böckeler on Kiro, Spec Kit and Tessl** (https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- **Kiro:** a small bug became "4 user stories with 16 acceptance criteria", "like using a sledgehammer to crack a nut".
- **Spec Kit:** for a 3–5 point feature it "felt like overkill"; "I'd rather review code than all these markdown files". The agent still created duplicate classes despite the spec.
- **Tessl:** spec-as-source, 1:1 from spec to file; "I have seen the non-determinism in action".

**Marmelab** (https://marmelab.com/blog/2025/11/12/spec-driven-development-waterfall-strikes-back.html)
- Spec Kit produced "8 files and 1,300 lines of text" for a date display.
- "review time doubles"; "reminds me of the Waterfall model".
- In one run the agent marked "verify implementation" done without writing tests.

**Agarwal et al., "SDD as prescribed and as practiced"** (https://arxiv.org/abs/2608.25202)
- 21 interviews and 266 repositories.
- Practitioners report "more reliable agent behavior alongside greater planning and review costs", use SDD "selectively and mainly for new features", and find that "implementation detail … [makes] specs prone to decay".

**Gated spec workflow audit-trail study** (https://arxiv.org/html/2611.05094)
- **Setup:** the user approves each stage. A reviewer subagent checks each artefact against a fixed defect list.
- **Findings:** 508 findings, 75 of them blocking, across 20 artefacts. By stage: SPEC 185, PLAN 158, TASKS 112, EXEC 34.
- **Clean results:** the reviewer "reported a clean result only 5 times in 111 calls". Of 51 re-reviews, 30 followed reports with no blocking findings.
- **No ground truth:** "Without ground truth, we cannot say how many findings were real defects."
- **Completion:** 288 of 581 planned tasks completed; 5 of 9 features finished. The orchestrator is the weak point because it "runs and judges its own checks".

**Every's compound engineering** (https://every.to/guides/compound-engineering)
- **Loop:** plan → work → review → compound. Plan and review take "about 80%" of the time.
- **Agents:**
  - `/workflows:plan` uses 3 parallel research agents.
  - `/deepen-plan` uses 40+.
  - `/workflows:review` uses 14+ review agents.
  - The compound step writes to `docs/solutions/` and updates CLAUDE.md.
- **Human decides at:** plan approval, `/triage` of findings, and merge.
- **Numbers:** first-attempt "garbage rate" ≈95%, second attempt ≈50% (self-reported). The 5–10x speed claim is an estimate, not a measurement.

**Anthropic, multi-agent research system** (https://www.anthropic.com/engineering/multi-agent-research-system)
- Multi-agent beat single-agent Opus 4 "by 90.2%" on their internal research eval. "Token usage by itself explains 80% of the variance."
- Multi-agent uses "about 15× more tokens than chats". Parallelism cut research time "by up to 90%".
- "Without detailed task descriptions, agents duplicate work, leave gaps".
- "most coding tasks involve fewer truly parallelizable tasks than research"; domains that "require all agents to share the same context" are "not a good fit".

**Anthropic, "Building effective agents"** (https://www.anthropic.com/engineering/building-effective-agents)
- Orchestrator-workers fits when "you can't predict the subtasks needed".
- Evaluator-optimizer fits "when we have clear evaluation criteria".
- "finding the simplest solution possible, and only increasing complexity when needed."

**Claude Code docs**
- **Agent teams** (https://code.claude.com/docs/en/agent-teams):
  - Experimental feature.
  - Strongest uses: "research and review" and "competing hypotheses".
  - "For sequential tasks, same-file edits, or work with many dependencies, a single session or subagents are more effective".
  - "Start with 3-5 teammates"; "Three focused teammates often outperform five scattered ones".
- **Best practices** (https://code.claude.com/docs/en/best-practices):
  - Line 134: "Interview me until you could write the spec".
  - Line 276: "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers and tests for cases that can't happen."
  - Line 626: "A fresh reviewer does help, because it hasn't seen your reasoning".

**Cognition, "Don't build multi-agents"** (https://cognition.com/blog/dont-build-multi-agents, 2025-06-12)
- "Actions carry implicit decisions, and conflicting decisions carry bad results."
- In their Flappy Bird example, two subagents produced mismatched parts.
- Their recommendation: "a single-threaded linear agent."

**OpenAI ExecPlans** (https://github.com/openai/openai-cookbook/blob/main/articles/codex_exec_plans.md)
- A living `PLANS.md` with required Progress, Surprises & Discoveries, Decision Log and Outcomes sections, plus prototyping milestones.
- It "enabled Codex to work for more than seven hours from a single prompt" (an anecdote, not a benchmark).

**Factory**
- Spec Mode is read-only planning, then approve, then execute (https://docs.factory.ai/cli/user-guides/specification-mode).
- Missions: an orchestrator, workers and per-feature QA; the human approves the plan and milestones. "Being deprecated"; no measured results (https://docs.factory.com/missions/overview.md).

**Amazon PR/FAQ** (https://www.aboutamazon.com/news/workplace/an-insider-look-at-amazons-culture-and-processes)
- Press release "always less than one page"; FAQ "five pages or less"; "There are no awards for extra pages".
- Reviewed line by line in a one-hour meeting; "ten drafts or more"; "Most never launch".
- No outcome data.

**Shape Up** (https://basecamp.com/shapeup)
- A pitch has five parts: problem, appetite, solution, rabbit holes, no-gos.
- Ask experts "is X possible in 6-weeks?", not "is it possible?" (ch. 5).
- The betting table (CEO, CTO, senior programmer, product strategist) meets for "an hour or two". The circuit breaker means no extension by default.
- Well-shaped work should look like "a thin-tailed probability distribution", i.e. little chance of running far over.
- No measured data.

**Three Amigos / example mapping** (https://cucumber.io/blog/bdd/example-mapping-introduction/)
- Developer, tester and product person; four colours of card for story, rules, examples and questions; about 25 minutes, then a thumb vote.
- Red question cards mean the story is not understood; many rule cards mean it should be sliced.
- No measured data.

**Architecture decisions**
- ADR (Nygard, https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions): context, decision, status, consequences; "one or two pages".
- ATAM (https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/): outputs risks, non-risks, sensitivity points and trade-off points. "typically takes three to four days". No measured benefit on that page.

**Premortem** (Klein, HBR 2007, read from the PDF copy)
- "prospective hindsight … increases the ability to correctly identify reasons for future outcomes by 30%" (Mitchell, Russo, Pennington 1989).
- Secondary sources say the original measured the *number* of reasons, not their quality (https://corporate.jasoncollins.blog/premortem; I did not read the 1989 paper).

**Other studies used below**

| Study | Result | Source |
|---|---|---|
| ClarifyGPT (clarifying questions before coding) | GPT-4 Pass@1 70.96% → 80.80% with human answers; across 4 benchmarks 68.02% → 75.75% | https://arxiv.org/abs/2310.10996 |
| Self-planning (plan, then code) | "relative improvement of up to 25.4% in Pass@1" | https://arxiv.org/abs/2303.06689 |
| Multi-agent debate review | "5 representative MAD methods across 9 benchmarks using 4 foundational models": "MAD often fail to outperform … Chain-of-Thought and Self-Consistency" | https://arxiv.org/abs/2502.08788 |
| "Talk Isn't Always Cheap" | "debate can lead to a decrease in accuracy over time"; "models frequently shift from correct to incorrect answers in response to peer reasoning" | https://arxiv.org/abs/2509.05396 |
| Self-correction (Huang et al.) | "LLMs struggle to self-correct … without external feedback"; performance "even degrades" | https://arxiv.org/abs/2310.01798 |
| Automated code review at Beko | 73.8% of automated comments resolved; PR closure time 5h52m → 8h20m | https://arxiv.org/abs/2412.18531 |
| Faros 2025 telemetry (correlational) | "10,000 developers across 1,255 teams": 98% more PRs merged, "PR review time increases 91%", "154% increase in average PR size" | https://www.faros.ai/blog/ai-productivity-paradox-report-2025 |
| METR randomised trial | 16 developers, 246 tasks: AI "increases completion time by 19%"; developers believed it saved 20% | https://arxiv.org/abs/2507.09089 |

## Evidence on the five questions

1. **Separate business and technical research before design.** No ablation found that separates a business researcher from a technical one. MetaGPT's product manager (PRD) role gave the largest single gain (executability 1.0 → 2.0); adding the architect gave +0.5. Those roles were sequential, not parallel research, and each adds tokens. The best-supported business-side step is asking the decider a few targeted questions (ClarifyGPT +9.84 points; Spec Kit `/clarify` caps at 5).
2. **Cross-audit, each side critiquing the other's artefact.**
   - No hit rate is published for Spec Kit `/analyze`, BMAD party mode or the gated reviewer. The gated study found 508 findings, with a clean result only 5 of 111 times, and has no ground truth.
   - BMAD's pilot says a quota of ten findings raises the residual-bug hit rate, but only with a triage step downstream.
   - Agent-vs-agent debate studies show conformity and lost accuracy.
   - Verification against an external objective measurably helps (MAST +15.6%).
3. **Minimal vs full options with trade-offs.** No measurement exists in any AI harness. The established human practices are Shape Up appetite plus no-gos and the betting table, ATAM trade-off points, and PR/FAQ "so what?". None publishes outcome data.
4. **How much up-front artefact pays for a few-day feature.**
   - Data points: 1,300 spec lines for a date display (Marmelab); 4 stories with 16 acceptance criteria for a small bug (Böckeler).
   - Vendors now ship light paths themselves: Spec Kit's "Shorter path", Kiro Quick Spec, BMAD's "smallest one that fits".
   - Sizes that held up in human practice: one-page press release, 1–2 page ADR, 25-minute example map.
   - No published optimum ratio of spec lines to code lines.
5. **MAST.** Numbers are above. The two largest single failure modes are step repetition (15.7%) and reasoning-action mismatch (13.2%). About 32% of failures come from agents misaligned with each other.

## Ranking

**Strongest evidence for:**
1. An independent verification step, run with fresh context against the task objective or spec rather than against style (MAST +15.6%; ChatDev "halt after coding" lowers executability to 0.77; evaluator-optimizer guidance).
2. Explicit requirement and design steps before code for a naive generator (MetaGPT revisions 10 → 2.5; ChatDev removing roles drops executability 0.88 → 0.58; self-planning +25.4%).
3. Targeted clarifying questions to the human decider, few and multiple-choice (ClarifyGPT +9.84 points).
4. Parallel subagents for breadth-first research only, with detailed briefs and effort scaled to the question (+90.2% at about 15x tokens; Anthropic says this does not carry over to coding).
5. A premortem of the plan ("+30%" more reasons, from one 1989 study; the quality of the reasons was not measured).

**Strongest evidence against:**
1. A one-size heavy spec workflow for small features: overkill, more markdown than anyone reviews, "review time doubles", specs decay.
2. Agents debating or reaching consensus as the check on correctness: debate does no better than single-agent baselines, models shift from correct to incorrect answers, self-correction without outside feedback degrades, and misalignment is about 32% of MAST failures.
3. Many role-personas or parallel agents on coding work that shares context: Cognition's mismatched-parts example; Anthropic says coding is a poor fit; BMAD merged its Scrum Master, QA and solo-dev agents into the dev agent.

   Finding quotas carry the same risk ("will always find something"; 5 clean results of 111) unless a triage step rejects findings.

**Unproven:**
- Separate business-side and technical-side research teams, compared with one agent doing both.
- Whether a cross-audit between the two sides finds real defects or mostly noise.
- Whether presenting minimal vs full options improves the decision.
- The right amount of spec for a few-day feature, as a ratio.
- Whether Shape Up, Three Amigos, ATAM or PR/FAQ, which work for humans, carry over to agent harnesses.

## Options for the owner's sequence

These are trade-offs, not a decision.
- **A. Two research briefs (business, technical), then one cross-audit pass, then minimal and full options.** Closest to the owner's words. The cross-audit has no evidence behind it and risks findings produced to fill a quota. It needs a triage step with a reason for each rejection, as BMAD does.
- **B. One shaper drafts a short Shape Up-style pitch (problem, appetite, minimal vs full, rabbit holes, no-gos), with parallel research subagents feeding it.** Then a premortem, and one verifier against the spec. Fewer agent hand-offs, so less exposure to the ≈32% misalignment failures. Loses the separate business voice.
- **C. Scale by size, as Spec Kit, Kiro and BMAD now do.** A feature of a few days takes the short path; the full path with the audit is used only for wide or risky changes. The cost is a sizing rule to maintain.

## Unverified

- MAST percentages are from the current arXiv HTML version. Earlier versions may differ (I assume they were revised).
- The MetaGPT and ChatDev sample sizes per benchmark were not read.
- BMAD PR #2675 gives no numbers for its A/B pilot.
- I did not read the original 1989 premortem paper.
- "Talk Isn't Always Cheap": the abstract gives no figures; I did not read the paper body.
- Not covered: Devin's planning flow; Tessl beyond Böckeler's account.
- ChatDev's +9.4% is attributed inconsistently inside the MAST paper (role specification vs giving the CEO the final say).

Clones and the premortem PDF are under `<scratchpad>/` (`bmad/`, `speckit/sk/`, `pm/a.pdf`).