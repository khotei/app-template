**Answer:** I got the full text of "My AI Adoption Journey" and a full timestamped transcript of the video. His practice supports giving agents unattended execution, and has grown to dozens of agents per task. It does not support letting an agent take design or judgment decisions without the owner. In each source a human reviews before merging. He calls agent judgment weak, names "human judgment matters" as his controversial view, and makes the big design moves himself.

**Sources.** I fetched every page with `curl` into a temp directory under `$TMPDIR` and removed that directory afterwards. WebFetch only returned a summary of the article, so I extracted the text myself.
- **A1, the article:** https://mitchellh.com/writing/my-ai-adoption-journey, dated February 5, 2026. Line numbers below are from my text extraction.
- **V, the video:** the Peterman Pod episode "How To Be A Great Engineer In The AI Era", with transcript at https://www.developing.dev/p/e079-mitchell-hashimoto. The YouTube description of https://youtu.be/qHrXR1KYVjg links that page as "Transcript". The page is dated Dec 14, 2026, two days ago, so it is his most recent statement.
- **A2, an earlier post:** "Vibing a Non-Trivial Ghostty Feature", https://mitchellh.com/writing/non-trivial-vibing, October 11, 2025.
- **P, Ghostty's AI policy:** https://raw.githubusercontent.com/ghostty-org/ghostty/main/AI_POLICY.md
- **G, Ghostty's agent file:** https://raw.githubusercontent.com/ghostty-org/ghostty/main/AGENTS.md
- **T1, T2, T3, three tweets:** fetched through `api.fxtwitter.com`; IDs are listed under topic 6.

## Evidence by topic

### 1. How work is split between sessions and agents
- A1 L101-102: "Break down sessions into separate clear, actionable tasks. Don't try to 'draw the owl' in one mega session."
- A1 L177-178: background tasks run "(one at a time, not in parallel)". L248: "I'm not [yet?] running multiple agents, and currently don't really want to."
- V [24:26]: "I probably then had one or two agents going at any given time. Now it's up to the dozens… a more software factory type approach where I have orchestrators and they have the ability to kick off more agent runs across machines."
- V [25:02]: "per big task, I have an orchestrator agent, which is usually Claude… it spends a lot of tokens coming up with a plan. The plan usually breaks down into, honestly, sometimes over 100 tasks."
- V [25:56]: the orchestrator "generates a document which has all these tasks, and then it dispatches them automatically to start working on these tasks in worktrees."
- A2: "smaller chunks of work are easier to review, understand, and iterate on."

### 2. Planning vs execution
- A1 L104-105: "For vague requests, split the work into separate planning vs. execution sessions."
- A2: "I ask it to only create a plan and not to write any code. Since this is a relatively vague request, it's important that I review a plan before it goes off and does a ton of work."
- A2 tip: "Creating a comprehensive plan interactively with an agent is a really important first-step for anything non-trivial. I usually also save it out… to something like spec.md."
- A2, section "Pre-AI Planning": "So I pulled out my AI tooling. Absolutely not. I began by coming up with a rough plan of how I wanted this to work."
- A2: "I consult the oracle for all planning." The oracle is a slower, read-only subagent.

### 3. How the agent verifies its own work
- A1 L107-108: "If you give an agent a way to verify its work, it more often than not fixes its own mistakes and prevents regressions."
- A1 L207-209: "The most sure-fire way to achieve this is to give the agent fast, high quality tools to automatically tell it when it is wrong."
- V [01:52]: his line for which code he does not read is whether "the specification going in [is] pretty clear… is there a good test suite that's a verification suite, whether it's testing or formal or… informal."
- V [02:55]: the Rex Swift bindings are "able to verify its work against Ghostty itself, as well as a dozen other terminals to the point where I trust that if it's running its own tests, that it's not diverging."
- V [04:43]: "make sure your behavior matches in every case" is the reason he doesn't read that code.

### 4. Harness engineering: each agent mistake becomes a rule or a tool
- A1 L212-214: "anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again."
- A1 L220-225, on the rules file: "update the AGENTS.md… Each line in that file is based on a bad agent behavior, and it almost completely resolved them all."
- A1 L227-229, on tools: "Actual, programmed tools… scripts to take screenshots, run filtered tests… usually paired with an AGENTS.md change."
- A1 L231-234: "whenever I see an agent do a Bad Thing to prevent it from ever doing that bad thing again… or… to verify they're doing a Good Thing."
- G, a live example: "Prefer to run targeted tests with `-Dtest-filter` because the full test suite is slow", and "Never create an issue. Never create a PR."
- V [13:59] sets a limit on this: "people will argue you could harness this all out through the prompt… sure. But that's more work… I haven't seen the coaching be worth it on the empathy side."

### 5. When agents run unattended, and what he reviews afterwards
- A1 L142-156, end-of-day agents: research, and "Parallel agents attempting different vague ideas… I didn't expect them to produce something I'd ever ship." Triage agents were not allowed to act: "I would NOT allow agents to respond, I just wanted reports."
- A1 L158-160: "I did not go as far as others went to have agents running in loops all night."
- A1 L170-178: he picks the work by hand, "filter them manually to find the issues that an agent will almost certainly solve well."
- A1 L185-189: "turn off agent desktop notifications… it was my job as a human to be in control of when I interrupt the agent."
- V [09:59]: "We just had a holiday… I had agents running the whole time."
- V [01:03:35]: "I have a bunch of AI agents doing work… and review the code when I get back… You just gotta have enough time to review it."
- V [26:17]-[27:09], the review loop:
  - the agents "produce[] an inbox of what I need to review"
  - "If I say I accept T5, then it does a secondary review. It spins up another agent to do an adversarial review on top of mine. And then if it passes, then it creates the branch."
  - "some of that I do let it go end to end. I tell it, you don't need to review, just break it down, but do it in a way that I could understand sort of the big picture. And some of it is very minutely done."

### 6. Review burden, PR size and trust
- V [25:32]: "I want each task to be human reviewable… I don't want to see an 80,000-line PR… 4 tasks might be a branch, but I want each commit to be atomically reviewable."
- V [03:20]-[03:46], on libghostty: "I still review everything… when I review it, it's almost 100% hit rate that I find a problem. It's never perfect the first time… It will actually be a logical problem." He adds: "We are reviewing as humans, but there's also a ton of AI reviewing it."
- V [06:40]-[07:09], what those problems look like: "duplicated work… forgot to think about Windows… You fix this bug by special casing this versus solving the general problem." And: "if you do put an agent in a loop, I think it would fix all this stuff. But that's expensive… for certain classes of software, prevention is better than recovery."
- V [07:48]: "that's a really good example of how they don't have good judgment… make it cleaner… it's almost like shuffling stuff back and forth."
- V [10:57]: how much he reads depends on "What defenses do we have in place, and how have those been made and how have those been verified? Do we have tests? Do we have fuzzing? Do we have human auditors?" At [11:53] he compares it to managing people: "a good delegator… prioritize what needs your experienced attention", where micromanaging everything is the "bad manager" trait.
- V [13:01]-[13:59]: the models are "very senior… but they're lacking the empathy… they lose sight of what feels good for a user. Did you solve it in a way that is difficult to configure… introduces another step in the onboarding process?"
- V [01:08:27]: "the controversial view is that human judgment matters… you could tell the difference between software where human judgment still played a big part and software that just came out of an automated factory."
- A2: "If the agent figures it out and I don't understand it, I back it out. I'm not shipping code I don't understand."
- A2, footnote 5: "'Final manual review' is super super super important… Please don't ever ship AI-written code without a thorough manual review."
- A2: an agent's backend "worked, but it was obviously the wrong approach… I ended up throwing all of this code away." He then "manually restructured the view model… switching to a tagged union… this small bit of manual work in the middle would set the agents up for success."
- A2: "My last prompt to an agent is always to ask what else I might be missing… Don't write any code. Consult the oracle."
- P: "The human-in-the-loop must fully understand all code." Also: "Maintainers are exempt… they've proven themselves trustworthy to apply good judgment." And low-effort work "puts the burden of validation on the maintainer."
- T2 (status 2055380239711457578, May 15, 2026), against fixing problems after the fact: "MTTR is great but you can't yeet resilient systems entirely… Bug reports can go down while latent risk explodes. Test coverage can rise while semantic understanding falls… nobody notices the underlying architecture decaying."
- T1 (status 2072738025344565262, Jul 2, 2026): "I read the code".
- T3 (status 2095256578559807810, Sep 2, 2026): "Beware people obsessed with outcomes instead of building outcome machines… Invest in building strong fundamentals, invisible supports."

## What supports and what contradicts "the agent decides without the owner"

**Supports:**
- A fixed spec plus a check against an outside reference lets him stop reading code entirely, for 100,000 users with "a very low bug hit rate" (V [02:24]-[04:43]). Trust comes from that check, not from the agent's reasoning.
- An adversarial second agent reviews each task after he accepts it (V [26:41]). This is the closest thing he has to an agent checking agents.
- Some work runs end to end without review, as long as he can follow the big picture (V [26:41]).
- Harness engineering turns each mistake into an AGENTS.md line or a tool, so the same mistake stops coming back (A1 L212-229).
- Agents run unattended during holidays and family time (V [09:59], [01:03:35]).

**Contradicts:**
- The plan goes to him before execution (A2). Under the orchestrator setup he accepts each task himself ("I accept T5"); the adversarial agent comes after his own review and does not replace it (V [26:41]).
- The design moves that decided A2's outcome were his: the rough plan made before any AI was used, the pivot to an overlay, and the view-model rewrite. In A2, the agent's own design choice was thrown away.
- He says agents lack judgment ("don't have good judgment", V [07:48]) and product empathy (V [13:01]). Coaching on that "is more work" and not worth it (V [13:59]).
- He finds a logical problem in almost 100% of reviews of critical code (V [03:20]).
- "Prevention is better than recovery" (V [07:09]) and the MTTR tweet (T2) argue against "decide now, fix later through the stack", even though the request's point 5 fixes a wrong decision before the owner reviews it.
- "Human judgment matters" is what he names as his controversial view (V [01:08:27]).

**Neither:**
- Nowhere does he describe a mechanism for an agent auditing its own design decisions in the owner's place. His trust signals are external verification and his own review. Nothing addresses the request's point 8 problem, where the owner brings a third or fourth option nobody proposed.

## Options his practice suggests for the owner's point 8 (my inference)
- **A. Trust by verification class.** The agent decides alone only where a spec or reference check exists, as with the Rex bindings. Everything else goes to the owner.
  - Cost: classifying each decision.
  - Gain: matches his only "unread" case.
- **B. Owner reviews the plan, agent runs the steps, adversarial agent reviews after the owner accepts.** This is his current setup.
  - Cost: one owner gate per plan and per task.
  - It does not match point 4's single answer up front.
- **C. Every owner amendment becomes an AGENTS.md line or tool (harness engineering), measured over time.**
  - Cost: it is slow to converge, and he says it does not cover product judgment (V [13:59]).

## Unverified
- **Video:** I did not watch it. The developing.dev transcript may be auto-generated or edited; I trusted it as published.
- **Earlier interview:** I did not open the Pragmatic Engineer interview (Feb 25, 2026, "Mitchell Hashimoto's new way of writing code"), which has transcripts on podscripts.co and pod.liujiacai.net.
- **Ghostty contribution rules:** search snippets claim a personal "vouch" requirement for first-time contributors and a ban on agent-opened PRs (Ghostty PR #10412). The current AI_POLICY.md does not say this; only G has "Never create a PR." I did not open #10412.
- **Orchestrator details:** he says he plans to blog about it (V [25:02]). The blog index shows no such post as of November 6, 2026, the date of its newest entry ("Libghostty 1.0"). The post "The Building Block Economy" mentions agents, but I did not read it in full.