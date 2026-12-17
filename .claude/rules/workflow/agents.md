# Agents: the model and effort of each spawn

### agent-model-fits-the-task
- **Subject:** the model and effort of each agent a session spawns: an implementer, a shaper, a
  reviewer of any pass (a Rules pass or audit too), a researcher, a workflow's `agent()`; and the
  main session, which orchestrates them on `opus`.
- **Requirement:** `opus`, never `sonnet`; `fable` only as the last notch below; both passed on
  every spawn, as a typed agent's frontmatter wins otherwise, and named with a one-line reason at
  launch. The pick answers three questions of the task: does a check (a test, tsc, lint,
  `make check`) catch its error; how wide is its context (a file, a module, several modules); is
  it subtle (interruption, concurrency, a retry, money, security, a loss of data, a contract that
  cannot change once deployed). Then:

  | Task | Model and effort |
  |---|---|
  | A move, rename, config, a doc line, a glossary entry | `opus low` |
  | Code to a settled Shape that a test catches | `opus medium` |
  | The same, wide or subtle | `opus high` |
  | A review against written lines (Rules, Intent), a lookup | `opus medium` |
  | Research whose answer settles a design | `opus high` |
  | A Hunt, a Design review, a Shape across modules | `opus high` |
  | The same, fixing a schema or a deployed contract | `opus xhigh` |

  A run that fails or falls short runs again one notch higher. Past `opus xhigh` the notch is
  `fable high`: one such agent per lab step, or per task outside a lab, named to the owner at
  launch; any other `fable` spawn only on the owner's word. A step's report lists each agent's
  model, effort and tokens.
- **Purpose:** a model and effort copied by habit spend tokens where a check already catches the
  error and save them where nothing does; at medium effort a review against written lines
  matched high; `fable` spends the subscription's limits fastest, so it pays only where `opus
  xhigh` fell short.
- **Tier:** strict: `opus` or, as the last notch, `fable`, never `sonnet`, and `fable` past its
  one spawn only on the owner's word; form: the notch the table gives.
